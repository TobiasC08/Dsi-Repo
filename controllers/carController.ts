import { Request, Response } from 'express'
import { prisma } from '../src/generated/prisma/prisma.js'


class CarController {

    // GET RECORDS FUNCTION
    getRecords = async (req: Request, res: Response) => {
        console.log('CarController')

        try {
            const data = await prisma.car.findMany({
            select: {
            brand: true,
            model: true,
            id: true,
            price: true
            },
            orderBy: { price: 'desc' }
            })

    return res.json(data)
    } catch (error) {
        console.error(error)
        return res.status(500).json({ error: 'Kunne ikke hente biler' })
    }}

    // CREATE RECORD FUNCTION
    createRecord = async (req: Request, res: Response) => {
         const { category, brand, model, year, price, fueltype } = req.body;
         try {
             const data = await prisma.car.create({
                 data: {
                     category,
                     brand,
                     model,
                     year: Number(year),
                     price,
                     fueltype
                 }
             })
            return res.json(data)}  
            catch (error)
            {console.error(error)
            return res.status(500).json({ error: 'Kunne ikke oprette bil' })
        }
    }

    // GET SINGLE CAR FUNCTION
    getRecord = async (req: Request, res: Response) => {
    const data = await prisma.car.findUnique({
      where: {
        id: Number(req.params.id)
      }
    });
    return res.status(200).json(data);
  };


    // UPDATE RECORD FUNCTION
    async updateRecord(req: Request, res: Response) {
    const id = Number(req.params.id)
    const body = req.body

    try {
      const data = await prisma.car.update({
        where: { id },
        data: {
          categoryId: Number(body.categoryId),
          brandId: Number(body.brandId),
          fueltypeId: Number(body.fueltypeId),
          model: body.model,
          year: Number(body.year),
          price: Number(body.price)
        }
      })

      return res.status(200).json(data)
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: 'Kunne ikke opdatere bil' })
    }

  }

//   DELETE RECORD FUNCTION
  async deleteRecord(req: Request, res: Response) {
    const id = Number(req.params.id)

    try {
      await prisma.car.delete({
        where: { id }
      });

      return res.status(200).json({
        message: `Bil nr. ${id} er slettet`
      });
    } 
    
    catch (error) {
      console.error(error)
      return res.status(500).json({ error: 'Kunne ikke slette bilen' })
    }
  }
}



export const carController = new CarController