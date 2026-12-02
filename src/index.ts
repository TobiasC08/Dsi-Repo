// Henter Express og typer til requests og responses
 import express, { Request, Response } from "express";
// Henter dotenv, som indlæser variabler fra .env
import dotenv from 'dotenv'
// Henter routeren til biler
import { userRouter } from "../routes/userRoutes.js";
import { prisma } from "./generated/prisma/prisma.js";

// Indlæser variablerne fra .env
dotenv.config()
// Bruger porten fra .env eller 3000, hvis SERVERPORT mangler
const port = process.env.SERVERPORT ?? 3000

// Opretter Express-appen
const app = express()

app.use(express.urlencoded({ extended: true }));

// Viser en velkomstbesked på forsiden
app.get("/", (req: Request, res: Response) => {
    res.send('Velkomment til Wallywood')
})

app.use("/users", userRouter);
 
app.get("/posters", async (_req, res) => {
  const posters = await prisma.posters.findMany();
  res.json(posters);
});

app.get("/genres", async (_req, res) => {
  const genres = await prisma.genres.findMany();
  res.json(genres);
});

app.get("/auth", async (_req, res) => {
  const genres = await prisma.genres.findMany();
  res.json(genres);
});

// app.get("/cars", async (req, res) => {
//   const cars = await prisma.car.findMany();
//     res.json(cars);
// });

// Sender requests til /cars videre til bilernes router
// app.use('/cars', carRouter)

// Viser en besked, hvis ingen route matcher adressen
app.use((req: Request, res: Response) => {
    res.send('404: Siden blev ikke fundet')
})

// Starter serveren på den valgte port
app.listen(port, () => {
    console.log(`Server kører på adresse http://localhost:${port}`);
    
})

