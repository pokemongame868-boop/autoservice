'use client'
import { useEffect, useMemo } from 'react'
import { carsApi, catalogApi, clientsApi, employeesApi, ordersApi } from '@/services/api'
import {
  CarResponse,
  ClientResponse,
  EmployeeResponse,
  OrderResponse,
  PartResponse,
} from '@/types/dto'
import { useAsync } from '@/hooks/useAsync'
import { Card, LoadingState, ErrorState } from '@/components/ui'

const money = new Intl.NumberFormat('ru-KZ', {
  style: 'currency',
  currency: 'KZT',
  maximumFractionDigits: 0,
})

export function DashboardPage() {
  const orders = useAsync<OrderResponse[]>()
  const clients = useAsync<ClientResponse[]>()
  const cars = useAsync<CarResponse[]>()
  const employees = useAsync<EmployeeResponse[]>()
  const parts = useAsync<PartResponse[]>()

  useEffect(() => {
    orders.run(() => ordersApi.list())
    clients.run(() => clientsApi.list())
    cars.run(() => carsApi.list())
    employees.run(() => employeesApi.list())
    parts.run(() => catalogApi.parts())
  }, [])

  const loading = orders.loading || clients.loading || cars.loading || employees.loading || parts.loading
  const error = orders.error || clients.error || cars.error || employees.error || parts.error

  const stats = useMemo(() => {
    const list = orders.data ?? []
    return {
      total: list.length,
      created: list.filter(o => o.status === 'created').length,
      inProgress: list.filter(o => o.status === 'in_progress').length,
      completed: list.filter(o => o.status === 'completed').length,
      revenue: list
        .filter(o => o.status === 'completed')
        .reduce((sum, order) => sum + order.total_amount, 0),
    }
  }, [orders.data])

  const lowStock = (parts.data ?? [])
    .filter(part => part.stock_qty <= part.reorder_level)
    .slice(0, 6)

  if (loading) return <LoadingState message="Загрузка панели..." />
  if (error) return <ErrorState message={error} onRetry={() => window.location.reload()} />

  return (
    <>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[var(--text-1)] tracking-tight">Главная панель</h1>
        <p className="text-sm text-[var(--text-3)] mt-1">Краткая сводка по автосервису</p>
      </div>

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 mb-6">
        <Card>
          <p className="text-xs text-[var(--text-3)] uppercase tracking-wider">Заказы</p>
          <p className="text-2xl font-semibold text-[var(--text-1)] mt-2">{stats.total}</p>
        </Card>
        <Card>
          <p className="text-xs text-[var(--text-3)] uppercase tracking-wider">В работе</p>
          <p className="text-2xl font-semibold text-[var(--text-1)] mt-2">{stats.inProgress}</p>
        </Card>
        <Card>
          <p className="text-xs text-[var(--text-3)] uppercase tracking-wider">Клиенты</p>
          <p className="text-2xl font-semibold text-[var(--text-1)] mt-2">{clients.data?.length ?? 0}</p>
        </Card>
        <Card>
          <p className="text-xs text-[var(--text-3)] uppercase tracking-wider">Выручка</p>
          <p className="text-2xl font-semibold text-[var(--text-1)] mt-2">{money.format(stats.revenue)}</p>
        </Card>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <Card className="xl:col-span-2">
          <h2 className="font-semibold text-[var(--text-1)] mb-4">Статусы заказов</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="bg-[var(--surface-2)] rounded-lg p-4">
              <p className="text-xs text-[var(--text-3)]">Созданы</p>
              <p className="text-xl font-semibold text-blue-400 mt-1">{stats.created}</p>
            </div>
            <div className="bg-[var(--surface-2)] rounded-lg p-4">
              <p className="text-xs text-[var(--text-3)]">В работе</p>
              <p className="text-xl font-semibold text-amber-400 mt-1">{stats.inProgress}</p>
            </div>
            <div className="bg-[var(--surface-2)] rounded-lg p-4">
              <p className="text-xs text-[var(--text-3)]">Завершены</p>
              <p className="text-xl font-semibold text-emerald-400 mt-1">{stats.completed}</p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
            <div className="bg-[var(--surface-2)] rounded-lg p-4">
              <p className="text-xs text-[var(--text-3)]">Автомобили</p>
              <p className="text-xl font-semibold text-[var(--text-1)] mt-1">{cars.data?.length ?? 0}</p>
            </div>
            <div className="bg-[var(--surface-2)] rounded-lg p-4">
              <p className="text-xs text-[var(--text-3)]">Активные сотрудники</p>
              <p className="text-xl font-semibold text-[var(--text-1)] mt-1">
                {(employees.data ?? []).filter(e => e.is_active).length}
              </p>
            </div>
          </div>
        </Card>

        <Card>
          <h2 className="font-semibold text-[var(--text-1)] mb-4">Мало на складе</h2>
          {lowStock.length === 0 ? (
            <p className="text-sm text-[var(--text-3)]">Критичных остатков нет</p>
          ) : (
            <div className="flex flex-col gap-3">
              {lowStock.map(part => (
                <div key={part.id} className="border-b border-[var(--border)] last:border-0 pb-3 last:pb-0">
                  <p className="text-sm font-medium text-[var(--text-1)] truncate">{part.name}</p>
                  <p className="text-xs text-[var(--text-3)] mt-0.5">
                    Остаток: {part.stock_qty}, минимум: {part.reorder_level}
                  </p>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </>
  )
}
