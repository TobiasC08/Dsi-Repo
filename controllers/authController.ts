import { Request, Response } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { prisma } from "../src/generated/prisma/prisma.js";

class AuthController {
  generateToken = (user: { id: number }, type: "access" | "refresh") => {
    const secret =
      type === "access"
        ? process.env.JWT_ACCESS_SECRET
        : process.env.JWT_REFRESH_SECRET;

    if (!secret) {
      throw new Error("JWT secret is missing");
    }

    const expiresIn = type === "access" ? 900 : 604800;

    return jwt.sign(
      { data: { id: user.id } },
      secret,
      { expiresIn, algorithm: "HS256" }
    );
  };

  authenticate = async (req: Request, res: Response) => {
    try {
      const { email, password } = req.body ?? {};

      if (typeof email !== "string" || typeof password !== "string") {
        return res.status(400).json({ message: "Email and password are required" });
      }

      const user = await prisma.users.findUnique({
        where: { email },
      });

      if (!user) {
        return res.status(401).json({ message: "Invalid email or password" });
      }

      const isValid = await bcrypt.compare(password, user.password);

      if (!isValid) {
        return res.status(401).json({ message: "Invalid email or password" });
      }

      if (!user.isActive) {
        return res.status(403).json({ message: "User is not active" });
      }

      const accessToken = this.generateToken(user, "access");
      const refreshToken = this.generateToken(user, "refresh");
      const hashedRefreshToken = await bcrypt.hash(refreshToken, 10);

      await prisma.users.update({
        where: { id: user.id },
        data: { refreshToken: hashedRefreshToken },
      });

      return res.json({ accessToken, refreshToken });
    } catch (error) {
      console.error("Authentication error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  };

}

export const authController = new AuthController();