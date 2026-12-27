
import {
  type Request,
  type Response,
  type NextFunction,
  type RequestHandler,
} from "express";

type AsyncMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
) => Promise<unknown>;

const asyncHandler = (
  handler: AsyncMiddleware
): RequestHandler => {
  return (req, res, next): void => {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
};

export default asyncHandler;
