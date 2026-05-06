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
    const { clientService } = container()
    const client = await clientService.update(id, {
      full_name: body.full_name,
      phone:     body.phone,
      email:     body.email    ?? null,
      address:   body.address  ?? null,
      notes:     body.notes    ?? null,
    })
    return ok(client)
  } catch (e) {
    return handleError(e)
  }
}

export async function DELETE(_req: NextRequest, { params }: RouteContext) {
  try {
    const { id } = await params
    const { clientService } = container()
    await clientService.delete(id)
    return ok({ id })
  } catch (e) {
    return handleError(e)
  }
}
