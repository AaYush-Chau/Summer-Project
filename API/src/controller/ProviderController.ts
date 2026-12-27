import { type Response, type NextFunction } from "express";
import { type AuthRequest } from "../types/Request";

import ProfessionalProfileModel from "../model/professional-profile-model";
import UserModel from "../model/user-model";

import fs from "fs/promises";
import path from "path";
import mongoose from "mongoose";

// ==========================================
// TYPES
// ==========================================

interface UploadedFileData {
  originalName: string;
  filename: string;
  size: number;
  mimetype: string;
  path: string;
}

interface ProviderUploadedFiles {
  profileImage?: Express.Multer.File[];
  citizenshipFront?: Express.Multer.File[];
  citizenshipBack?: Express.Multer.File[];
  professionalCertificate?: Express.Multer.File[];
}

type ProviderService =
  | "plumber"
  | "electrician"
  | "cleaner"
  | "painter";

// ==========================================
// CONTROLLER
// ==========================================

class ProviderController {
  // ==========================================
  // GET UPLOADED FILES
  // ==========================================

  private getUploadedFiles = (
    req: AuthRequest
  ): ProviderUploadedFiles => {
    return (req.files as ProviderUploadedFiles) || {};
  };

  // ==========================================
  // CLEANUP NEWLY UPLOADED FILES
  // ==========================================

  private cleanupUploadedFiles = async (req: AuthRequest) => {
    const files = this.getUploadedFiles(req);
    const uploadedFiles = Object.values(files).flat();

    await Promise.all(
      uploadedFiles.map(async (file) => {
        try {
          await fs.unlink(file.path);
        } catch {
          // Ignore cleanup errors
        }
      })
    );
  };

  // ==========================================
  // CONVERT MULTER FILE TO METADATA
  // ==========================================

  private getFileData = (
    file?: Express.Multer.File[]
  ): UploadedFileData | undefined => {
    if (!file || file.length === 0) {
      return undefined;
    }

    const uploadedFile = file[0];

    const relativePath = path
      .relative(process.cwd(), uploadedFile.path)
      .split(path.sep)
      .join("/");

    return {
      originalName: uploadedFile.originalname,
      filename: uploadedFile.filename,
      size: uploadedFile.size,
      mimetype: uploadedFile.mimetype,
      path: relativePath,
    };
  };

  // ==========================================
  // VALIDATE PROVIDER FORM DATA
  // ==========================================

  private validateProviderData = (body: AuthRequest["body"]) => {
    const {
      email,
      dob,
      service,
      experience,
      price,
    } = body;

    if (
      !email ||
      !dob ||
      !service ||
      experience === undefined ||
      experience === "" ||
      price === undefined ||
      price === ""
    ) {
      throw {
        code: 400,
        message:
          "Email, date of birth, service, experience and price are required.",
      };
    }

    if (
      typeof email !== "string" ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    ) {
      throw {
        code: 400,
        message: "Please provide a valid email address.",
      };
    }

    const validServices: ProviderService[] = [
      "plumber",
      "electrician",
      "cleaner",
      "painter",
    ];

    if (
      typeof service !== "string" ||
      !validServices.includes(service as ProviderService)
    ) {
      throw {
        code: 400,
        message: `Invalid service. Expected one of: ${validServices.join(", ")}`,
      };
    }

    const experienceNumber = Number(experience);
    const priceNumber = Number(price);

    if (
      !Number.isFinite(experienceNumber) ||
      experienceNumber < 0 ||
      !Number.isFinite(priceNumber) ||
      priceNumber < 0
    ) {
      throw {
        code: 400,
        message:
          "Experience and price must be valid non-negative numbers.",
      };
    }

    const dobDate = new Date(dob);

    if (
      Number.isNaN(dobDate.getTime()) ||
      dobDate.getTime() > Date.now()
    ) {
      throw {
        code: 400,
        message: "Please provide a valid date of birth.",
      };
    }

    return {
      email: email.trim().toLowerCase(),
      dob: dobDate,
      service: service as ProviderService,
      experience: experienceNumber,
      price: priceNumber,
    };
  };

  // ==========================================
  // CREATE PROVIDER PROFILE
  // POST /provider/details
  // ==========================================

  createProviderDetails = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    let profileSaved = false;

    try {
      const loggedInUser = req.loggedInUser;

      if (!loggedInUser) {
        throw {
          code: 401,
          message: "Login required.",
        };
      }

      const user = await UserModel.findById(loggedInUser.id);

      if (!user || user.role !== "provider") {
        throw {
          code: 403,
          message:
            "Only service providers can create a professional profile.",
        };
      }

      if (user.accountStatus === "rejected") {
        throw {
          code: 403,
          message:
            "Your application was rejected. Please update your existing application.",
        };
      }

      const existingProfile =
        await ProfessionalProfileModel.findOne({
          userId: loggedInUser.id,
        });

      if (existingProfile) {
        throw {
          code: 409,
          message: "You already have a provider profile.",
        };
      }

      const formData = this.validateProviderData(req.body);
      const files = this.getUploadedFiles(req);

      const profileImage = this.getFileData(files.profileImage);
      const citizenshipFront = this.getFileData(
        files.citizenshipFront
      );
      const citizenshipBack = this.getFileData(
        files.citizenshipBack
      );
      const professionalCertificate = this.getFileData(
        files.professionalCertificate
      );

      if (!citizenshipFront || !citizenshipBack) {
        throw {
          code: 400,
          message:
            "Citizenship front and back documents are required.",
        };
      }

      const profile = await ProfessionalProfileModel.create({
        userId: loggedInUser.id,

        ...formData,

        profileImage,
        citizenshipFront,
        citizenshipBack,
        professionalCertificate,

        availability: "Available",

        verificationStatus: "pending",
        rejectionReason: null,
        reviewedAt: null,
        reviewedBy: null,
      });

      profileSaved = true;

      user.accountStatus = "pending";
      await user.save();

      return res.status(201).json({
        data: {
          profile,
          accountStatus: user.accountStatus,
          verificationStatus: profile.verificationStatus,
        },
        message:
          "Your professional application has been submitted successfully. Please wait for admin approval.",
        meta: null,
      });
    } catch (exception) {
      if (!profileSaved) {
        await this.cleanupUploadedFiles(req);
      }

      return next(exception);
    }
  };

  // ==========================================
  // UPDATE AND RESUBMIT REJECTED PROFILE
  // PUT /provider/details
  // ==========================================

  updateProviderDetails = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    let profileSaved = false;

    try {
      const loggedInUser = req.loggedInUser;

      if (!loggedInUser) {
        throw {
          code: 401,
          message: "Login required.",
        };
      }

      const user = await UserModel.findById(loggedInUser.id);

      if (!user || user.role !== "provider") {
        throw {
          code: 403,
          message:
            "Only service providers can update their professional profile.",
        };
      }

      const profile = await ProfessionalProfileModel.findOne({
        userId: loggedInUser.id,
      });

      if (!profile) {
        throw {
          code: 404,
          message:
            "Provider profile not found. Please submit a new application.",
        };
      }

      // Only rejected applications can be resubmitted.
      if (profile.verificationStatus !== "rejected") {
        throw {
          code: 403,
          message:
            "Only rejected applications can be updated and resubmitted.",
        };
      }

      const formData = this.validateProviderData(req.body);
      const files = this.getUploadedFiles(req);

      const profileImage = this.getFileData(files.profileImage);
      const citizenshipFront = this.getFileData(
        files.citizenshipFront
      );
      const citizenshipBack = this.getFileData(
        files.citizenshipBack
      );
      const professionalCertificate = this.getFileData(
        files.professionalCertificate
      );

      // Existing documents are retained if no replacement is uploaded.
      if (
        !citizenshipFront &&
        !profile.citizenshipFront?.filename
      ) {
        throw {
          code: 400,
          message: "Citizenship front document is required.",
        };
      }

      if (
        !citizenshipBack &&
        !profile.citizenshipBack?.filename
      ) {
        throw {
          code: 400,
          message: "Citizenship back document is required.",
        };
      }

      // Update normal profile information.
      profile.email = formData.email;
      profile.dob = formData.dob;
      profile.service = formData.service;
      profile.experience = formData.experience;
      profile.price = formData.price;

      // Replace documents only when new files are uploaded.
      if (profileImage) {
        profile.profileImage = profileImage;
      }

      if (citizenshipFront) {
        profile.citizenshipFront = citizenshipFront;
      }

      if (citizenshipBack) {
        profile.citizenshipBack = citizenshipBack;
      }

      if (professionalCertificate) {
        profile.professionalCertificate =
          professionalCertificate;
      }

      // Reset verification for another admin review.
      profile.verificationStatus = "pending";
      profile.rejectionReason = null;
      profile.reviewedAt = null;
      profile.reviewedBy = null;

      await profile.save();
      profileSaved = true;

      // Provider remains pending until admin approves.
      user.accountStatus = "pending";
      await user.save();

      return res.status(200).json({
        data: {
          profile,
          accountStatus: user.accountStatus,
          verificationStatus: profile.verificationStatus,
        },
        message:
          "Your updated application has been submitted successfully. Please wait for admin approval.",
        meta: null,
      });
    } catch (exception) {
      if (!profileSaved) {
        await this.cleanupUploadedFiles(req);
      }

      return next(exception);
    }
  };

  // ==========================================
  // GET LOGGED-IN PROVIDER PROFILE
  // GET /provider/details
  // ==========================================

  getProviderDetails = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const loggedInUser = req.loggedInUser;

      if (!loggedInUser) {
        return next({
          code: 401,
          message: "Login required.",
        });
      }

      const [profile, user] = await Promise.all([
        ProfessionalProfileModel.findOne({
          userId: loggedInUser.id,
        }),
        UserModel.findById(loggedInUser.id).select(
          "accountStatus role"
        ),
      ]);

      if (!user || user.role !== "provider") {
        return next({
          code: 403,
          message: "Provider account not found.",
        });
      }

      if (!profile) {
        return res.json({
          data: {
            profile: null,
            accountStatus: user.accountStatus,
            verificationStatus: "not_submitted",
          },
          message:
            "Professional profile has not been submitted yet.",
          meta: null,
        });
      }

      return res.json({
        data: {
          profile,
          accountStatus: user.accountStatus,
          verificationStatus: profile.verificationStatus,
          rejectionReason: profile.rejectionReason,
        },
        message: "Provider profile found.",
        meta: null,
      });
    } catch (exception) {
      return next(exception);
    }
  };

  // ==========================================
  // GET APPROVED PROVIDERS BY SERVICE
  // GET /provider/service/:service
  // PUBLIC API
  // ==========================================

  getProvidersByService = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const serviceParam = req.params.service;

      const validServices: ProviderService[] = [
        "plumber",
        "electrician",
        "cleaner",
        "painter",
      ];

      if (
        typeof serviceParam !== "string" ||
        !validServices.includes(
          serviceParam as ProviderService
        )
      ) {
        return next({
          code: 400,
          message: `Invalid service. Expected one of: ${validServices.join(", ")}`,
        });
      }

      const providers = await ProfessionalProfileModel.find({
        service: serviceParam,
        verificationStatus: "approved",
      })
        .select(
          "-citizenshipFront -citizenshipBack -professionalCertificate -dob -email -rejectionReason -reviewedAt -reviewedBy"
        )
        .populate({
          path: "userId",
          select: "fullname phone",
          match: {
            role: "provider",
            accountStatus: "active",
          },
        })
        .sort({ createdAt: -1 });

      const approvedProviders = providers.filter(
        (provider) => provider.userId !== null
      );

      return res.json({
        data: approvedProviders,
        message: `${serviceParam} providers found successfully.`,
        meta: {
          count: approvedProviders.length,
        },
      });
    } catch (exception) {
      return next(exception);
    }
  };

  // ==========================================
  // GET PROVIDER PROFILE IMAGE
  // GET /provider/:providerId/image
  // PUBLIC API - APPROVED PROVIDERS ONLY
  // ==========================================

  getProviderProfileImage = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const { providerId } = req.params;

      if (!mongoose.isValidObjectId(providerId)) {
        return next({
          code: 400,
          message: "Invalid provider ID.",
        });
      }

      const provider = await ProfessionalProfileModel.findOne({
        _id: providerId,
        verificationStatus: "approved",
      })
        .select("profileImage")
        .populate({
          path: "userId",
          select: "accountStatus role",
          match: {
            role: "provider",
            accountStatus: "active",
          },
        });

      if (!provider || !provider.userId) {
        return next({
          code: 404,
          message: "Approved provider not found.",
        });
      }

      const profileImage = provider.profileImage;

      if (!profileImage?.filename) {
        return next({
          code: 404,
          message: "Provider profile image not found.",
        });
      }

      const filename = profileImage.filename;

      if (path.basename(filename) !== filename) {
        return next({
          code: 403,
          message: "Invalid image filename.",
        });
      }

      let absoluteImagePath: string | null = null;

      const uploadsDirectory = path.resolve(
        process.cwd(),
        "uploads",
        "providers"
      );

      if (profileImage.path) {
        const newImagePath = path.resolve(
          process.cwd(),
          profileImage.path
        );

        if (
          newImagePath.startsWith(
            uploadsDirectory + path.sep
          )
        ) {
          try {
            await fs.access(newImagePath);
            absoluteImagePath = newImagePath;
          } catch {
            // Continue to check the old image location.
          }
        }
      }

      if (!absoluteImagePath) {
        const oldUploadsDirectory = path.resolve(
          process.cwd(),
          "public",
          "uploads",
          "images",
          "provider"
        );

        const oldImagePath = path.resolve(
          oldUploadsDirectory,
          filename
        );

        try {
          await fs.access(oldImagePath);
          absoluteImagePath = oldImagePath;
        } catch {
          // Image not found.
        }
      }

      if (!absoluteImagePath) {
        return next({
          code: 404,
          message: "Profile image file not found.",
        });
      }

      res.setHeader(
        "Cache-Control",
        "public, max-age=3600"
      );

      return res.sendFile(
        absoluteImagePath,
        (error) => {
          if (error && !res.headersSent) {
            next(error);
          }
        }
      );
    } catch (exception) {
      return next(exception);
    }
  };

  // ==========================================
  // GET APPROVED PROVIDER BY ID
  // GET /provider/:providerId
  // PUBLIC API
  // ==========================================

  getProviderById = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const { providerId } = req.params;

      if (!mongoose.isValidObjectId(providerId)) {
        return next({
          code: 400,
          message: "Invalid provider ID.",
        });
      }

      const provider = await ProfessionalProfileModel.findOne({
        _id: providerId,
        verificationStatus: "approved",
      })
        .select(
          "-citizenshipFront -citizenshipBack -professionalCertificate -dob -email -rejectionReason -reviewedAt -reviewedBy"
        )
        .populate({
          path: "userId",
          select: "fullname phone",
          match: {
            role: "provider",
            accountStatus: "active",
          },
        });

      if (!provider || !provider.userId) {
        return next({
          code: 404,
          message: "Approved provider not found.",
        });
      }

      return res.json({
        data: provider,
        message:
          "Professional details fetched successfully.",
        meta: null,
      });
    } catch (exception) {
      return next(exception);
    }
  };
}

export default ProviderController;