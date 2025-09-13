import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export interface AuthRequest extends Request {
  user?: any;
}

export const authMiddleware = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  const token = req.headers["authorization"]?.split(" ")[1];
  if (!token) return res.status(401).json({ message: "No token provided" });
  try {
    // const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET as string);
    // req.user = decoded;
    //  const token = header.split(" ")[1];
    const secret = process.env.JWT_SECRET as string;
    if (!secret)
      return res
        .status(500)
        .json({ success: false, message: "jwt key not set" });
    const decoded = jwt.verify(token, secret) as {
      id: string;
      role: string;
      iat: number;
      exp: number;
    };
    req.user = { id: decoded.id, role: decoded.role };
    next();
  } catch (error) {
    res.status(401).json({ message: "Invalid token" });
  }
};
