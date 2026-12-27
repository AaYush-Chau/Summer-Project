import { type Response, type NextFunction } from "express";
import { type AuthRequest } from "../types/Request";
import ProfessionalProfileModel from "../model/professional-profile-model";
import UserModel from "../model/user-model";
import fs from "fs/promises";
import path from "path";
import mongoose from "mongoose";

const DOCUMENTS = {
  profileImage: "Profile Photograph",
  citizenshipFront: "Citizenship Front",
  citizenshipBack: "Citizenship Back",
  professionalCertificate: "Professional Certificate",
} as const;

type DocumentKey = keyof typeof DOCUMENTS;

interface FileData {
  filename?: string;
  path?: string;
  mimetype?: string;
}

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/jpg",
  "application/pdf",
];

const findFile = async (file: FileData): Promise<string | null> => {
  const roots = [
    path.resolve(process.cwd(), "uploads"),
    path.resolve(process.cwd(), "public", "uploads"),
  ];

  const candidates = [
    file.path ? path.resolve(process.cwd(), file.path) : null,
    file.filename
      ? path.resolve(
          process.cwd(),
          "public",
          "uploads",
          "images",
          "provider",
          path.basename(file.filename)
        )
      : null,
  ];

  for (const candidate of candidates) {
    if (
      !candidate ||
      !roots.some((root) => candidate.startsWith(root + path.sep))
    ) {
      continue;
    }

    try {
      await fs.access(candidate);
      return candidate;
    } catch {
      // Try the next location.
    }
  }

  return null;
};

class AdminProviderController {
  // ==========================================
  // GET ALL SERVICE PROVIDERS (ADMIN)
  // GET /admin/providers
  // ==========================================
  listProviders = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const users = (await UserModel.find({ role: "provider" })
        .select("fullname email phone accountStatus createdAt")
        .sort({ createdAt: -1 })
        .lean()) as any[];

      const profiles = (await ProfessionalProfileModel.find({
        userId: { $in: users.map((u) => u._id) },
      }).lean()) as any[];

      const byUser = new Map(profiles.map((p) => [String(p.userId), p]));

      const data = users.map((u) => {
        const p = byUser.get(String(u._id));

        // Legacy accounts without a verification status remain approved.
        const fallback =
          u.accountStatus === "pending"
            ? "not_submitted"
            : u.accountStatus === "rejected"
              ? "rejected"
              : "approved";

        return {
          _id: String(p?._id ?? u._id),
          name: u.fullname,
          phone: u.phone,
          email: p?.email ?? u.email,
          dob: p?.dob,
          service: p?.service ?? "",
          experience: p?.experience,
          price: p?.price,
          availability: p?.availability,
          verificationStatus: p?.verificationStatus ?? fallback,
          rejectionReason: p?.rejectionReason,
          submittedAt: p
            ? p.verificationStatus === "pending"
              ? p.updatedAt ?? p.createdAt
              : p.createdAt
            : undefined,
          profileImage:
            p?.verificationStatus === "approved" && p.profileImage?.filename
              ? `${req.protocol}://${req.get("host")}/provider/${p._id}/image`
              : undefined,
          documents: p
            ? (Object.keys(DOCUMENTS) as DocumentKey[])
                .filter((key) => p[key]?.filename)
                .map((key) => ({ key, name: DOCUMENTS[key] }))
            : [],
        };
      });

      return res.json({
        status: true,
        data,
        message: "Providers fetched successfully.",
        meta: { count: data.length },
      });
    } catch (exception) {
      return next(exception);
    }
  };

  // ==========================================
  // GET PROVIDER VERIFICATION DOCUMENT (ADMIN)
  // GET /admin/providers/:id/documents/:key
  // ==========================================
  getDocument = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const id = String(req.params.id);
      const key = String(req.params.key);

      if (
        !mongoose.isValidObjectId(id) ||
        !Object.prototype.hasOwnProperty.call(DOCUMENTS, key)
      ) {
        return next({
          code: 400,
          message: "Invalid document request.",
        });
      }

      const profile = (await ProfessionalProfileModel.findById(id)
        .select(key)
        .lean()) as any;

      const file: FileData | undefined = profile?.[key];
      const filePath = file ? await findFile(file) : null;

      if (!filePath || !ALLOWED_TYPES.includes(file?.mimetype ?? "")) {
        return next({
          code: 404,
          message: "Document not found.",
        });
      }

      res.setHeader(
        "Content-Type",
        file!.mimetype === "image/jpg" ? "image/jpeg" : file!.mimetype!
      );
      res.setHeader("Cache-Control", "private, no-store");
      res.setHeader("X-Content-Type-Options", "nosniff");

      return res.sendFile(filePath, { cacheControl: false }, (error) => {
        if (error && !res.headersSent) {
          next(error);
        }
      });
    } catch (exception) {
      return next(exception);
    }
  };

  // ==========================================
  // APPROVE OR REJECT PROVIDER APPLICATION
  // PATCH /admin/providers/:id/verification
  // ==========================================
  reviewProvider = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    try {
      if (!req.loggedInUser) {
        return next({
          code: 401,
          message: "Login required.",
        });
      }

      const id = String(req.params.id);
      const { status, rejectionReason } = req.body ?? {};
      const reason =
        typeof rejectionReason === "string" ? rejectionReason.trim() : "";

      if (
        !mongoose.isValidObjectId(id) ||
        !["approved", "rejected"].includes(status)
      ) {
        return next({
          code: 400,
          message: "Invalid review request.",
        });
      }

      if (status === "rejected" && (!reason || reason.length > 500)) {
        return next({
          code: 400,
          message:
            "A rejection reason of up to 500 characters is required.",
        });
      }

      // Matching on "pending" prevents duplicate reviews of the same application.
      const profile = await ProfessionalProfileModel.findOneAndUpdate(
        { _id: id, verificationStatus: "pending" },
        {
          verificationStatus: status,
          rejectionReason: status === "rejected" ? reason : null,
          reviewedAt: new Date(),
          reviewedBy: req.loggedInUser.id,
        },
        { returnDocument: "after", runValidators: true }
      );

      if (!profile) {
        return next({
          code: 409,
          message: "This application is no longer pending.",
        });
      }

      try {
        const user = await UserModel.findOneAndUpdate(
          { _id: profile.userId, role: "provider" },
          { accountStatus: status === "approved" ? "active" : "rejected" },
          { returnDocument: "after", runValidators: true }
        );

        if (!user) {
          throw {
            code: 404,
            message: "Provider account not found.",
          };
        }
      } catch (error) {
        // Revert profile state so user and profile statuses stay synchronized.
        await ProfessionalProfileModel.updateOne(
          { _id: id },
          {
            verificationStatus: "pending",
            rejectionReason: null,
            reviewedAt: null,
            reviewedBy: null,
          }
        );
        throw error;
      }

      return res.json({
        status: true,
        data: null,
        message: `Provider ${status}.`,
        meta: null,
      });
    } catch (exception) {
      return next(exception);
    }
  };
}

export default AdminProviderController;