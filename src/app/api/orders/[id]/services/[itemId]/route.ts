import { NextRequest } from 'next/server'
import { container } from '@/lib/container'
import { ok, handleError } from '@/lib/api/helpers'

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string; itemId: string }> },
) {
  try {
    const { id, itemId } = await params
    const { orderService } = container()
    await orderService.deleteServiceFromOrder(id, itemId)
    return ok({ id: itemId })
  } catch (e) {
    return handleError(e)
  }
}
