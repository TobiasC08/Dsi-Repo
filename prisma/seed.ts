import "dotenv/config";
import bcrypt from "bcrypt";
import { readFileSync } from "node:fs";
import { prisma } from "../src/generated/prisma/prisma.js";

type UserRow = {
  id: number;
  firstname: string;
  lastname: string;
  email: string;
  password: string;
  role: "USER" | "ADMIN";
  isActive: boolean;
};

type GenreRow = {
  id: number;
  title: string;
  slug: string;
  createdAt: string;
  updatedAt: string;
};

type PosterRow = {
  id: number;
  name: string;
  slug: string;
  description: string;
  image: string;
  width: number;
  height: number;
  price: number;
  stock: number;
  createdAt: string;
  updatedAt: string;
};

type GenrePosterRow = {
  genreId: number;
  posterId: number;
};

type CartLineRow = {
  userId: number;
  posterId: number;
  quantity: number;
};

type UserRatingRow = {
  userId: number;
  posterId: number;
  numStars: number;
};

const readJson = <T>(fileName: string): T[] =>
  JSON.parse(
    readFileSync(new URL(`./data/${fileName}`, import.meta.url), "utf-8")
  ) as T[];

const main = async () => {
  const users = readJson<UserRow>("user.json");
  const genres = readJson<GenreRow>("genre.json");
  const posters = readJson<PosterRow>("poster.json");
  const genrePosterRelations =
    readJson<GenrePosterRow>("genrePosterRel.json");
  const cartLines = readJson<CartLineRow>("cartLines.json");
  const userRatings = readJson<UserRatingRow>("userRatings.json");

  await prisma.genrePosterRel.deleteMany();
  await prisma.cartLines.deleteMany();
  await prisma.userRating.deleteMany();
  await prisma.posters.deleteMany();
  await prisma.genres.deleteMany();
  await prisma.users.deleteMany();

  await prisma.users.createMany({
    data: await Promise.all(
      users.map(async (user) => ({
        ...user,
        password: await bcrypt.hash(user.password, 10),
      }))
    ),
  });

  await prisma.genres.createMany({
    data: genres.map((genre) => ({
      ...genre,
      createdAt: new Date(genre.createdAt),
      updatedAt: new Date(genre.updatedAt),
    })),
  });

  await prisma.posters.createMany({
    data: posters.map((poster) => ({
      ...poster,
      createdAt: new Date(poster.createdAt),
      updatedAt: new Date(poster.updatedAt),
    })),
  });

  await prisma.genrePosterRel.createMany({ data: genrePosterRelations });
  await prisma.cartLines.createMany({ data: cartLines });
  await prisma.userRating.createMany({ data: userRatings });

  console.log("Wallywood seed completed");
};

main()
  .catch((error: unknown) => {
    console.error("Wallywood seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });