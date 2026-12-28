import mongoose from "mongoose";
import { randomUUID } from "crypto";
import { type Response } from "express";

import { AuthRequest } from "../../types/Request";
import { Payment } from "./payment.model";
import { paymentConfig } from "./payment.config";
import BookingModel from "../booking-model";

// Convert NPR rupees into integer paisa.
const toPaisa = (amount: number): number =>
  Math.round(amount * 100);

// STEP 1: INITIATE DUMMY PAYMENT
export const initiatePayment = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const { bookingId } = req.body;
    const customerId = req.loggedInUser?.id;

    if (!customerId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    if (
      typeof bookingId !== "string" ||
      !mongoose.isValidObjectId(bookingId)
    ) {
      return res.status(400).json({
        success: false,
        message: "A valid booking ID is required.",
      });
    }

    const booking = await BookingModel.findById(bookingId);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found.",
      });
    }

    // Verify booking ownership.
    if (String(booking.customerId) !== String(customerId)) {
      return res.status(403).json({
        success: false,
        message: "You cannot pay for this booking.",
      });
    }

    // Only accepted bookings can be paid.
    if (booking.status !== "Accepted") {
      return res.status(400).json({
        success: false,
        message: "Only accepted bookings can be paid.",
      });
    }

    // Prevent duplicate payments.
    if (booking.paymentStatus === "Paid") {
      return res.status(409).json({
        success: false,
        message: "This booking has already been paid.",
      });
    }

    const completedPayment = await Payment.findOne({
      bookingId: booking._id,
      status: "Completed",
    });

    if (completedPayment) {
      return res.status(409).json({
        success: false,
        message: "This booking has already been paid.",
      });
    }

    // Get service amount from the database.
    const serviceAmount = Number(booking.price);

    if (
      !Number.isFinite(serviceAmount) ||
      serviceAmount <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking amount.",
      });
    }

    // Convert NPR amounts into paisa.
    const serviceAmountPaisa = toPaisa(serviceAmount);

    // Customer service fee: percentage of the service price.
    const customerFeePaisa = Math.round(
      (serviceAmountPaisa * paymentConfig.customerFeeRate) / 100
    );

    const commissionRate = paymentConfig.commissionRate;

    // Calculate provider commission.
    const commissionAmountPaisa = Math.round(
      (serviceAmountPaisa * commissionRate) / 100
    );

    const providerAmountPaisa =
      serviceAmountPaisa - commissionAmountPaisa;

    // Calculate total customer payment.
    const totalAmountPaisa =
      serviceAmountPaisa + customerFeePaisa;

    // Check for an existing pending payment.
    let payment = await Payment.findOne({
      bookingId: booking._id,
      status: "Pending",
    });

    if (payment) {
      // Do not reuse an old eSewa transaction.
      if (payment.gateway !== "dummy") {
        return res.status(409).json({
          success: false,
          message:
            "An existing payment attempt is awaiting verification. Please contact support before starting another payment.",
        });
      }

      // Bring an unfinished demo payment up to the current amounts.
      if (
        payment.serviceAmount !== serviceAmountPaisa ||
        payment.customerFee !== customerFeePaisa ||
        payment.totalAmount !== totalAmountPaisa ||
        payment.commissionAmount !== commissionAmountPaisa
      ) {
        payment.serviceAmount = serviceAmountPaisa;
        payment.customerFee = customerFeePaisa;
        payment.totalAmount = totalAmountPaisa;
        payment.commissionRate = commissionRate;
        payment.commissionAmount = commissionAmountPaisa;
        payment.providerAmount = providerAmountPaisa;
        await payment.save();
      }
    } else {
      try {
        payment = await Payment.create({
          bookingId: booking._id,
          customerId: booking.customerId,
          providerId: booking.providerId,

          transactionUuid: randomUUID(),
          gateway: "dummy",

          serviceAmount: serviceAmountPaisa,
          customerFee: customerFeePaisa,
          totalAmount: totalAmountPaisa,

          commissionRate,
          commissionAmount: commissionAmountPaisa,
          providerAmount: providerAmountPaisa,

          status: "Pending",
          paidAt: null,
        });
      } catch (error: unknown) {
        if (
          typeof error === "object" &&
          error !== null &&
          "code" in error &&
          error.code === 11000
        ) {
          return res.status(409).json({
            success: false,
            message:
              "A payment attempt already exists. Please refresh and try again.",
          });
        }

        throw error;
      }
    }

    // Return amounts in paisa.
    // The frontend converts them into NPR for display.
    return res.status(200).json({
      success: true,
      message: "Demo payment initiated successfully.",
      payment: {
        id: String(payment._id),
        transactionUuid: payment.transactionUuid,
        serviceAmount: payment.serviceAmount,
        customerFee: payment.customerFee,
        totalAmount: payment.totalAmount,
        status: payment.status,
        gateway: payment.gateway,
      },
    });
  } catch (error) {
    console.error("Dummy payment initiation error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to initiate demo payment.",
    });
  }
};

// STEP 2: SIMULATE SUCCESSFUL PAYMENT
export const completeDummyPayment = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const customerId = req.loggedInUser?.id;
    const { paymentId } = req.body;

    if (!customerId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    if (
      typeof paymentId !== "string" ||
      !mongoose.isValidObjectId(paymentId)
    ) {
      return res.status(400).json({
        success: false,
        message: "A valid payment ID is required.",
      });
    }

    const payment = await Payment.findById(paymentId);

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment not found.",
      });
    }

    // Verify payment ownership.
    if (String(payment.customerId) !== String(customerId)) {
      return res.status(403).json({
        success: false,
        message: "You cannot complete this payment.",
      });
    }

    if (payment.gateway !== "dummy") {
      return res.status(400).json({
        success: false,
        message: "This is not a demo payment.",
      });
    }

    // Handle repeated successful requests safely.
    if (payment.status === "Completed") {
      return res.status(200).json({
        success: true,
        message: "Payment was already completed.",
        payment: {
          id: String(payment._id),
          status: payment.status,
        },
      });
    }

    if (payment.status !== "Pending") {
      return res.status(409).json({
        success: false,
        message: "This payment is no longer pending.",
      });
    }

    const booking = await BookingModel.findById(
      payment.bookingId
    );

    if (!booking || booking.status !== "Accepted") {
      return res.status(400).json({
        success: false,
        message:
          "This booking is no longer eligible for payment.",
      });
    }

    if (String(booking.customerId) !== String(customerId)) {
      return res.status(403).json({
        success: false,
        message: "Booking ownership verification failed.",
      });
    }

    // Start MongoDB transaction.
    const session = await mongoose.startSession();

    try {
      await session.withTransaction(async () => {
        // Update payment only if it is still pending.
        const updatedPayment = await Payment.findOneAndUpdate(
          {
            _id: payment._id,
            customerId,
            gateway: "dummy",
            status: "Pending",
          },
          {
            $set: {
              status: "Completed",
              gatewayReference: `DEMO-${randomUUID()}`,
              paidAt: new Date(),
            },
          },
          {
            returnDocument: "after",
            session,
          }
        );

        if (!updatedPayment) {
          throw new Error("Payment is no longer pending.");
        }

        // Update booking payment status.
        // Booking status remains Accepted.
        const updatedBooking = await BookingModel.updateOne(
          {
            _id: payment.bookingId,
            customerId,
            status: "Accepted",
            paymentStatus: { $ne: "Paid" },
          },
          {
            $set: {
              paymentStatus: "Paid",
            },
          },
          { session }
        );

        if (updatedBooking.matchedCount !== 1) {
          throw new Error("Booking could not be updated.");
        }
      });
    } finally {
      await session.endSession();
    }

    return res.status(200).json({
      success: true,
      message: "Demo payment completed successfully.",
      payment: {
        id: String(payment._id),
        status: "Completed",
        bookingId: String(payment.bookingId),
      },
    });
  } catch (error) {
    console.error("Dummy payment completion error:", error);

    const message =
      error instanceof Error
        ? error.message
        : "Unable to complete demo payment.";

    // Expected payment conflicts.
    if (
      message === "Payment is no longer pending." ||
      message === "Booking could not be updated."
    ) {
      return res.status(409).json({
        success: false,
        message,
      });
    }

    // Unexpected database/server errors.
    return res.status(500).json({
      success: false,
      message: "Unable to complete demo payment.",
    });
  }
};

// STEP 3: SIMULATE FAILED PAYMENT
export const failDummyPayment = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const customerId = req.loggedInUser?.id;
    const { paymentId } = req.body;

    if (!customerId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    if (
      typeof paymentId !== "string" ||
      !mongoose.isValidObjectId(paymentId)
    ) {
      return res.status(400).json({
        success: false,
        message: "A valid payment ID is required.",
      });
    }

    const payment = await Payment.findById(paymentId);

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment not found.",
      });
    }

    // Verify payment ownership.
    if (String(payment.customerId) !== String(customerId)) {
      return res.status(403).json({
        success: false,
        message: "You cannot modify this payment.",
      });
    }

    if (payment.gateway !== "dummy") {
      return res.status(400).json({
        success: false,
        message: "This is not a demo payment.",
      });
    }

    // Mark payment as failed only if it is still pending.
    const updatedPayment = await Payment.findOneAndUpdate(
      {
        _id: paymentId,
        customerId,
        gateway: "dummy",
        status: "Pending",
      },
      {
        $set: {
          status: "Failed",
        },
      },
      {
        returnDocument: "after",
      }
    );

    if (!updatedPayment) {
      return res.status(409).json({
        success: false,
        message: "This payment is no longer pending.",
      });
    }

    // Booking remains Accepted and Unpaid.
    // Customer can initiate another payment attempt.

    return res.status(200).json({
      success: true,
      message: "Demo payment marked as failed.",
      payment: {
        id: String(updatedPayment._id),
        status: updatedPayment.status,
        bookingId: String(updatedPayment.bookingId),
      },
    });
  } catch (error) {
    console.error("Dummy payment failure error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to process demo payment failure.",
    });
  }
};