// POST /api/orders  — create order
// GET  /api/orders  — list all orders

import { NextRequest }            from 'next/server'
import { container }              from '@/lib/container'
import { ok, created, handleError } from '@/lib/api/helpers'

export async function GET() {
  try {
    const { orderService } = container()
    const orders = await orderService.getAll()
    return ok(orders)
  } catch (e) {
    return handleError(e)
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { orderService } = container()
    const order = await orderService.create({
      client_id:    body.client_id,
      car_id:       body.car_id,
      employee_id:  body.employee_id  ?? null,
      description:  body.description  ?? null,
      scheduled_at: body.scheduled_at ?? null,
    })
    return created(order)
  } catch (e) {
    return handleError(e)
  }
}
