// =============================================================================
// ClientRepository — repository layer
// Rules: NO business logic. NO domain checks. DB queries only.
// =============================================================================

import { SupabaseClient } from '@/lib/supabase/client'
import { Client } from '@/lib/types/domain'

export interface CreateClientInput {
  full_name: string
  phone:     string
  email?:    string | null
  address?:  string | null
  notes?:    string | null
}

export type UpdateClientInput = Partial<CreateClientInput>

export class ClientRepository {
  constructor(private readonly db: SupabaseClient) {}

  async findAll(): Promise<Client[]> {
    const { data, error } = await this.db
      .from('clients')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) throw error
    return data
  }

  async findById(id: string): Promise<Client | null> {
    const { data, error } = await this.db
      .from('clients')
      .select('*')
      .eq('id', id)
      .maybeSingle()

    if (error) throw error
    return data
  }

  async findByPhone(phone: string): Promise<Client | null> {
    const { data, error } = await this.db
      .from('clients')
      .select('*')
      .eq('phone', phone)
      .maybeSingle()

    if (error) throw error
    return data
  }

  async create(input: CreateClientInput): Promise<Client> {
    const { data, error } = await this.db
      .from('clients')
      .insert(input)
      .select()
      .single()

    if (error) throw error
    return data
  }

  async update(id: string, input: UpdateClientInput): Promise<Client> {
    const { data, error } = await this.db
      .from('clients')
      .update(input)
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return data
  }

  async delete(id: string): Promise<void> {
    const { error } = await this.db
      .from('clients')
      .delete()
      .eq('id', id)

    if (error) throw error
  }
}
