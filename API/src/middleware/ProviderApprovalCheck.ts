
import { type Response, type NextFunction } from "express";

import { type AuthRequest } from "../types/Request";
import UserModel from "../model/user-model";
import ProfessionalProfileModel from "../model/professional-profile-model";

const ProviderApprovalCheck = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    // CHECK AUTHENTICATED USER
    if (!req.loggedInUser?.id) {
      return next({
        code: 401,
        message: "Login required.",
      });
    }

    // CHECK PROVIDER ROLE
    if (req.loggedInUser.role !== "provider") {
      return next({
        code: 403,
        message: "Only providers can access this resource.",
      });
    }

    // FIND PROVIDER ACCOUNT
    const user = await UserModel.findById(req.loggedInUser.id);

    if (!user) {
      return next({
        code: 404,
        message: "Provider account not found.",
      });
    }

    // CHECK ACCOUNT STATUS
    if (user.accountStatus !== "active") {
      return next({
        code: 403,
        message:
          user.accountStatus === "rejected"
            ? "Your provider application has been rejected."
            : "Your provider application is waiting for admin approval.",
      });
    }

    // FIND PROVIDER PROFILE
    const profile = await ProfessionalProfileModel.findOne({
      userId: user._id,
    });

    if (!profile) {
      return next({
        code: 403,
        message: "Please complete your provider profile first.",
      });
    }

    // CHECK PROFILE APPROVAL
    if (profile.verificationStatus !== "approved") {
      return next({
        code: 403,
        message: "Your provider profile has not been approved yet.",
      });
    }

    return next();

  } catch (exception) {
    console.error("Provider Approval Middleware Error:", exception);
    return next(exception);
  }
};

export default ProviderApprovalCheck;
