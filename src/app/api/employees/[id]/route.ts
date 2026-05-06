import { NextRequest } from 'next/server'
import { container } from '@/lib/container'
import { ok, handleError } from '@/lib/api/helpers'

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params
    const body = await req.json()
    const { employeeService } = container()
    const employee = await employeeService.update(id, {
      full_name: body.full_name,
      phone: body.phone,
      role: body.role,
      hire_date: body.hire_date,
      is_active: body.is_active,
    })
    return ok(employee)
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
    const { employeeService } = container()
    await employeeService.delete(id)
    return ok({ id })
  } catch (e) {
    return handleError(e)
  }
}
