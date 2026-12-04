import { Router } from "express";
import { userController } from "../controllers/userController.ts";
import { authController } from "../controllers/authController.js";
import { Role } from "../src/generated/prisma/client.js";

const router = Router();

router.get("/", userController.getUsers);
router.get("/:id", userController.getUser);
router.post("/", authController.authorize, authController.requireRole(Role.ADMIN), userController.createUser);
router.put("/:id", authController.authorize, authController.requireRole(Role.ADMIN), userController.updateUser);
router.delete("/:id", authController.authorize, authController.requireRole(Role.ADMIN), userController.deleteUser);

export const userRouter = router;
