import mongoose from "mongoose";
// Change this path if your payment model file has a different name
// import { Payment } from "../model/payment-model";
import { Payment } from "../model/payments/payment.model";

// Adds the completed payment breakdown (in paisa) to each booking
export const withPayments = async <T extends { _id?: unknown }>(
  bookings: T[]
) => {
  const payments = await Payment.find({
    bookingId: {
      $in: bookings.map((b) => b._id as mongoose.Types.ObjectId),
    },
    status: "Completed",
  })
    .select("bookingId serviceAmount customerFee totalAmount")
    .lean();

  const byBooking = new Map(payments.map((p) => [String(p.bookingId), p]));

  return bookings.map((booking) => {
    const doc = booking as T & { toJSON?: () => object };
    const plain = doc.toJSON ? doc.toJSON() : booking;
    const payment = byBooking.get(String(booking._id));

    if (!payment) return plain;

    return {
      ...plain,
      payment: {
        serviceAmount: payment.serviceAmount,
        customerFee: payment.customerFee,
        totalAmount: payment.totalAmount,
      },
    };
  });
};