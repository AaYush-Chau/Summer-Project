
import {
  type Request,
  type Response,
  type NextFunction,
} from "express";

import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import UserModel from "../model/user-model";
import { Secrets } from "../config/app-env";

class ProfessionalController {
  // =========================================================
  // REGISTER PROVIDER
  // POST /professional/register
  // =========================================================

  register = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const {
        fullname,
        phone,
        password,
        confirmPassword,
      } = req.body;

      // Validate required fields
      if (!fullname || !phone || !password || !confirmPassword) {
        return next({
          code: 400,
          message: "All registration fields are required.",
        });
      }

      if (password !== confirmPassword) {
        return next({
          code: 400,
          message: "Password and Confirm Password do not match.",
        });
      }

      const normalizedPhone = phone.trim();
      const normalizedFullname = fullname.trim();

      // Check existing phone number
      const existingUser = await UserModel.findOne({
        phone: normalizedPhone,
      });

      if (existingUser) {
        return next({
          code: 409,
          message: "Phone number is already registered.",
        });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 12);

      // Create provider account in USERS collection
      const user = await UserModel.create({
        fullname: normalizedFullname,
        phone: normalizedPhone,
        password: hashedPassword,
        role: "provider",
        accountStatus: "pending",
      });

      // Generate JWT using USER ID
      const token = jwt.sign(
        {
          sub: user._id.toString(),
          phone: user.phone,
          role: user.role,
          type: "Bearer",
        },
        Secrets.jwtSecret as string,
        {
          expiresIn: "180m",
        }
      );

      return res.status(201).json({
        data: {
          accessToken: token,
          user: {
            id: user._id,
            fullname: user.fullname,
            phone: user.phone,
            role: user.role,
            accountStatus: user.accountStatus,
          },
        },
        message: "Provider registration successful. Please complete your professional profile and wait for admin approval.",
        meta: null,
      });
    } catch (exception) {
      next(exception);
    }
  };

  // =========================================================
  // LOGIN PROVIDER
  // POST /professional/login
  // =========================================================

  login = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const { phone, password } = req.body;

      if (!phone || !password) {
        return next({
          code: 400,
          message: "Phone number and password are required.",
        });
      }

      const normalizedPhone = phone.trim();

      // Find provider in USERS collection
      const user = await UserModel.findOne({
        phone: normalizedPhone,
        role: "provider",
      });

      if (!user) {
        return next({
          code: 401,
          message: "Invalid phone number or password.",
        });
      }

      // Verify password
      const passwordMatch = await bcrypt.compare(
        password,
        user.password
      );

      if (!passwordMatch) {
        return next({
          code: 401,
          message: "Invalid phone number or password.",
        });
      }

      // Generate JWT using USER ID
      const token = jwt.sign(
        {
          sub: user._id.toString(),
          phone: user.phone,
          role: user.role,
          type: "Bearer",
        },
        Secrets.jwtSecret as string,
        {
          expiresIn: "180m",
        }
      );

      return res.json({
        data: {
          accessToken: token,
          user: {
            id: user._id,
            fullname: user.fullname,
            phone: user.phone,
            role: user.role,
            accountStatus: user.accountStatus,
          },
        },
        message:
          user.accountStatus === "active"
            ? "Provider login successful."
            : "Login successful. Your provider application is awaiting review.",
        meta: null,
      });
    } catch (exception) {
      next(exception);
    }
  };
}

export default ProfessionalController;
