import { Request, Response } from "express";
import { prisma } from "../src/generated/prisma/prisma.js";

class PosterController {
  getPosters = async (_req: Request, res: Response) => {
    try {
      const posters = await prisma.posters.findMany();
      return res.status(200).json(posters);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: "Kunne ikke hente plakater" });
    }
  };
  
  getPoster = async (req: Request, res: Response) => {
    const id = Number(req.params.id);

    if (Number.isNaN(id)) {
      return res.status(400).json({ error: "Ugyldigt plakat-id" });
    }

    try {
      const poster = await prisma.posters.findUnique({
        where: { id },
      });

      if (!poster) {
        return res.status(404).json({ error: "Plakaten blev ikke fundet" });
      }

      return res.status(200).json(poster);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: "Kunne ikke hente plakaten" });
    }
  };

}
export const posterController = new PosterController();