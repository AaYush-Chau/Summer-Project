
import { Router } from "express";

import ProviderController from "../controller/ProviderController";
import AuthCheck from "../middleware/Auth";
import uploader from "../middleware/Uploader";
import asyncHandler from "../middleware/asyncHandler";

const providerCtrl = new ProviderController();

const providerRouter = Router();

// ==========================================
// GET PROVIDERS BY SERVICE
// PUBLIC API
// ==========================================

providerRouter.get(
  "/service/:service",
  asyncHandler(providerCtrl.getProvidersByService)
);

// ==========================================
// GET LOGGED-IN PROVIDER DETAILS
// ==========================================

providerRouter.get(
  "/details",
  AuthCheck(["provider"]),
  asyncHandler(providerCtrl.getProviderDetails)
);

// ==========================================
// CREATE PROVIDER PROFILE
// POST /provider/details
// ==========================================

providerRouter.post(
  "/details",
  AuthCheck(["provider"]),
  uploader("/provider").fields([
    { name: "profileImage", maxCount: 1 },
    { name: "citizenshipFront", maxCount: 1 },
    { name: "citizenshipBack", maxCount: 1 },
    { name: "professionalCertificate", maxCount: 1 },
  ]),
  asyncHandler(providerCtrl.createProviderDetails)
);

// ==========================================
// UPDATE AND RESUBMIT REJECTED PROFILE
// PUT /provider/details
// ==========================================

providerRouter.put(
  "/details",
  AuthCheck(["provider"]),
  uploader("/provider").fields([
    { name: "profileImage", maxCount: 1 },
    { name: "citizenshipFront", maxCount: 1 },
    { name: "citizenshipBack", maxCount: 1 },
    { name: "professionalCertificate", maxCount: 1 },
  ]),
  asyncHandler(providerCtrl.updateProviderDetails)
);

// ==========================================
// GET PROVIDER PROFILE IMAGE
// PUBLIC API
// ==========================================

providerRouter.get(
  "/:providerId/image",
  asyncHandler(providerCtrl.getProviderProfileImage)
);

// ==========================================
// GET PROVIDER BY ID
// PUBLIC API
// ==========================================

providerRouter.get(
  "/:providerId",
  asyncHandler(providerCtrl.getProviderById)
);

export default providerRouter;
