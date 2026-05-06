// =============================================================================
// API Contract — DTO types
// Frontend uses ONLY these types. Never imports from domain layer.
// =============================================================================

// --------------- Shared ------------------------------------------------------

export type OrderStatus = 'created' | 'in_progress' | 'completed' | 'cancelled'

export interface ApiError {
  code:    string
  message: string
  context: Record<string, unknown> | null
}

export interface ApiResponse<T> {
  data:  T
  error: never
}

export interface ApiErrorResponse {
  data:  never
  error: ApiError
}

// --------------- Clients -----------------------------------------------------

export interface CreateClientRequest {
  full_name: string
  phone:     string
  email?:    string
  address?:  string
  notes?:    string
}

export type UpdateClientRequest = Partial<CreateClientRequest>

export interface ClientResponse {
  id:         string
  full_name:  string
  phone:      string
  email:      string | null
  address:    string | null
  notes:      string | null
  created_at: string
  updated_at: string
}

// --------------- Cars --------------------------------------------------------

export interface CreateCarRequest {
  client_id:     string
  vin:           string
  make:          string
  model:         string
  year:          number
  license_plate: string
  mileage_km?:   number
  color?:        string
}

export type UpdateCarRequest = Partial<CreateCarRequest>

export interface CarResponse {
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

// --------------- Orders ------------------------------------------------------

export interface CreateOrderRequest {
  client_id:    string
  car_id:       string
  employee_id?: string
  description?: string
  scheduled_at?: string
}

export type UpdateOrderRequest = Partial<CreateOrderRequest>

export interface AddServiceToOrderRequest {
  service_id: string
  quantity:   number
}

export interface AddPartToOrderRequest {
  part_id:  string
  quantity: number
}

export interface TransitionStatusRequest {
  status: OrderStatus
}

export type EmployeeRole = 'admin' | 'mechanic' | 'manager' | 'receptionist'

export interface OrderServiceItem {
  id:         string
  order_id:   string
  service_id: string
  quantity:   number
  unit_price: number
  created_at: string
}

export interface OrderPartItem {
  id:         string
  order_id:   string
  part_id:    string
  quantity:   number
  unit_price: number
  created_at: string
}

export interface OrderResponse {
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

export interface EmployeeResponse {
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

export interface CreateEmployeeRequest {
  full_name:  string
  phone:      string
  role:       EmployeeRole
  hire_date?: string
  is_active?: boolean
}

export type UpdateEmployeeRequest = Partial<CreateEmployeeRequest>

// --------------- Services catalog --------------------------------------------

export interface ServiceResponse {
  id:           string
  name:         string
  description:  string | null
  base_price:   number
  duration_min: number
  is_active:    boolean
  created_at:   string
  updated_at:   string
}

// --------------- Parts catalog -----------------------------------------------

export interface PartResponse {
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
