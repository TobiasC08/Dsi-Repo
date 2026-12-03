import { Request, Response, NextFunction } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { prisma } from "../src/generated/prisma/prisma.js";
import type { Role } from "../src/generated/prisma/enums.js";


declare global {
  namespace Express {
    interface Request {
      user?: { id: number };
    }
  }
}

interface JwtPayload {
  exp: number;
  data: {
    id: number;
  };
}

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


  authorize = (req: Request, res: Response, next: NextFunction) => {
    const authorization = req.headers.authorization;

    if (!authorization?.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Access token required" });
    }

    const token = authorization.slice(7);
    const secret = process.env.JWT_ACCESS_SECRET;

    if (!secret) {
      return res.status(500).json({ message: "JWT secret is missing" });
    }

    try {
      const decoded = jwt.verify(token, secret, {
        algorithms: ["HS256"],
      });

      if (
        typeof decoded === "string" ||
        typeof decoded.data !== "object" ||
        decoded.data === null ||
        !Number.isInteger(decoded.data.id)
      ) {
        return res.status(401).json({ message: "Invalid token" });
      }

      req.user = { id: decoded.data.id };
      next();
    } catch (error) {
      return res.status(401).json({ message: "Invalid or expired token" });
    }
  }; 
 
  
  requireRole = (...roles: Role[]) => {
    return async (req: Request, res: Response, next: NextFunction) => {
      try {
        const id = req.user?.id;

        if (!id) {
          return res.status(401).json({ message: "Unauthorized" });
        }

        const user = await prisma.users.findUnique({
          where: { id },
          select: { role: true, isActive: true },
        });

        if (!user || !user.isActive) {
          return res.status(403).json({ message: "Access denied" });
        }

        if (!roles.includes(user.role)) {
          return res.status(403).json({ message: "Insufficient permissions" });
        }

        next();
      } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Internal server error" });
      }
    };
  };

  refreshAccessToken = async (req: Request, res: Response) => {
    try {
      const { refreshToken } = req.body ?? {};

      if (typeof refreshToken !== "string" || !refreshToken) {
        return res.status(401).json({ message: "Refresh token required" });
      }

      const secret = process.env.JWT_REFRESH_SECRET;

      if (!secret) {
        return res.status(500).json({ message: "JWT secret is missing" });
      }

      const decoded = jwt.verify(refreshToken, secret, {
        algorithms: ["HS256"],
      });

      if (
        typeof decoded === "string" ||
        typeof decoded.data !== "object" ||
        decoded.data === null ||
        !Number.isInteger(decoded.data.id)
      ) {
        return res.status(401).json({ message: "Invalid refresh token" });
      }

      const user = await prisma.users.findUnique({
        where: { id: decoded.data.id },
      });

      if (!user || !user.isActive || !user.refreshToken) {
        return res.status(401).json({ message: "Invalid refresh token" });
      }

      const isValid = await bcrypt.compare(refreshToken, user.refreshToken);

      if (!isValid) {
        return res.status(401).json({ message: "Invalid refresh token" });
      }

      const accessToken = this.generateToken(user, "access");

      return res.json({ accessToken });
    } catch (error) {
      return res.status(401).json({ message: "Invalid or expired refresh token" });
    }
  };


  logout = async (req: Request, res: Response) => {
    try {
      const id = req.user?.id;

      if (!id) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      await prisma.users.updateMany({
        where: { id },
        data: { refreshToken: null },
      });

      return res.json({ message: "Logged out successfully" });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: "Internal server error" });
    }
  };

}

export const authController = new AuthController();