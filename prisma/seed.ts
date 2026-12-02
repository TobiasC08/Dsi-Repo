// Indlæser indstillinger fra .env, bcrypt, fil-læsning og Prisma Client.
import "dotenv/config";
import bcrypt from "bcrypt";
import { readFileSync } from "node:fs";
import { prisma } from "../src/generated/prisma/prisma.js";

// Beskriver felterne i genre- og plakatdataene, så TypeScript kan kontrollere dem.
type Genre = {
  id: number;
  title: string;
  slug: string;
  createdAt: string;
  updatedAt: string;
};

type Poster = {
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

const seed = async () => {
  // readFileSync læser filen som tekst, og JSON.parse laver teksten om til data.
  const users = JSON.parse(readFileSync("./prisma/data/user.json", "utf-8"));
  const genres: Genre[] = JSON.parse(
    readFileSync("./prisma/data/genre.json", "utf-8")
  );
  const posters: Poster[] = JSON.parse(
    readFileSync("./prisma/data/poster.json", "utf-8")
  );
  const genrePosterRelations = JSON.parse(
    readFileSync("./prisma/data/genrePosterRel.json", "utf-8")
  );
  const cartLines = JSON.parse(
    readFileSync("./prisma/data/cartLines.json", "utf-8")
  );
  const userRatings = JSON.parse(
    readFileSync("./prisma/data/userRatings.json", "utf-8")
  );

  // Sletter først relationerne og derefter dataene, de peger på.
  await prisma.genrePosterRel.deleteMany();
  await prisma.cartLines.deleteMany();
  await prisma.userRating.deleteMany();
  await prisma.posters.deleteMany();
  await prisma.genres.deleteMany();
  await prisma.users.deleteMany();

  // Går gennem brugerne én ad gangen, så passwordet kan hashes før oprettelsen.
  for (const user of users) {
    await prisma.users.create({
      data: {
        // Kopierer brugerens øvrige felter og erstatter passwordet med dets hash.
        ...user,
        password: await bcrypt.hash(user.password, 10),
      },
    });
  }

  // Opretter genrerne samlet. JSON-datoer er tekst, så de laves om til Date.
  await prisma.genres.createMany({
    data: genres.map((genre) => ({
      ...genre,
      createdAt: new Date(genre.createdAt),
      updatedAt: new Date(genre.updatedAt),
    })),
  });

  // Opretter plakaterne samlet og konverterer deres datoer på samme måde.
  await prisma.posters.createMany({
    data: posters.map((poster) => ({
      ...poster,
      createdAt: new Date(poster.createdAt),
      updatedAt: new Date(poster.updatedAt),
    })),
  });

  // Opretter relationerne, efter at brugere, plakater og genrer findes.
  await prisma.genrePosterRel.createMany({ data: genrePosterRelations });
  await prisma.cartLines.createMany({ data: cartLines });
  await prisma.userRating.createMany({ data: userRatings });

  console.log("Seeding completed");
};

// Lukker Prisma-forbindelsen både efter succes og efter en fejl.
seed()
  .then(() => prisma.$disconnect())
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
