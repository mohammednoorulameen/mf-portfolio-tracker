import { Request, Response } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../../models/User";
import { AccessToken, RefreshToken } from "../../utils/generateTokens";

// User interface
// interface IUser extends Document {
//   _id: string;
//   username: string;
//   email: string;
//   passwordHash: string;
//   role: "user" | "admin";
//   refreshToken?: string;
// }


// refresh token
 const refreshToken = async (req: Request, res: Response): Promise<Response> => {
  try {
    const token = req.cookies.refreshToken;
    if (!token) return res.status(401).json({ message: "No refresh token provided" });

    const decoded: any = jwt.verify(token, process.env.JWT_REFRESH_SECRET as string);

    const user = await User.findById(decoded.userId);
    if (!user || user.refreshToken !== token) return res.status(403).json({ message: "Invalid refresh token" });

    const newAccessToken = AccessToken(user._id.toString());
    const newRefreshToken = RefreshToken(user._id.toString());

    user.refreshToken = newRefreshToken;
    await user.save();

    res.cookie("refreshToken", newRefreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({ access_token: newAccessToken });
  } catch (error) {
    console.error("Error in refreshToken:", error);
    return res.status(403).json({ message: "Could not refresh token", error });
  }
};

// signup
 const signUp = async (req: Request, res: Response): Promise<Response> => {
  try {
    const { username, email, password }: { username: string; email: string; password: string } = req.body;

    const existedUser = await User.findOne({ email });
    if (existedUser) return res.status(400).json({ message: "Email already registered" });

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await User.create({ username, email, passwordHash, role: "user" });

    const access_token = AccessToken(user._id.toString());
    const refresh_token = RefreshToken(user._id.toString());

    // Save refresh token in DB
    user.refreshToken = refresh_token;
    await user.save();

    // Optional: Send refresh token as HttpOnly cookie
    res.cookie("refreshToken", refresh_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.status(201).json({
      success: true,
      message: "User created successfully",
      access_token,
      refresh_token,
      user: { id: user._id.toString(), username: user.username, email: user.email },
    });
  } catch (error) {
    console.error("Error in signUp:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

// login
 const login = async (req: Request, res: Response): Promise<Response> => {
  try {
    const { email, password }: { email: string; password: string } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: "User not found" });

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) return res.status(401).json({ message: "Invalid credentials" });

    const access_token = AccessToken(user._id.toString());
    const refresh_token = RefreshToken(user._id.toString());

    // Update refresh token in DB
    user.refreshToken = refresh_token;
    await user.save();

    // send refresh token 
    res.cookie("refreshToken", refresh_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({
      success: true,
      message: "Login successful",
      access_token,
      refresh_token,
      user: { id: user._id.toString(), username: user.username, email: user.email },
    });
  } catch (error) {
    console.error("Error in login:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};



export { signUp, login, refreshToken };