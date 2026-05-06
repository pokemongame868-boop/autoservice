// POST /api/cars  — create car
// GET  /api/cars  — list all cars

import { NextRequest }            from 'next/server'
import { container }              from '@/lib/container'
import { ok, created, handleError } from '@/lib/api/helpers'

export async function GET() {
  try {
    const { carService } = container()
    const cars = await carService.getAll()
    return ok(cars)
  } catch (e) {
    return handleError(e)
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { carService } = container()
    const car = await carService.create({
      client_id:     body.client_id,
      vin:           body.vin,
      make:          body.make,
      model:         body.model,
      year:          Number(body.year),
      license_plate: body.license_plate,
      mileage_km:    body.mileage_km != null ? Number(body.mileage_km) : 0,
      color:         body.color ?? null,
    })
    return created(car)
  } catch (e) {
    return handleError(e)
  }
}
