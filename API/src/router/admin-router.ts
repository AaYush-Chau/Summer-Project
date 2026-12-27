import { Router } from "express";

import AuthCheck from "../middleware/Auth";
import AdminController from "../controller/AdminController";
import AdminProviderController from "../controller/AdminProviderController";

const adminRouter = Router();

const adminCtrl = new AdminController();
const adminProviderCtrl = new AdminProviderController();

// Dashboard
adminRouter.get(
  "/dashboard",
  AuthCheck(["admin"]),
  adminCtrl.dashboard
);

// Users
adminRouter.get(
  "/users",
  AuthCheck(["admin"]),
  adminCtrl.getUsers
);

// Providers
adminRouter.get(
  "/providers",
  AuthCheck(["admin"]),
  adminProviderCtrl.listProviders
);

// Provider verification documents
adminRouter.get(
  "/providers/:id/documents/:key",
  AuthCheck(["admin"]),
  adminProviderCtrl.getDocument
);

// Approve or reject provider
adminRouter.patch(
  "/providers/:id/verification",
  AuthCheck(["admin"]),
  adminProviderCtrl.reviewProvider
);

// Bookings
adminRouter.get(
  "/bookings",
  AuthCheck(["admin"]),
  adminCtrl.getBookings
);

// Reviews
adminRouter.get(
  "/reviews",
  AuthCheck(["admin"]),
  adminCtrl.getReviews
);

// Delete User
adminRouter.delete(
  "/users/:id",
  AuthCheck(["admin"]),
  adminCtrl.deleteUser
);

// Delete Review
adminRouter.delete(
  "/reviews/:id",
  AuthCheck(["admin"]),
  adminCtrl.deleteReview
);

export default adminRouter;