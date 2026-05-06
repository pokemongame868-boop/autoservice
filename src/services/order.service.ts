// =============================================================================
// OrderService — service layer
// Critical: state machine, domain guards, transactional total recalculation
// =============================================================================

import { OrderRepository, CreateOrderInput }  from '@/repositories/order.repository'
import { CarRepository }                       from '@/repositories/car.repository'
import { ServiceRepository, PartRepository }   from '@/repositories/catalog.repository'
import {
  Order, OrderService as OrderServiceItem, OrderPart,
  OrderStatus, DomainError,
  isValidTransition,
} from '@/lib/types/domain'

// -----------------------------------------------------------------------
// Input types
// -----------------------------------------------------------------------

export interface CreateOrderDTO {
  client_id:    string
  car_id:       string
  employee_id?: string | null
  description?: string | null
  scheduled_at?: string | null
}

export type UpdateOrderDTO = Partial<CreateOrderDTO>

export interface AddServiceDTO {
  service_id: string
  quantity:   number
}

export interface AddPartDTO {
  part_id:  string
  quantity: number
}

// -----------------------------------------------------------------------
// OrderService
// -----------------------------------------------------------------------

export class OrderService {
  constructor(
    private readonly orders:   OrderRepository,
    private readonly cars:     CarRepository,
    private readonly services: ServiceRepository,
    private readonly parts:    PartRepository,
  ) {}

  // -------------------------------------------------------------------------
  // Read
  // -------------------------------------------------------------------------

  async getAll(): Promise<Order[]> {
    return this.orders.findAll()
  }

  async getById(id: string): Promise<Order> {
    const order = await this.orders.findById(id)
    if (!order) throw new DomainError('NOT_FOUND', `Order ${id} not found`)
    return order
  }

  // -------------------------------------------------------------------------
  // CREATE ORDER
  // Domain Contract v1.1: cars.client_id must equal order.client_id
  // -------------------------------------------------------------------------

  async create(dto: CreateOrderDTO): Promise<Order> {
    // 1. Resolve the car and validate it exists
    const car = await this.cars.findById(dto.car_id)
    if (!car) {
      throw new DomainError('NOT_FOUND', `Car ${dto.car_id} not found`)
    }

    // 2. Domain guard: client_id consistency (Contract v1.1 §)
    if (car.client_id !== dto.client_id) {
      console.error('[OrderService.create] CLIENT_CAR_MISMATCH', {
        order_client_id: dto.client_id,
        car_client_id:   car.client_id,
        car_id:          dto.car_id,
      })
      throw new DomainError(
        'CLIENT_CAR_MISMATCH',
        'The car does not belong to the specified client',
        { order_client_id: dto.client_id, car_client_id: car.client_id },
      )
    }

    return this.orders.create(dto)
  }

  async update(orderId: string, dto: UpdateOrderDTO): Promise<Order> {
    const order = await this._requireOrder(orderId)
    this._guardNotFinalized(order)

    const nextClientId = dto.client_id ?? order.client_id
    const nextCarId = dto.car_id ?? order.car_id

    const car = await this.cars.findById(nextCarId)
    if (!car) {
      throw new DomainError('NOT_FOUND', `Car ${nextCarId} not found`)
    }
    if (car.client_id !== nextClientId) {
      throw new DomainError(
        'CLIENT_CAR_MISMATCH',
        'The car does not belong to the specified client',
        { order_client_id: nextClientId, car_client_id: car.client_id },
      )
    }

    return this.orders.update(orderId, dto)
  }

  async delete(orderId: string): Promise<void> {
    await this._requireOrder(orderId)
    await this.orders.delete(orderId)
  }

  // -------------------------------------------------------------------------
  // ADD SERVICE TO ORDER
  // Guard: order must not be finalized; service must be active
  // Side-effect: recalculates total_amount
  // -------------------------------------------------------------------------

  async addServiceToOrder(orderId: string, dto: AddServiceDTO): Promise<OrderServiceItem> {
    const order = await this._requireOrder(orderId)
    this._guardNotFinalized(order)

    if (dto.quantity < 1) {
      throw new DomainError('VALIDATION_ERROR', 'quantity must be >= 1')
    }

    const service = await this.services.findById(dto.service_id)
    if (!service) {
      throw new DomainError('NOT_FOUND', `Service ${dto.service_id} not found`)
    }
    if (!service.is_active) {
      throw new DomainError(
        'SERVICE_INACTIVE',
        `Service ${service.name} is not active`,
        { service_id: service.id },
      )
    }

    // Insert with price snapshot
    const item = await this.orders.addService({
      order_id:   orderId,
      service_id: dto.service_id,
      quantity:   dto.quantity,
      unit_price: service.base_price,
    })

    // Recalculate total (backend-only, Contract v1.1)
    await this._recalculateTotal(orderId)

    return item
  }

  async getOrderServices(orderId: string): Promise<OrderServiceItem[]> {
    await this._requireOrder(orderId)
    return this.orders.findServices(orderId)
  }

  async deleteServiceFromOrder(orderId: string, itemId: string): Promise<void> {
    const order = await this._requireOrder(orderId)
    this._guardNotFinalized(order)
    await this.orders.deleteService(orderId, itemId)
    await this._recalculateTotal(orderId)
  }

  // -------------------------------------------------------------------------
  // ADD PART TO ORDER
  // -------------------------------------------------------------------------

  async addPartToOrder(orderId: string, dto: AddPartDTO): Promise<OrderPart> {
    const order = await this._requireOrder(orderId)
    this._guardNotFinalized(order)

    if (dto.quantity < 1) {
      throw new DomainError('VALIDATION_ERROR', 'quantity must be >= 1')
    }

    const part = await this.parts.findById(dto.part_id)
    if (!part) {
      throw new DomainError('NOT_FOUND', `Part ${dto.part_id} not found`)
    }
    if (!part.is_active) {
      throw new DomainError(
        'PART_INACTIVE',
        `Part ${part.name} is not active`,
        { part_id: part.id },
      )
    }

    const item = await this.orders.addPart({
      order_id:   orderId,
      part_id:    dto.part_id,
      quantity:   dto.quantity,
      unit_price: part.unit_price,
    })

    await this._recalculateTotal(orderId)

    return item
  }

  async getOrderParts(orderId: string): Promise<OrderPart[]> {
    await this._requireOrder(orderId)
    return this.orders.findParts(orderId)
  }

  async deletePartFromOrder(orderId: string, itemId: string): Promise<void> {
    const order = await this._requireOrder(orderId)
    this._guardNotFinalized(order)
    await this.orders.deletePart(orderId, itemId)
    await this._recalculateTotal(orderId)
  }

  // -------------------------------------------------------------------------
  // TRANSITION STATUS
  // State machine: created→in_progress→completed|cancelled
  // Transition guards from Domain Contract v1.1
  // -------------------------------------------------------------------------

  async transitionStatus(orderId: string, toStatus: OrderStatus): Promise<Order> {
    const order = await this._requireOrder(orderId)

    // 1. State machine guard
    if (!isValidTransition(order.status, toStatus)) {
      console.error('[OrderService.transitionStatus] INVALID_STATUS_TRANSITION', {
        order_id:   orderId,
        from_status: order.status,
        to_status:   toStatus,
      })
      throw new DomainError(
        'INVALID_STATUS_TRANSITION',
        `Cannot transition from '${order.status}' to '${toStatus}'`,
        { from: order.status, to: toStatus, order_id: orderId },
      )
    }

    // 2. created → in_progress: additional guards (Contract v1.1)
    if (order.status === 'created' && toStatus === 'in_progress') {
      await this._guardReadyForProgress(order)
    }

    // 3. Apply transition
    const extra = toStatus === 'completed'
      ? { completed_at: new Date().toISOString() }
      : undefined

    const updated = await this.orders.updateStatus(orderId, toStatus, extra)

    console.info('[OrderService.transitionStatus] OK', {
      order_id:   orderId,
      from_status: order.status,
      to_status:   toStatus,
    })

    return updated
  }

  // -------------------------------------------------------------------------
  // Private guards
  // -------------------------------------------------------------------------

  private async _requireOrder(id: string): Promise<Order> {
    const order = await this.orders.findById(id)
    if (!order) throw new DomainError('NOT_FOUND', `Order ${id} not found`)
    return order
  }

  private _guardNotFinalized(order: Order): void {
    if (order.status === 'completed' || order.status === 'cancelled') {
      throw new DomainError(
        'ORDER_FINALIZED',
        `Order ${order.id} is finalized (${order.status}) and cannot be modified`,
        { order_id: order.id, status: order.status },
      )
    }
  }

  // Guard for created → in_progress:
  //   1. employee_id must be set
  //   2. at least 1 item must exist
  private async _guardReadyForProgress(order: Order): Promise<void> {
    if (!order.employee_id) {
      console.error('[OrderService._guardReadyForProgress] MISSING_EMPLOYEE', {
        order_id: order.id,
      })
      throw new DomainError(
        'MISSING_EMPLOYEE',
        'Cannot start order: employee_id is not assigned',
        { order_id: order.id },
      )
    }

    const itemCount = await this.orders.countItems(order.id)
    if (itemCount === 0) {
      console.error('[OrderService._guardReadyForProgress] NO_ORDER_ITEMS', {
        order_id: order.id,
      })
      throw new DomainError(
        'NO_ORDER_ITEMS',
        'Cannot start order: no services or parts added',
        { order_id: order.id },
      )
    }
  }

  // Backend-only total recalculation (Contract v1.1 §total_amount)
  private async _recalculateTotal(orderId: string): Promise<void> {
    const total = await this.orders.computeTotal(orderId)
    await this.orders.updateTotalAmount(orderId, total)
  }
}
