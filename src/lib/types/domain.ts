// =============================================================================
// Domain Types — Auto-generated from Domain Contract v1.1
// DO NOT modify without Domain Change Request
// =============================================================================

export type OrderStatus = 'created' | 'in_progress' | 'completed' | 'cancelled'
export type EmployeeRole = 'admin' | 'mechanic' | 'manager' | 'receptionist'

// --------------- State machine -----------------------------------------------

export const ORDER_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  created:     ['in_progress'],
  in_progress: ['completed', 'cancelled'],
  completed:   [],
  cancelled:   [],
}

export function isValidTransition(from: OrderStatus, to: OrderStatus): boolean {
  return ORDER_TRANSITIONS[from].includes(to)
}

// --------------- Entities ----------------------------------------------------

export interface Client {
  id:         string
  full_name:  string
  phone:      string
  email:      string | null
  address:    string | null
  notes:      string | null
  created_at: string
  updated_at: string
}

export interface Car {
  id:            string
  client_id:     string
  vin:           string
  make:          string
  model:         string
  year:          number
  license_plate: string
  mileage_km:    number
  color:         string | null
  created_at:    string
  updated_at:    string
}

export interface Employee {
  id:           string
  full_name:    string
  phone:        string
  role:         EmployeeRole
  hire_date:    string
  is_active:    boolean
  auth_user_id: string | null
  created_at:   string
  updated_at:   string
}

export interface Order {
  id:           string
  client_id:    string
  car_id:       string
  employee_id:  string | null
  status:       OrderStatus
  description:  string | null
  scheduled_at: string | null
  completed_at: string | null
  total_amount: number
  created_at:   string
  updated_at:   string
}

export interface OrderService {
  id:         string
  order_id:   string
  service_id: string
  quantity:   number
  unit_price: number
  created_at: string
}

export interface OrderPart {
  id:         string
  order_id:   string
  part_id:    string
  quantity:   number
  unit_price: number
  created_at: string
}

export interface Service {
  id:           string
  name:         string
  description:  string | null
  base_price:   number
  duration_min: number
  is_active:    boolean
  created_at:   string
  updated_at:   string
}

export interface Part {
  id:            string
  sku:           string
  name:          string
  description:   string | null
  unit_price:    number
  stock_qty:     number
  reorder_level: number
  is_active:     boolean
  created_at:    string
  updated_at:    string
}

// --------------- Structured errors -------------------------------------------

export type DomainErrorCode =
  | 'CLIENT_CAR_MISMATCH'
  | 'INVALID_STATUS_TRANSITION'
  | 'MISSING_EMPLOYEE'
  | 'NO_ORDER_ITEMS'
  | 'ORDER_FINALIZED'
  | 'SERVICE_INACTIVE'
  | 'PART_INACTIVE'
  | 'NOT_FOUND'
  | 'VALIDATION_ERROR'

export class DomainError extends Error {
  constructor(
    public readonly code: DomainErrorCode,
    message: string,
    public readonly context?: Record<string, unknown>,
  ) {
    super(message)
    this.name = 'DomainError'
  }
}
