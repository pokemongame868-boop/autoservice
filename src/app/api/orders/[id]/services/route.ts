// POST /api/orders/[id]/services  — add service to order
// Next.js 15: params is a Promise

import { NextRequest }          from 'next/server'
import { container }            from '@/lib/container'
import { ok, created, handleError } from '@/lib/api/helpers'

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params
    const { orderService } = container()
    const items = await orderService.getOrderServices(id)
    return ok(items)
  } catch (e) {
    return handleError(e)
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id }   = await params
    const body     = await req.json()
    const { orderService } = container()
    const item = await orderService.addServiceToOrder(id, {
      service_id: body.service_id,
      quantity:   Number(body.quantity),
    })
    return created(item)
  } catch (e) {
    return handleError(e)
  }
}
