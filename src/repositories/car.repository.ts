// =============================================================================
// CarRepository — repository layer
// =============================================================================

import { SupabaseClient } from '@/lib/supabase/client'
import { Car } from '@/lib/types/domain'

export interface CreateCarInput {
  client_id:     string
  vin:           string
  make:          string
  model:         string
  year:          number
  license_plate: string
  mileage_km?:   number
  color?:        string | null
}

export type UpdateCarInput = Partial<CreateCarInput>

export class CarRepository {
  constructor(private readonly db: SupabaseClient) {}

  async findAll(): Promise<Car[]> {
    const { data, error } = await this.db
      .from('cars')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) throw error
    return data
  }

  async findById(id: string): Promise<Car | null> {
    const { data, error } = await this.db
      .from('cars')
      .select('*')
      .eq('id', id)
      .maybeSingle()

    if (error) throw error
    return data
  }

  async findByClientId(clientId: string): Promise<Car[]> {
    const { data, error } = await this.db
      .from('cars')
      .select('*')
      .eq('client_id', clientId)
      .order('created_at', { ascending: false })

    if (error) throw error
    return data
  }

  async create(input: CreateCarInput): Promise<Car> {
    const { data, error } = await this.db
      .from('cars')
      .insert(input)
      .select()
      .single()

    if (error) throw error
    return data
  }

  async update(id: string, input: UpdateCarInput): Promise<Car> {
    const { data, error } = await this.db
      .from('cars')
      .update(input)
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return data
  }

  async delete(id: string): Promise<void> {
    const { error } = await this.db
      .from('cars')
      .delete()
      .eq('id', id)

    if (error) throw error
  }
}
