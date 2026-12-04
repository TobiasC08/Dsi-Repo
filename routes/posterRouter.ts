import { Router } from "express";
import { posterController } from "../controllers/posterController.js";

const router = Router();

router.get("/", posterController.getPosters);
router.get("/:id", posterController.getPoster);

export const posterRouter = router;