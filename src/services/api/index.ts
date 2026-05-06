// =============================================================================
// API services — frontend calls ONLY these functions
// No business logic. No DB access. DTO in → DTO out.
// =============================================================================

import { apiClient } from './base'
import {
  ClientResponse,    CreateClientRequest, UpdateClientRequest,
  CarResponse,       CreateCarRequest, UpdateCarRequest,
  OrderResponse,     CreateOrderRequest, UpdateOrderRequest,
  OrderServiceItem,  AddServiceToOrderRequest,
  OrderPartItem,     AddPartToOrderRequest,
  OrderStatus,
  EmployeeResponse,  CreateEmployeeRequest, UpdateEmployeeRequest,
} from '@/types/dto'

// --------------- Clients -----------------------------------------------------

export const clientsApi = {
  list:   ()                         => apiClient.get<ClientResponse[]>('/clients'),
  create: (body: CreateClientRequest) => apiClient.post<ClientResponse>('/clients', body),
  update: (id: string, body: UpdateClientRequest) =>
    apiClient.patch<ClientResponse>(`/clients/${id}`, body),
  delete: (id: string) =>
    apiClient.delete<{ id: string }>(`/clients/${id}`),
}

// --------------- Cars --------------------------------------------------------

export const carsApi = {
  list:   ()                      => apiClient.get<CarResponse[]>('/cars'),
  create: (body: CreateCarRequest) => apiClient.post<CarResponse>('/cars', body),
  update: (id: string, body: UpdateCarRequest) =>
    apiClient.patch<CarResponse>(`/cars/${id}`, body),
  delete: (id: string) =>
    apiClient.delete<{ id: string }>(`/cars/${id}`),
}

// --------------- Orders ------------------------------------------------------

export const ordersApi = {
  list:       ()           => apiClient.get<OrderResponse[]>('/orders'),
  getById:    (id: string) => apiClient.get<OrderResponse>(`/orders/${id}`),
  create:     (body: CreateOrderRequest) =>
    apiClient.post<OrderResponse>('/orders', body),
  update:     (id: string, body: UpdateOrderRequest) =>
    apiClient.patch<OrderResponse>(`/orders/${id}`, body),
  delete:     (id: string) =>
    apiClient.delete<{ id: string }>(`/orders/${id}`),

  addService: (orderId: string, body: AddServiceToOrderRequest) =>
    apiClient.post<OrderServiceItem>(`/orders/${orderId}/services`, body),
  listServices: (orderId: string) =>
    apiClient.get<OrderServiceItem[]>(`/orders/${orderId}/services`),
  deleteService: (orderId: string, itemId: string) =>
    apiClient.delete<{ id: string }>(`/orders/${orderId}/services/${itemId}`),

  addPart:    (orderId: string, body: AddPartToOrderRequest) =>
    apiClient.post<OrderPartItem>(`/orders/${orderId}/parts`, body),
  listParts: (orderId: string) =>
    apiClient.get<OrderPartItem[]>(`/orders/${orderId}/parts`),
  deletePart: (orderId: string, itemId: string) =>
    apiClient.delete<{ id: string }>(`/orders/${orderId}/parts/${itemId}`),

  transition: (orderId: string, status: OrderStatus) =>
    apiClient.patch<OrderResponse>(`/orders/${orderId}/status`, { status }),
}

// --------------- Employees --------------------------------------------------

export const employeesApi = {
  list:   () => apiClient.get<EmployeeResponse[]>('/employees'),
  create: (body: CreateEmployeeRequest) =>
    apiClient.post<EmployeeResponse>('/employees', body),
  update: (id: string, body: UpdateEmployeeRequest) =>
    apiClient.patch<EmployeeResponse>(`/employees/${id}`, body),
  delete: (id: string) =>
    apiClient.delete<{ id: string }>(`/employees/${id}`),
}

// --------------- Catalog -----------------------------------------------------

export const catalogApi = {
  services: () => apiClient.get<import('@/types/dto').ServiceResponse[]>('/services'),
  parts:    () => apiClient.get<import('@/types/dto').PartResponse[]>('/parts'),
}
