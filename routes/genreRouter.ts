import { Router } from "express";
import { genreController } from "../controllers/genreController.js";

const router = Router();

router.get("/", genreController.getGenres);
router.get("/:id", genreController.getGenre);
router.post("/", genreController.createGenre);
router.put("/:id", genreController.updateGenre);
router.delete("/:id", genreController.deleteGenre);

export const genreRouter = router;