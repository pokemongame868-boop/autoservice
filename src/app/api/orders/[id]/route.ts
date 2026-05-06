// GET /api/orders/[id]  — get single order
// Next.js 15: params is a Promise

import { NextRequest }     from 'next/server'
import { container }       from '@/lib/container'
import { ok, handleError } from '@/lib/api/helpers'

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params
    const { orderService } = container()
    const order = await orderService.getById(id)
    return ok(order)
  } catch (e) {
    return handleError(e)
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params
    const body = await req.json()
    const { orderService } = container()
    const order = await orderService.update(id, {
      client_id:    body.client_id,
      car_id:       body.car_id,
      employee_id:  body.employee_id  ?? null,
      description:  body.description  ?? null,
      scheduled_at: body.scheduled_at ?? null,
    })
    return ok(order)
  } catch (e) {
    return handleError(e)
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params
    const { orderService } = container()
    await orderService.delete(id)
    return ok({ id })
  } catch (e) {
    return handleError(e)
  }
}
