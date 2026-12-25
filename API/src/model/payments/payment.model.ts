
import mongoose, { Schema, Document } from "mongoose";

export type PaymentStatus =
  | "Pending"
  | "Completed"
  | "Failed"
  | "Refunded";

export interface IPayment extends Document {
  bookingId: mongoose.Types.ObjectId;
  customerId: mongoose.Types.ObjectId;
  providerId: mongoose.Types.ObjectId;

  transactionUuid: string;
  gatewayReference?: string;

  gateway: "esewa" | "dummy";

  // All monetary values are stored in paisa.
  serviceAmount: number;
  customerFee: number;
  totalAmount: number;

  commissionRate: number;
  commissionAmount: number;
  providerAmount: number;

  status: PaymentStatus;

  paidAt?: Date | null;
}

const paymentSchema = new Schema<IPayment>(
  {
    bookingId: {
      type: Schema.Types.ObjectId,
      ref: "Booking",
      required: true,
    },

    customerId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    providerId: {
      type: Schema.Types.ObjectId,
      ref: "ProfessionalProfile",
      required: true,
    },

    transactionUuid: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    gatewayReference: {
      type: String,
      trim: true,
    },

    gateway: {
      type: String,
      enum: ["esewa", "dummy"],
      default: "dummy",
      required: true,
    },

    serviceAmount: {
      type: Number,
      required: true,
      min: 1,
      validate: Number.isInteger,
    },

    customerFee: {
      type: Number,
      required: true,
      min: 0,
      validate: Number.isInteger,
    },

    totalAmount: {
      type: Number,
      required: true,
      min: 1,
      validate: Number.isInteger,
    },

    commissionRate: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },

    commissionAmount: {
      type: Number,
      required: true,
      min: 0,
      validate: Number.isInteger,
    },

    providerAmount: {
      type: Number,
      required: true,
      min: 0,
      validate: Number.isInteger,
    },

    status: {
      type: String,
      enum: ["Pending", "Completed", "Failed", "Refunded"],
      default: "Pending",
      index: true,
    },

    paidAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Customer payment history.
paymentSchema.index({
  customerId: 1,
  createdAt: -1,
});

// Provider payment history.
paymentSchema.index({
  providerId: 1,
  createdAt: -1,
});

// Booking payment history.
paymentSchema.index({
  bookingId: 1,
  createdAt: -1,
});

// Only one pending payment attempt per booking.
// Failed or refunded attempts do not prevent a new attempt.
paymentSchema.index(
  { bookingId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: "Pending",
    },
    name: "one_pending_payment_per_booking",
  }
);

export const Payment = mongoose.model<IPayment>(
  "Payment",
  paymentSchema
);
