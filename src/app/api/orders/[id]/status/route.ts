// PATCH /api/orders/[id]/status  — state machine transition
// Next.js 15: params is a Promise

import { NextRequest }        from 'next/server'
import { container }          from '@/lib/container'
import { ok, handleError }    from '@/lib/api/helpers'
import { DomainError, OrderStatus } from '@/lib/types/domain'

const VALID_STATUSES: OrderStatus[] = ['created', 'in_progress', 'completed', 'cancelled']

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id }   = await params
    const body     = await req.json()
    const status: OrderStatus = body.status

    if (!VALID_STATUSES.includes(status)) {
      throw new DomainError(
        'VALIDATION_ERROR',
        `Invalid status '${status}'. Must be one of: ${VALID_STATUSES.join(', ')}`,
      )
    }

    const { orderService } = container()
    const order = await orderService.transitionStatus(id, status)
    return ok(order)
  } catch (e) {
    return handleError(e)
  }
}
