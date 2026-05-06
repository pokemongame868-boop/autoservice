import { NextRequest } from 'next/server'
import { container } from '@/lib/container'
import { ok, created, handleError } from '@/lib/api/helpers'

export async function GET() {
  try {
    const { employeeService } = container()
    const employees = await employeeService.getAll()
    return ok(employees)
  } catch (e) {
    return handleError(e)
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { employeeService } = container()
    const employee = await employeeService.create({
      full_name: body.full_name,
      phone: body.phone,
      role: body.role,
      hire_date: body.hire_date,
      is_active: body.is_active ?? true,
    })
    return created(employee)
  } catch (e) {
    return handleError(e)
  }
}
