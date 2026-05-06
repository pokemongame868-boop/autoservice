'use client'
import { useEffect, useMemo, useState } from 'react'
import { ordersApi, clientsApi, carsApi, catalogApi, employeesApi } from '@/services/api'
import {
  OrderResponse, ClientResponse, CarResponse, EmployeeResponse,
  CreateOrderRequest, OrderStatus,
  OrderServiceItem, OrderPartItem, ServiceResponse, PartResponse,
} from '@/types/dto'
import { useAsync } from '@/hooks/useAsync'
import {
  Button, Input, Textarea, Select, Card, Badge, Modal,
  LoadingState, ErrorState, EmptyState,
} from '@/components/ui'

const STATUS_LABELS: Record<OrderStatus, string> = {
  created: 'Создан',
  in_progress: 'В работе',
  completed: 'Завершен',
  cancelled: 'Отменен',
}

const NEXT_STATUS: Partial<Record<OrderStatus, OrderStatus>> = {
  created: 'in_progress',
  in_progress: 'completed',
}

const money = new Intl.NumberFormat('ru-KZ', {
  style: 'currency',
  currency: 'KZT',
  maximumFractionDigits: 0,
})

function shortId(id: string) {
  return id.slice(0, 8)
}

function OrderForm({ order, clients, cars, employees, onSuccess, onClose }: {
  order?: OrderResponse
  clients: ClientResponse[]
  cars: CarResponse[]
  employees: EmployeeResponse[]
  onSuccess: (order: OrderResponse) => void
  onClose: () => void
}) {
  const { loading, error, run } = useAsync<OrderResponse>()
  const [form, setForm] = useState<CreateOrderRequest>({
    client_id: order?.client_id ?? '',
    car_id: order?.car_id ?? '',
    employee_id: order?.employee_id ?? '',
    description: order?.description ?? '',
    scheduled_at: order?.scheduled_at ?? '',
  })
  const [ve, setVe] = useState<Partial<Record<keyof CreateOrderRequest, string>>>({})

  function set(field: keyof CreateOrderRequest) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
      setForm(f => ({ ...f, [field]: e.target.value }))
      setVe(v => ({ ...v, [field]: undefined }))
      if (field === 'client_id') {
        setForm(f => ({ ...f, car_id: '' }))
      }
    }
  }

  const clientCars = cars.filter(car => car.client_id === form.client_id)
  const activeEmployees = employees.filter(employee => employee.is_active)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    const errors: typeof ve = {}
    if (!form.client_id) errors.client_id = 'Обязательно'
    if (!form.car_id) errors.car_id = 'Обязательно'
    if (Object.keys(errors).length) { setVe(errors); return }

    const payload = {
      client_id: form.client_id,
      car_id: form.car_id,
      employee_id: form.employee_id || undefined,
      description: form.description?.trim() || undefined,
      scheduled_at: form.scheduled_at || undefined,
    }
    const result = order
      ? await run(() => ordersApi.update(order.id, payload))
      : await run(() => ordersApi.create(payload))
    if (result) onSuccess(result)
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <Select
        label="Клиент"
        value={form.client_id}
        onChange={set('client_id')}
        error={ve.client_id}
        options={[
          { value: '', label: 'Выберите клиента...' },
          ...clients.map(client => ({ value: client.id, label: `${client.full_name} (${client.phone})` })),
        ]}
      />
      <Select
        label="Автомобиль"
        value={form.car_id}
        onChange={set('car_id')}
        error={ve.car_id}
        disabled={!form.client_id}
        options={[
          { value: '', label: form.client_id ? 'Выберите машину...' : 'Сначала выберите клиента' },
          ...clientCars.map(car => ({ value: car.id, label: `${car.make} ${car.model} · ${car.license_plate}` })),
        ]}
      />
      <Select
        label="Мастер"
        value={form.employee_id ?? ''}
        onChange={set('employee_id')}
        options={[
          { value: '', label: 'Без мастера' },
          ...activeEmployees.map(employee => ({ value: employee.id, label: employee.full_name })),
        ]}
      />
      <Textarea label="Описание" value={form.description ?? ''} onChange={set('description')} placeholder="Что нужно сделать..." />
      {error && <p className="text-xs text-[var(--red)]">{error}</p>}
      <div className="flex gap-2 pt-1">
        <Button type="submit" loading={loading} className="flex-1">{order ? 'Сохранить' : 'Создать заказ'}</Button>
        <Button type="button" variant="ghost" onClick={onClose}>Отмена</Button>
      </div>
    </form>
  )
}

function DeleteOrderForm({ order, onSuccess, onClose }: {
  order: OrderResponse
  onSuccess: (id: string) => void
  onClose: () => void
}) {
  const { loading, error, run } = useAsync<{ id: string }>()

  async function remove() {
    const result = await run(() => ordersApi.delete(order.id))
    if (result) onSuccess(order.id)
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-[var(--text-2)]">
        Удалить заказ <span className="font-mono text-[var(--text-1)]">{shortId(order.id)}</span>?
      </p>
      {error && <p className="text-xs text-[var(--red)]">{error}</p>}
      <div className="flex gap-2">
        <Button variant="danger" loading={loading} onClick={remove} className="flex-1">Удалить</Button>
        <Button variant="ghost" onClick={onClose}>Отмена</Button>
      </div>
    </div>
  )
}

function AddCatalogItemForm({ type, orderId, services, parts, onSuccess, onClose }: {
  type: 'service' | 'part'
  orderId: string
  services: ServiceResponse[]
  parts: PartResponse[]
  onSuccess: () => void
  onClose: () => void
}) {
  const { loading, error, run } = useAsync<OrderServiceItem | OrderPartItem>()
  const [selectedId, setSelectedId] = useState('')
  const [quantity, setQuantity] = useState(1)

  const options = type === 'service'
    ? services.map(item => ({ value: item.id, label: `${item.name} · ${money.format(item.base_price)}` }))
    : parts.map(item => ({ value: item.id, label: `${item.name} · ${money.format(item.unit_price)} · остаток ${item.stock_qty}` }))

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!selectedId) return
    const result = type === 'service'
      ? await run(() => ordersApi.addService(orderId, { service_id: selectedId, quantity }))
      : await run(() => ordersApi.addPart(orderId, { part_id: selectedId, quantity }))
    if (result) onSuccess()
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <Select
        label={type === 'service' ? 'Услуга' : 'Запчасть'}
        value={selectedId}
        onChange={e => setSelectedId(e.target.value)}
        options={[{ value: '', label: 'Выберите позицию...' }, ...options]}
      />
      <Input label="Количество" type="number" min={1} value={quantity} onChange={e => setQuantity(Number(e.target.value))} />
      {error && <p className="text-xs text-[var(--red)]">{error}</p>}
      <div className="flex gap-2">
        <Button type="submit" loading={loading} className="flex-1">Добавить</Button>
        <Button type="button" variant="ghost" onClick={onClose}>Отмена</Button>
      </div>
    </form>
  )
}

function OrderCard({ order, client, car, employee, onOpen, onEdit, onDelete }: {
  order: OrderResponse
  client?: ClientResponse
  car?: CarResponse
  employee?: EmployeeResponse
  onOpen: () => void
  onEdit: () => void
  onDelete: () => void
}) {
  return (
    <Card className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 cursor-pointer hover:border-[var(--accent)]/40 transition-colors" onClick={onOpen}>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2 mb-1">
          <Badge variant={order.status}>{STATUS_LABELS[order.status]}</Badge>
          <span className="text-xs text-[var(--text-3)] font-mono">{shortId(order.id)}</span>
        </div>
        <p className="font-medium text-[var(--text-1)] break-words">{client?.full_name ?? 'Клиент не найден'}</p>
        <p className="text-sm text-[var(--text-3)] mt-0.5 break-words">
          {car ? `${car.make} ${car.model} · ${car.license_plate}` : 'Машина не найдена'}
        </p>
        <p className="text-xs text-[var(--text-3)] mt-1 break-words">
          Мастер: {employee?.full_name ?? 'не назначен'} · {new Date(order.created_at).toLocaleDateString()}
        </p>
      </div>
      <div className="shrink-0 flex flex-row lg:flex-col items-center lg:items-end justify-between gap-2">
        <p className="text-base font-semibold text-[var(--text-1)]">{money.format(order.total_amount)}</p>
        <div className="flex flex-wrap justify-end gap-2">
          <Button size="sm" variant="ghost" onClick={e => { e.stopPropagation(); onEdit() }}>Редактировать</Button>
          <Button size="sm" variant="danger" onClick={e => { e.stopPropagation(); onDelete() }}>Удалить</Button>
        </div>
      </div>
    </Card>
  )
}

function OrderDetail({ order, client, car, employee, servicesCatalog, partsCatalog, onClose, onUpdated, onEdit, onDelete }: {
  order: OrderResponse
  client?: ClientResponse
  car?: CarResponse
  employee?: EmployeeResponse
  servicesCatalog: ServiceResponse[]
  partsCatalog: PartResponse[]
  onClose: () => void
  onUpdated: (order: OrderResponse) => void
  onEdit: () => void
  onDelete: () => void
}) {
  const orderServices = useAsync<OrderServiceItem[]>()
  const orderParts = useAsync<OrderPartItem[]>()
  const transition = useAsync<OrderResponse>()
  const removeItem = useAsync<{ id: string }>()
  const reloadOrder = useAsync<OrderResponse>()
  const [adding, setAdding] = useState<'service' | 'part' | null>(null)

  const isFinalized = order.status === 'completed' || order.status === 'cancelled'
  const nextStatus = NEXT_STATUS[order.status]
  const canCancel = order.status === 'in_progress'
  const itemCount = (orderServices.data ?? []).length + (orderParts.data ?? []).length
  const startBlockReason = order.status === 'created'
    ? !order.employee_id
      ? 'Чтобы начать заказ, назначьте мастера.'
      : !orderServices.loading && !orderParts.loading && itemCount === 0
        ? 'Чтобы начать заказ, добавьте услугу или запчасть.'
        : ''
    : ''

  function loadItems() {
    orderServices.run(() => ordersApi.listServices(order.id))
    orderParts.run(() => ordersApi.listParts(order.id))
  }

  useEffect(() => { loadItems() }, [order.id])

  async function refreshOrder() {
    const fresh = await reloadOrder.run(() => ordersApi.getById(order.id))
    if (fresh) onUpdated(fresh)
  }

  async function doTransition(status: OrderStatus) {
    const result = await transition.run(() => ordersApi.transition(order.id, status))
    if (result) onUpdated(result)
  }

  async function deleteService(itemId: string) {
    const result = await removeItem.run(() => ordersApi.deleteService(order.id, itemId))
    if (result) { loadItems(); refreshOrder() }
  }

  async function deletePart(itemId: string) {
    const result = await removeItem.run(() => ordersApi.deletePart(order.id, itemId))
    if (result) { loadItems(); refreshOrder() }
  }

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4">
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
        <div className="relative z-10 w-full max-w-2xl bg-[var(--surface-1)] border border-[var(--border)] rounded-2xl shadow-2xl max-h-[90vh] overflow-y-auto">
      <div className="sticky top-0 bg-[var(--surface-1)] border-b border-[var(--border)] px-6 py-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Badge variant={order.status}>{STATUS_LABELS[order.status]}</Badge>
              <span className="text-xs text-[var(--text-3)] font-mono">{shortId(order.id)}</span>
            </div>
            <div className="flex items-center gap-2">
              {!isFinalized && <Button size="sm" variant="ghost" onClick={onEdit}>Редактировать</Button>}
              <Button size="sm" variant="danger" onClick={onDelete}>Удалить</Button>
              <button onClick={onClose} className="text-[var(--text-3)] hover:text-[var(--text-1)] transition-colors">×</button>
            </div>
          </div>

          <div className="px-6 py-5 flex flex-col gap-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div><span className="text-[var(--text-3)]">Клиент</span><p className="text-[var(--text-1)] font-medium mt-0.5">{client?.full_name ?? '-'}</p></div>
              <div><span className="text-[var(--text-3)]">Телефон</span><p className="text-[var(--text-1)] mt-0.5">{client?.phone ?? '-'}</p></div>
              <div><span className="text-[var(--text-3)]">Машина</span><p className="text-[var(--text-1)] font-medium mt-0.5">{car ? `${car.make} ${car.model}` : '-'}</p></div>
              <div><span className="text-[var(--text-3)]">Госномер</span><p className="text-[var(--text-1)] mt-0.5">{car?.license_plate ?? '-'}</p></div>
              <div><span className="text-[var(--text-3)]">Мастер</span><p className="text-[var(--text-1)] mt-0.5">{employee?.full_name ?? 'не назначен'}</p></div>
              <div><span className="text-[var(--text-3)]">Итого</span><p className="text-[var(--text-1)] font-semibold mt-0.5">{money.format(order.total_amount)}</p></div>
            </div>

            {order.description && (
              <p className="text-sm text-[var(--text-2)] bg-[var(--surface-2)] rounded-lg px-3 py-2">{order.description}</p>
            )}

            <section>
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xs font-medium text-[var(--text-2)] uppercase tracking-wider">Услуги</h3>
                {!isFinalized && <Button size="sm" variant="ghost" onClick={() => setAdding('service')}>+ Добавить</Button>}
              </div>
              {orderServices.loading ? (
                <p className="text-xs text-[var(--text-3)]">Загрузка услуг...</p>
              ) : (orderServices.data ?? []).length === 0 ? (
                <p className="text-xs text-[var(--text-3)]">Нет услуг</p>
              ) : (
                (orderServices.data ?? []).map(item => {
                  const service = servicesCatalog.find(s => s.id === item.service_id)
                  return (
                    <div key={item.id} className="flex items-center justify-between gap-3 text-sm py-2 border-b border-[var(--border)] last:border-0">
                      <div className="min-w-0">
                        <p className="text-[var(--text-1)] truncate">{service?.name ?? shortId(item.service_id)}</p>
                        <p className="text-xs text-[var(--text-3)]">×{item.quantity} · {money.format(item.unit_price)}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <strong className="text-[var(--text-1)]">{money.format(item.unit_price * item.quantity)}</strong>
                        {!isFinalized && <Button size="sm" variant="ghost" onClick={() => deleteService(item.id)}>Удалить</Button>}
                      </div>
                    </div>
                  )
                })
              )}
            </section>

            <section>
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xs font-medium text-[var(--text-2)] uppercase tracking-wider">Запчасти</h3>
                {!isFinalized && <Button size="sm" variant="ghost" onClick={() => setAdding('part')}>+ Добавить</Button>}
              </div>
              {orderParts.loading ? (
                <p className="text-xs text-[var(--text-3)]">Загрузка запчастей...</p>
              ) : (orderParts.data ?? []).length === 0 ? (
                <p className="text-xs text-[var(--text-3)]">Нет запчастей</p>
              ) : (
                (orderParts.data ?? []).map(item => {
                  const part = partsCatalog.find(p => p.id === item.part_id)
                  return (
                    <div key={item.id} className="flex items-center justify-between gap-3 text-sm py-2 border-b border-[var(--border)] last:border-0">
                      <div className="min-w-0">
                        <p className="text-[var(--text-1)] truncate">{part?.name ?? shortId(item.part_id)}</p>
                        <p className="text-xs text-[var(--text-3)]">×{item.quantity} · {money.format(item.unit_price)}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <strong className="text-[var(--text-1)]">{money.format(item.unit_price * item.quantity)}</strong>
                        {!isFinalized && <Button size="sm" variant="ghost" onClick={() => deletePart(item.id)}>Удалить</Button>}
                      </div>
                    </div>
                  )
                })
              )}
            </section>

            {!isFinalized && (
              <div className="flex gap-2 pt-2 border-t border-[var(--border)]">
                {nextStatus && (
                  <Button
                    loading={transition.loading}
                    disabled={!!startBlockReason}
                    className="flex-1"
                    onClick={() => doTransition(nextStatus)}
                  >
                    → {STATUS_LABELS[nextStatus]}
                  </Button>
                )}
                {canCancel && (
                  <Button variant="danger" loading={transition.loading} onClick={() => doTransition('cancelled')}>Отменить</Button>
                )}
              </div>
            )}
            {startBlockReason && <p className="text-xs text-[var(--text-3)] -mt-3">{startBlockReason}</p>}
            {(orderServices.error || orderParts.error || removeItem.error || transition.error || reloadOrder.error) && (
              <p className="text-xs text-[var(--red)]">{orderServices.error || orderParts.error || removeItem.error || transition.error || reloadOrder.error}</p>
            )}
          </div>
        </div>
      </div>

      <Modal open={!!adding} onClose={() => setAdding(null)} title={adding === 'service' ? 'Добавить услугу' : 'Добавить запчасть'}>
        {adding && (
          <AddCatalogItemForm
            type={adding}
            orderId={order.id}
            services={servicesCatalog}
            parts={partsCatalog}
            onSuccess={() => { setAdding(null); loadItems(); refreshOrder() }}
            onClose={() => setAdding(null)}
          />
        )}
      </Modal>
    </>
  )
}

export function OrdersPage() {
  const orders = useAsync<OrderResponse[]>()
  const clients = useAsync<ClientResponse[]>()
  const cars = useAsync<CarResponse[]>()
  const employees = useAsync<EmployeeResponse[]>()
  const services = useAsync<ServiceResponse[]>()
  const parts = useAsync<PartResponse[]>()

  const [list, setList] = useState<OrderResponse[]>([])
  const [creating, setCreating] = useState(false)
  const [editing, setEditing] = useState<OrderResponse | null>(null)
  const [deleting, setDeleting] = useState<OrderResponse | null>(null)
  const [selected, setSelected] = useState<OrderResponse | null>(null)
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'all'>('all')
  const [query, setQuery] = useState('')

  useEffect(() => {
    orders.run(() => ordersApi.list())
    clients.run(() => clientsApi.list())
    cars.run(() => carsApi.list())
    employees.run(() => employeesApi.list())
    services.run(() => catalogApi.services())
    parts.run(() => catalogApi.parts())
  }, [])
  useEffect(() => { if (orders.data) setList(orders.data) }, [orders.data])

  const clientMap = useMemo(() => new Map((clients.data ?? []).map(c => [c.id, c])), [clients.data])
  const carMap = useMemo(() => new Map((cars.data ?? []).map(c => [c.id, c])), [cars.data])
  const employeeMap = useMemo(() => new Map((employees.data ?? []).map(e => [e.id, e])), [employees.data])

  const filtered = list.filter(order => {
    if (statusFilter !== 'all' && order.status !== statusFilter) return false
    const client = clientMap.get(order.client_id)
    const car = carMap.get(order.car_id)
    const text = `${client?.full_name ?? ''} ${client?.phone ?? ''} ${car?.make ?? ''} ${car?.model ?? ''} ${car?.license_plate ?? ''} ${order.description ?? ''}`.toLowerCase()
    return text.includes(query.toLowerCase())
  })

  const loading = orders.loading || clients.loading || cars.loading || employees.loading || services.loading || parts.loading
  const error = orders.error || clients.error || cars.error || employees.error || services.error || parts.error

  function upsert(order: OrderResponse) {
    setList(items => items.some(x => x.id === order.id)
      ? items.map(x => x.id === order.id ? order : x)
      : [order, ...items])
    setCreating(false)
    setEditing(null)
    setSelected(order)
  }

  function remove(id: string) {
    setList(items => items.filter(order => order.id !== id))
    if (selected?.id === id) setSelected(null)
    setDeleting(null)
  }

  return (
    <>
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-1)] tracking-tight">Заказы</h1>
          <p className="text-sm text-[var(--text-3)] mt-1">{filtered.length} из {list.length}</p>
        </div>
        <Button onClick={() => setCreating(true)}>+ Новый заказ</Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_220px] gap-3 mb-5">
        <Input placeholder="Поиск по клиенту, телефону, машине, номеру..." value={query} onChange={e => setQuery(e.target.value)} />
        <Select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value as OrderStatus | 'all')}
          options={[
            { value: 'all', label: 'Все статусы' },
            { value: 'created', label: 'Создан' },
            { value: 'in_progress', label: 'В работе' },
            { value: 'completed', label: 'Завершен' },
            { value: 'cancelled', label: 'Отменен' },
          ]}
        />
      </div>

      {loading && <LoadingState />}
      {error && <ErrorState message={error} onRetry={() => window.location.reload()} />}
      {!loading && !error && filtered.length === 0 && (
        <EmptyState title="Заказы не найдены" description="Создайте заказ или измените фильтры" action={<Button onClick={() => setCreating(true)}>+ Новый заказ</Button>} />
      )}
      {!loading && filtered.length > 0 && (
        <div className="flex flex-col gap-3">
          {filtered.map(order => (
            <OrderCard
              key={order.id}
              order={order}
              client={clientMap.get(order.client_id)}
              car={carMap.get(order.car_id)}
              employee={order.employee_id ? employeeMap.get(order.employee_id) : undefined}
              onOpen={() => setSelected(order)}
              onEdit={() => setEditing(order)}
              onDelete={() => setDeleting(order)}
            />
          ))}
        </div>
      )}

      <Modal open={creating} onClose={() => setCreating(false)} title="Новый заказ">
        <OrderForm
          clients={clients.data ?? []}
          cars={cars.data ?? []}
          employees={employees.data ?? []}
          onSuccess={upsert}
          onClose={() => setCreating(false)}
        />
      </Modal>
      <Modal open={!!editing} onClose={() => setEditing(null)} title="Редактировать заказ">
        {editing && (
          <OrderForm
            order={editing}
            clients={clients.data ?? []}
            cars={cars.data ?? []}
            employees={employees.data ?? []}
            onSuccess={upsert}
            onClose={() => setEditing(null)}
          />
        )}
      </Modal>
      <Modal open={!!deleting} onClose={() => setDeleting(null)} title="Удалить заказ">
        {deleting && <DeleteOrderForm order={deleting} onSuccess={remove} onClose={() => setDeleting(null)} />}
      </Modal>

      {selected && (
        <OrderDetail
          order={selected}
          client={clientMap.get(selected.client_id)}
          car={carMap.get(selected.car_id)}
          employee={selected.employee_id ? employeeMap.get(selected.employee_id) : undefined}
          servicesCatalog={services.data ?? []}
          partsCatalog={parts.data ?? []}
          onClose={() => setSelected(null)}
          onUpdated={upsert}
          onEdit={() => { setEditing(selected); setSelected(null) }}
          onDelete={() => { setDeleting(selected); setSelected(null) }}
        />
      )}
    </>
  )
}
