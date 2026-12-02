import { Request, Response } from "express";
import bcrypt from "bcrypt";
import { prisma } from "../src/generated/prisma/prisma.js";

const userSelect = {
  id: true,
  firstname: true,
  lastname: true,
  email: true,
  role: true,
  isActive: true,
  createdAt: true,
} as const;

class UserController {
  getUsers = async (_req: Request, res: Response) => {
    try {
      const users = await prisma.users.findMany({
        select: userSelect,
      });

      return res.status(200).json(users);} 
      catch (error){
      console.error(error);
      return res.status(500).json({ error: "Kunne ikke hente brugere" });
    }
  };


  getUser = async (req: Request, res: Response) => {
    const id = Number(req.params.id);

    if (Number.isNaN(id)) {
      return res.status(400).json({ error: "Ugyldigt bruger-id" });
    }

    try {
      const user = await prisma.users.findUnique({
        where: { id },
        select: userSelect,
      });

      if (!user) {
        return res.status(404).json({ error: "Brugeren blev ikke fundet" });
      }

      return res.status(200).json(user);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: "Kunne ikke hente brugeren" });
    }
  };



  createUser = async (req: Request, res: Response) => {
    const { firstname, lastname, email, password } = req.body ?? {};

        if (typeof firstname !== "string") {
    return res.status(400).json({ error: "Fornavn skal være tekst" });
    }

        if (typeof lastname !== "string") {
    return res.status(400).json({ error: "Efternavn skal være tekst" });
    }

    if (typeof email !== "string") {
    return res.status(400).json({ error: "Email skal være tekst" });
    }

    if (typeof password !== "string") {
    return res.status(400).json({ error: "Password skal være tekst" });
    }

    try {
      const hashedPassword = await bcrypt.hash(password, 10);

      const user = await prisma.users.create({
        data: {
          firstname,
          lastname,
          email,
          password: hashedPassword,
        },
        select: userSelect,
      });

      return res.status(201).json(user);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: "Kunne ikke oprette bruger" });
    }
  };


  updateUser = async (req: Request, res: Response) => {
    const { firstname, lastname, email, password } = req.body ?? {};

    try {
      if (typeof password === "string" && password.length > 0) {
        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await prisma.users.update({
          where: { id: Number(req.params.id) },
          data: {
            firstname,
            lastname,
            email,
            password: hashedPassword,
          },
          select: userSelect,
        });

        return res.status(200).json(user);
      }

      const user = await prisma.users.update({
        where: { id: Number(req.params.id) },
        data: {
          firstname,
          lastname,
          email,
        },
        select: userSelect,
      });

      return res.status(200).json(user);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: "Kunne ikke opdatere bruger" });
    }
  };

  deleteUser = async (req: Request, res: Response) => {
    const id = Number(req.params.id);

    try {
      await prisma.users.delete({
        where: { id },
      });

      return res.status(200).json({
        message: `Bruger nr. ${id} er slettet`,
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: "Kunne ikke slette bruger" });
    }
  };
}
export const userController = new UserController();