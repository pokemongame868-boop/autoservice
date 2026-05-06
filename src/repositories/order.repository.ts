// =============================================================================
// OrderRepository — repository layer
// Rules: NO business logic. DB queries + RPC calls only.
// =============================================================================

import { SupabaseClient } from '@/lib/supabase/client'
import { Order, OrderService, OrderPart, OrderStatus } from '@/lib/types/domain'

export interface CreateOrderInput {
  client_id:    string
  car_id:       string
  employee_id?: string | null
  description?: string | null
  scheduled_at?: string | null
}

export type UpdateOrderInput = Partial<CreateOrderInput>

export interface AddServiceInput {
  order_id:   string
  service_id: string
  quantity:   number
  unit_price: number   // snapshot — caller must pass the current price
}

export interface AddPartInput {
  order_id:   string
  part_id:    string
  quantity:   number
  unit_price: number   // snapshot
}

export class OrderRepository {
  constructor(private readonly db: SupabaseClient) {}

  // ---------------------------------------------------------------------------
  // Orders
  // ---------------------------------------------------------------------------

  async findAll(): Promise<Order[]> {
    const { data, error } = await this.db
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) throw error
    return data
  }

  async findById(id: string): Promise<Order | null> {
    const { data, error } = await this.db
      .from('orders')
      .select('*')
      .eq('id', id)
      .maybeSingle()

    if (error) throw error
    return data
  }

  async create(input: CreateOrderInput): Promise<Order> {
    const { data, error } = await this.db
      .from('orders')
      .insert({ ...input, status: 'created', total_amount: 0 })
      .select()
      .single()

    if (error) throw error
    return data
  }

  async updateStatus(
    id: string,
    status: OrderStatus,
    extra?: { completed_at?: string },
  ): Promise<Order> {
    const { data, error } = await this.db
      .from('orders')
      .update({ status, ...extra })
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return data
  }

  async update(id: string, input: UpdateOrderInput): Promise<Order> {
    const { data, error } = await this.db
      .from('orders')
      .update(input)
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return data
  }

  async updateTotalAmount(id: string, totalAmount: number): Promise<void> {
    const { error } = await this.db
      .from('orders')
      .update({ total_amount: totalAmount })
      .eq('id', id)

    if (error) throw error
  }

  // ---------------------------------------------------------------------------
  // Order items
  // ---------------------------------------------------------------------------

  async findServices(orderId: string): Promise<OrderService[]> {
    const { data, error } = await this.db
      .from('order_services')
      .select('*')
      .eq('order_id', orderId)

    if (error) throw error
    return data
  }

  async findParts(orderId: string): Promise<OrderPart[]> {
    const { data, error } = await this.db
      .from('order_parts')
      .select('*')
      .eq('order_id', orderId)

    if (error) throw error
    return data
  }

  async addService(input: AddServiceInput): Promise<OrderService> {
    const { data, error } = await this.db
      .from('order_services')
      .insert(input)
      .select()
      .single()

    if (error) throw error
    return data
  }

  async addPart(input: AddPartInput): Promise<OrderPart> {
    const { data, error } = await this.db
      .from('order_parts')
      .insert(input)
      .select()
      .single()

    if (error) throw error
    return data
  }

  async deleteService(orderId: string, itemId: string): Promise<void> {
    const { error } = await this.db
      .from('order_services')
      .delete()
      .eq('order_id', orderId)
      .eq('id', itemId)

    if (error) throw error
  }

  async deletePart(orderId: string, itemId: string): Promise<void> {
    const { error } = await this.db
      .from('order_parts')
      .delete()
      .eq('order_id', orderId)
      .eq('id', itemId)

    if (error) throw error
  }

  async delete(id: string): Promise<void> {
    const [services, parts] = await Promise.all([
      this.db.from('order_services').delete().eq('order_id', id),
      this.db.from('order_parts').delete().eq('order_id', id),
    ])

    if (services.error) throw services.error
    if (parts.error) throw parts.error

    const { error } = await this.db
      .from('orders')
      .delete()
      .eq('id', id)

    if (error) throw error
  }

  // ---------------------------------------------------------------------------
  // Item count (used by state machine guard)
  // ---------------------------------------------------------------------------

  async countItems(orderId: string): Promise<number> {
    const [svcs, parts] = await Promise.all([
      this.db
        .from('order_services')
        .select('id', { count: 'exact', head: true })
        .eq('order_id', orderId),
      this.db
        .from('order_parts')
        .select('id', { count: 'exact', head: true })
        .eq('order_id', orderId),
    ])

    if (svcs.error) throw svcs.error
    if (parts.error) throw parts.error

    return (svcs.count ?? 0) + (parts.count ?? 0)
  }

  // ---------------------------------------------------------------------------
  // Compute total from current items (pure DB aggregation)
  // ---------------------------------------------------------------------------

  async computeTotal(orderId: string): Promise<number> {
    const [services, parts] = await Promise.all([
      this.findServices(orderId),
      this.findParts(orderId),
    ])

    const servicesTotal = services.reduce(
      (acc, s) => acc + s.unit_price * s.quantity, 0,
    )
    const partsTotal = parts.reduce(
      (acc, p) => acc + p.unit_price * p.quantity, 0,
    )

    return Math.round((servicesTotal + partsTotal) * 100) / 100
  }
}
