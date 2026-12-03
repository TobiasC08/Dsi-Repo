import { Router } from "express";
import { authController } from "../controllers/authController.js";
import { Role } from "../src/generated/prisma/client.js";

const router = Router();

// Logger ind med email og password og returnerer tokens.
router.post("/login", authController.authenticate);

// Test-route: kræver en gyldig access token.
router.get("/authorize", authController.authorize, (_req, res) => {
  res.json({ message: "Access granted" });
});

// Test-route: kræver en gyldig access token fra en ADMIN-bruger.
router.get(
  "/admin",
  authController.authorize,
  authController.requireRole(Role.ADMIN),
  (_req, res) => {
    res.json({ message: "Access granted" });
  }
);

// Kontrollerer en refresh token og returnerer en ny access token.
router.post("/refresh", authController.refreshAccessToken);

// Logger brugeren ud.
router.post("/logout", authController.authorize, authController.logout);

export const authRouter = router;