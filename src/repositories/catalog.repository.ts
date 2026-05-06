// =============================================================================
// ServiceRepository + PartRepository — repository layer
// =============================================================================

import { SupabaseClient } from '@/lib/supabase/client'
import { Service, Part } from '@/lib/types/domain'

export class ServiceRepository {
  constructor(private readonly db: SupabaseClient) {}

  async findById(id: string): Promise<Service | null> {
    const { data, error } = await this.db
      .from('services')
      .select('*')
      .eq('id', id)
      .maybeSingle()

    if (error) throw error
    return data
  }
}

export class PartRepository {
  constructor(private readonly db: SupabaseClient) {}

  async findById(id: string): Promise<Part | null> {
    const { data, error } = await this.db
      .from('parts')
      .select('*')
      .eq('id', id)
      .maybeSingle()

    if (error) throw error
    return data
  }
}
