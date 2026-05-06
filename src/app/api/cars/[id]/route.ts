import { NextRequest } from 'next/server'
import { container } from '@/lib/container'
import { ok, handleError } from '@/lib/api/helpers'

interface RouteContext {
  params: Promise<{ id: string }>
}

export async function PATCH(req: NextRequest, { params }: RouteContext) {
  try {
    const { id } = await params
    const body = await req.json()
    const { carService } = container()
    const car = await carService.update(id, {
      client_id:     body.client_id,
      vin:           body.vin,
      make:          body.make,
      model:         body.model,
      year:          body.year != null ? Number(body.year) : undefined,
      license_plate: body.license_plate,
      mileage_km:    body.mileage_km != null ? Number(body.mileage_km) : undefined,
      color:         body.color ?? null,
    })
    return ok(car)
  } catch (e) {
    return handleError(e)
  }
}

export async function DELETE(_req: NextRequest, { params }: RouteContext) {
  try {
    const { id } = await params
    const { carService } = container()
    await carService.delete(id)
    return ok({ id })
  } catch (e) {
    return handleError(e)
  }
}
