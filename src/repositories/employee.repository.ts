import { SupabaseClient } from '@/lib/supabase/client'
import { Employee, EmployeeRole } from '@/lib/types/domain'

export interface CreateEmployeeInput {
  full_name: string
  phone: string
  role: EmployeeRole
  hire_date?: string
  is_active?: boolean
  auth_user_id?: string | null
}

export type UpdateEmployeeInput = Partial<CreateEmployeeInput>

export class EmployeeRepository {
  constructor(private readonly db: SupabaseClient) {}

  async findAll(): Promise<Employee[]> {
    const { data, error } = await this.db
      .from('employees')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) throw error
    return data
  }

  async findById(id: string): Promise<Employee | null> {
    const { data, error } = await this.db
      .from('employees')
      .select('*')
      .eq('id', id)
      .maybeSingle()

    if (error) throw error
    return data
  }

  async create(input: CreateEmployeeInput): Promise<Employee> {
    const { data, error } = await this.db
      .from('employees')
      .insert({
        ...input,
        hire_date: input.hire_date ?? new Date().toISOString().slice(0, 10),
        is_active: input.is_active ?? true,
        auth_user_id: input.auth_user_id ?? null,
      })
      .select()
      .single()

    if (error) throw error
    return data
  }

  async update(id: string, input: UpdateEmployeeInput): Promise<Employee> {
    const { data, error } = await this.db
      .from('employees')
      .update(input)
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return data
  }

  async delete(id: string): Promise<void> {
    const { error } = await this.db
      .from('employees')
      .delete()
      .eq('id', id)

    if (error) throw error
  }
}
