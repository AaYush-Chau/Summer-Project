
import mongoose from "mongoose";

// Reusable schema for uploaded files
const uploadedFileSchema = new mongoose.Schema(
  {
    originalName: {
      type: String,
      trim: true,
    },

    filename: {
      type: String,
      trim: true,
    },

    size: {
      type: Number,
      min: 0,
    },

    mimetype: {
      type: String,
      trim: true,
    },

    path: {
      type: String,
      trim: true,
    },
  },
  {
    _id: false,
  }
);

const professionalProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },

    dob: {
      type: Date,
      required: true,
    },

    service: {
      type: String,
      required: true,
      enum: ["plumber", "electrician", "cleaner", "painter"],
    },

    experience: {
      type: Number,
      required: true,
      min: 0,
    },

    price: {
      type: Number,
      required: true,
      min: 0,
    },

    // Provider profile image
    profileImage: {
      type: uploadedFileSchema,
      default: null,
    },

    // Citizenship documents
    citizenshipFront: {
      type: uploadedFileSchema,
      default: null,
    },

    citizenshipBack: {
      type: uploadedFileSchema,
      default: null,
    },

    // Professional certificate
    professionalCertificate: {
      type: uploadedFileSchema,
      default: null,
    },

    availability: {
      type: String,
      enum: ["Available", "Busy", "Unavailable"],
      default: "Available",
    },

    // Admin verification
    verificationStatus: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },

    rejectionReason: {
      type: String,
      trim: true,
      default: null,
    },

    reviewedAt: {
      type: Date,
      default: null,
    },

    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

const ProfessionalProfileModel =
  mongoose.models.ProfessionalProfile ||
  mongoose.model("ProfessionalProfile", professionalProfileSchema);

export default ProfessionalProfileModel;
