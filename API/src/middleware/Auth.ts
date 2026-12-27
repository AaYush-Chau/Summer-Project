
import {
  type Response,
  type NextFunction,
  type RequestHandler,
} from "express";

import Jwt from "jsonwebtoken";

import { Secrets } from "../config/app-env";
import UserModel from "../model/user-model";
import { type AuthRequest } from "../types/Request";

const AuthCheck = (
  role: null | Array<string> = null
): RequestHandler => {
  return (req, res: Response, next: NextFunction): void => {
    const authReq = req as AuthRequest;

    const authenticate = async () => {
      try {
        // CHECK AUTHORIZATION HEADER
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
          return next({
            code: 401,
            message: "Login required or invalid authorization format",
          });
        }

        // EXTRACT TOKEN
        const token = authHeader.split(" ")[1];

        if (!token || token === "undefined" || token === "null") {
          return next({
            code: 401,
            message: "Token is missing or invalid",
          });
        }

        // VERIFY JWT
        const data = Jwt.verify(
          token,
          Secrets.jwtSecret as string
        ) as Jwt.JwtPayload;

        if (!data.sub) {
          return next({
            code: 401,
            message: "Invalid token payload",
          });
        }

        // FIND USER
        const userDetail = await UserModel.findById(data.sub);

        if (!userDetail) {
          return next({
            code: 404,
            message: "User not found",
          });
        }

        // STORE LOGGED-IN USER DETAILS
        authReq.loggedInUser = {
          id: userDetail._id.toString(),
          fullname: userDetail.fullname,
          phone: userDetail.phone,
          role: userDetail.role,
        };

        // CHECK USER ROLE
        if (role && !role.includes(userDetail.role)) {
          return next({
            code: 403,
            message: "Access Denied",
          });
        }

        return next();
      } catch (exception) {
        // TOKEN EXPIRED
        if (exception instanceof Jwt.TokenExpiredError) {
          return next({
            code: 401,
            message: "Token expired",
          });
        }

        // INVALID JWT
        if (exception instanceof Jwt.JsonWebTokenError) {
          return next({
            code: 401,
            message: "JWT Error: " + exception.message,
          });
        }

        console.error("Unexpected Auth Middleware Error:", exception);
        return next(exception);
      }
    };

    void authenticate();
  };
};

export default AuthCheck;
