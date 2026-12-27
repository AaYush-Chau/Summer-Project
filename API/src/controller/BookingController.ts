import { type Response, type NextFunction } from "express";

import { type AuthRequest } from "../types/Request";

import BookingModel from "../model/booking-model";

import ProfessionalProfileModel from "../model/professional-profile-model";

import UserModel from "../model/user-model";

import { withPayments } from "../utils/withPayments";

class BookingController {
  // ==========================================
  // CREATE BOOKING - CUSTOMER
  // ==========================================
  createBooking = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const loggedInUser = req.loggedInUser;

      if (!loggedInUser) {
        return next({
          code: 401,
          message: "Login required",
        });
      }

      const {
        providerId,
        service,
        bookingDate,
        bookingTime,
        address,
        description,
      } = req.body;

      if (
        !providerId ||
        !service ||
        !bookingDate ||
        !bookingTime ||
        !address ||
        !description
      ) {
        return next({
          code: 400,
          message:
            "providerId, service, bookingDate, bookingTime, address and description are required",
        });
      }

      const validServices = [
        "plumber",
        "electrician",
        "cleaner",
        "painter",
      ];

      if (!validServices.includes(service)) {
        return next({
          code: 400,
          message: `Invalid service "${service}"`,
        });
      }

      // FIND PROFESSIONAL
      const provider =
        await ProfessionalProfileModel.findById(providerId);

      if (!provider) {
        return next({
          code: 404,
          message: "Professional not found",
        });
      }

      // CHECK PROVIDER APPROVAL
      if (provider.verificationStatus !== "approved") {
        return next({
          code: 403,
          message: "This professional is not approved yet.",
        });
      }

      const providerUser = await UserModel.findById(provider.userId);

      if (!providerUser || providerUser.accountStatus !== "active") {
        return next({
          code: 403,
          message: "This professional account is not active.",
        });
      }

      // CHECK SERVICE MATCH
      if (provider.service !== service) {
        return next({
          code: 400,
          message:
            "Selected service does not match the professional's service",
        });
      }

      // CHECK AVAILABILITY
      if (provider.availability === "Unavailable") {
        return next({
          code: 400,
          message: "This professional is currently unavailable",
        });
      }

      // CHECK EXISTING PENDING BOOKING
      const pendingBooking = await BookingModel.findOne({
        customerId: loggedInUser.id,
        providerId: provider._id,
        status: "Pending",
      });

      if (pendingBooking) {
        return next({
          code: 409,
          message:
            "You already have a pending booking request with this service provider.",
        });
      }

      // 12-HOUR BOOKING RESTRICTION
      const twelveHoursAgo = new Date(
        Date.now() - 12 * 60 * 60 * 1000
      );

      const recentBooking = await BookingModel.findOne({
        customerId: loggedInUser.id,
        providerId: provider._id,
        status: {
          $in: ["Accepted", "Rejected"],
        },
        statusChangedAt: {
          $gte: twelveHoursAgo,
        },
      }).sort({
        statusChangedAt: -1,
      });

      if (recentBooking && recentBooking.statusChangedAt) {
        const unlockTime = new Date(
          recentBooking.statusChangedAt.getTime() +
            12 * 60 * 60 * 1000
        );

        const remainingMilliseconds =
          unlockTime.getTime() - Date.now();

        const remainingHours = Math.ceil(
          remainingMilliseconds / (1000 * 60 * 60)
        );

        return next({
          code: 409,
          message:
            `You cannot book this service provider again yet. ` +
            `Please wait approximately ${remainingHours} hour(s).`,
        });
      }

      // CREATE BOOKING
      const booking = await BookingModel.create({
        customerId: loggedInUser.id,
        providerId: provider._id,
        service,
        bookingDate,
        bookingTime,
        address,
        description,
        price: provider.price,
        status: "Pending",
        statusChangedAt: null,
      });

      return res.status(201).json({
        data: booking,
        message: "Booking request sent successfully",
        meta: null,
      });
    } catch (exception) {
      next(exception);
    }
  };

  // ==========================================
  // GET BOOKINGS FOR LOGGED-IN PROVIDER
  // ==========================================
  getProviderBookings = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const loggedInUser = req.loggedInUser;

      if (!loggedInUser) {
        return next({
          code: 401,
          message: "Login required",
        });
      }

      // CHECK USER ACCOUNT STATUS
      const user = await UserModel.findById(loggedInUser.id);

      if (!user) {
        return next({
          code: 404,
          message: "Provider account not found",
        });
      }

      if (user.accountStatus !== "active") {
        return next({
          code: 403,
          message: "Your professional account is not approved yet.",
        });
      }

      // FIND PROFESSIONAL PROFILE
      const provider =
        await ProfessionalProfileModel.findOne({
          userId: loggedInUser.id,
        });

      if (!provider) {
        console.error(
          "No professional profile found for user:",
          loggedInUser.id
        );

        return next({
          code: 404,
          message: "Professional profile not found",
        });
      }

      if (provider.verificationStatus !== "approved") {
        return next({
          code: 403,
          message: "Your professional profile is awaiting approval.",
        });
      }

      // FIND BOOKINGS
      const bookings = await BookingModel.find({
        providerId: provider._id,
      })
        .populate("customerId", "fullname phone")
        .sort({ createdAt: -1 });

      return res.json({
        data: bookings,
        message: "Booking requests fetched successfully",
        meta: {
          count: bookings.length,
        },
      });
    } catch (exception) {
      console.error("Get provider bookings error:", exception);
      next(exception);
    }
  };

  // ==========================================
  // UPDATE BOOKING STATUS
  // ==========================================
  updateBookingStatus = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const loggedInUser = req.loggedInUser;

      if (!loggedInUser) {
        return next({
          code: 401,
          message: "Login required",
        });
      }

      // CHECK USER ACCOUNT STATUS
      const user = await UserModel.findById(loggedInUser.id);

      if (!user || user.accountStatus !== "active") {
        return next({
          code: 403,
          message: "Your professional account is not active.",
        });
      }

      const { bookingId } = req.params;
      const { status } = req.body;

      if (!bookingId || !status) {
        return next({
          code: 400,
          message: "Booking ID and status are required",
        });
      }

      const allowedStatuses = [
        "Accepted",
        "Rejected",
        "Completed",
        "Cancelled",
      ];

      if (!allowedStatuses.includes(status)) {
        return next({
          code: 400,
          message: `Invalid status. Allowed values: ${allowedStatuses.join(
            ", "
          )}`,
        });
      }

      // FIND PROVIDER PROFILE
      const provider =
        await ProfessionalProfileModel.findOne({
          userId: loggedInUser.id,
        });

      if (!provider) {
        return next({
          code: 404,
          message: "Professional profile not found",
        });
      }

      if (provider.verificationStatus !== "approved") {
        return next({
          code: 403,
          message: "Your professional profile is not approved yet.",
        });
      }

      // FIND BOOKING
      const booking = await BookingModel.findOne({
        _id: bookingId,
        providerId: provider._id,
      });

      if (!booking) {
        return next({
          code: 404,
          message: "Booking not found",
        });
      }

      // UPDATE STATUS
      booking.status = status;

      if (status === "Accepted" || status === "Rejected") {
        booking.statusChangedAt = new Date();
      }

      await booking.save();

      await booking.populate("customerId", "fullname phone");

      return res.json({
        data: booking,
        message: `Booking ${status.toLowerCase()} successfully`,
        meta: null,
      });
    } catch (exception) {
      next(exception);
    }
  };

  // ==========================================
  // GET BOOKINGS FOR LOGGED-IN CUSTOMER
  // ==========================================
  getCustomerBookings = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const loggedInUser = req.loggedInUser;

      if (!loggedInUser) {
        return next({
          code: 401,
          message: "Login required",
        });
      }

      // FIND CUSTOMER BOOKINGS
      const bookings = await BookingModel.find({
        customerId: loggedInUser.id,
      })
        .populate(
          "providerId",
          "email service experience price availability profileImage"
        )
        .sort({ createdAt: -1 });

      return res.json({
        // Includes the paid breakdown (service amount, fee and total)
        data: await withPayments(bookings),
        message: "Customer bookings fetched successfully",
        meta: {
          count: bookings.length,
        },
      });
    } catch (exception) {
      next(exception);
    }
  };
}

export default BookingController;