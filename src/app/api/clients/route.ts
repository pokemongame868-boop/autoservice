// POST /api/clients  — create client
// GET  /api/clients  — list all clients

import { NextRequest }      from 'next/server'
import { container }        from '@/lib/container'
import { ok, created, handleError } from '@/lib/api/helpers'

export async function GET() {
  try {
    const { clientService } = container()
    const clients = await clientService.getAll()
    return ok(clients)
  } catch (e) {
    return handleError(e)
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { clientService } = container()
    const client = await clientService.create({
      full_name: body.full_name,
      phone:     body.phone,
      email:     body.email    ?? null,
      address:   body.address  ?? null,
      notes:     body.notes    ?? null,
    })
    return created(client)
  } catch (e) {
    return handleError(e)
  }
}
