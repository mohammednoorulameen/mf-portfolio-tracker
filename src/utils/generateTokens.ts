import jwt, { SignOptions } from "jsonwebtoken";

// create access token for user
const AccessToken = (userId: string): string => {
  if (!process.env.JWT_ACCESS_SECRET) {
    throw new Error(" Access token is not defained in env");
  }

  const options: SignOptions = { expiresIn: "3m" };
  return jwt.sign({ userId }, process.env.JWT_ACCESS_SECRET, options);
};

// create refresh token for user
const RefreshToken = (userId: string): string => {
  if (!process.env.JWT_REFRESH_SECRET) {
    throw new Error(" Refresh token is not defained in env");
  }
  const options: SignOptions = { expiresIn: "7d" };
  return jwt.sign({ userId }, process.env.JWT_REFRESH_SECRET, options);
};

export { AccessToken, RefreshToken };
