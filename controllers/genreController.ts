import { Request, Response } from "express";
import { prisma } from "../src/generated/prisma/prisma.js";

class GenreController {
  getGenres = async (_req: Request, res: Response) => {
    try {
      const genres = await prisma.genres.findMany();
      return res.status(200).json(genres);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: "Kunne ikke hente genrer" });
    }
  };

  getGenre = async (req: Request, res: Response) => {
    const id = Number(req.params.id);

    if (Number.isNaN(id)) {
      return res.status(400).json({ error: "Ugyldigt genre-id" });
    }

    try {
      const genre = await prisma.genres.findUnique({
        where: { id },
      });

      if (!genre) {
        return res.status(404).json({ error: "Genren blev ikke fundet" });
      }

      return res.status(200).json(genre);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: "Kunne ikke hente genren" });
    }
  };

  createGenre = async (req: Request, res: Response) => {
    const { title, slug } = req.body;

    if (typeof title !== "string" || typeof slug !== "string") {
      return res.status(400).json({ error: "Title og slug skal være tekst" });
    }

    try {
      const genre = await prisma.genres.create({
        data: {
          title,
          slug,
        },
      });

      return res.status(201).json(genre);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: "Kunne ikke oprette genren" });
    }
  };

  updateGenre = async (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const { title, slug } = req.body;

    if (Number.isNaN(id)) {
      return res.status(400).json({ error: "Ugyldigt genre-id" });
    }

    if (typeof title !== "string" || typeof slug !== "string") {
      return res.status(400).json({ error: "Title og slug skal være tekst" });
    }

    try {
      const genre = await prisma.genres.update({
        where: { id },
        data: {
          title,
          slug,
        },
      });

      return res.status(200).json(genre);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: "Kunne ikke opdatere genren" });
    }
  };

  deleteGenre = async (req: Request, res: Response) => {
    const id = Number(req.params.id);

    if (Number.isNaN(id)) {
      return res.status(400).json({ error: "Ugyldigt genre-id" });
    }

    try {
      await prisma.genres.delete({
        where: { id },
      });

      return res.status(200).json({
        message: `Genre nr. ${id} er slettet`,
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: "Kunne ikke slette genren" });
    }
  };

}

export const genreController = new GenreController();