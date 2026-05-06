'use client'
import { useEffect, useState } from 'react'
import { carsApi, clientsApi } from '@/services/api'
import { CarResponse, ClientResponse, CreateCarRequest } from '@/types/dto'
import { useAsync } from '@/hooks/useAsync'
import {
  Button, Input, Select, Card, Modal,
  LoadingState, ErrorState, EmptyState,
} from '@/components/ui'

function CarCard({ car, onEdit, onDelete }: {
  car: CarResponse
  onEdit: (car: CarResponse) => void
  onDelete: (car: CarResponse) => void
}) {
  return (
    <Card className="flex items-start justify-between gap-4">
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <p className="font-medium text-[var(--text-1)]">{car.make} {car.model}</p>
          <span className="text-xs text-[var(--text-3)]">({car.year})</span>
        </div>
        <p className="text-xs text-[var(--text-3)] mt-0.5 font-mono">{car.vin}</p>
        <div className="flex gap-3 mt-1">
          <span className="text-xs text-[var(--text-3)]">Номер: {car.license_plate}</span>
          <span className="text-xs text-[var(--text-3)]">Пробег: {car.mileage_km.toLocaleString()} км</span>
          {car.color && <span className="text-xs text-[var(--text-3)]">{car.color}</span>}
        </div>
      </div>
      <div className="shrink-0 flex flex-col items-end gap-2">
        <time className="text-xs text-[var(--text-3)]">{new Date(car.created_at).toLocaleDateString()}</time>
        <div className="flex gap-2">
          <Button size="sm" variant="ghost" onClick={() => onEdit(car)}>Редактировать</Button>
          <Button size="sm" variant="danger" onClick={() => onDelete(car)}>Удалить</Button>
        </div>
      </div>
    </Card>
  )
}

function CarForm({ car, onSuccess, onClose }: {
  car?: CarResponse
  onSuccess: (car: CarResponse) => void
  onClose: () => void
}) {
  const { loading, error, run } = useAsync<CarResponse>()
  const { data: clients, run: loadClients } = useAsync<ClientResponse[]>()
  const [form, setForm] = useState<CreateCarRequest>({
    client_id: car?.client_id ?? '',
    vin: car?.vin ?? '',
    make: car?.make ?? '',
    model: car?.model ?? '',
    year: car?.year ?? new Date().getFullYear(),
    license_plate: car?.license_plate ?? '',
    mileage_km: car?.mileage_km ?? 0,
    color: car?.color ?? '',
  })
  const [ve, setVe] = useState<Partial<Record<keyof CreateCarRequest, string>>>({})

  useEffect(() => { loadClients(() => clientsApi.list()) }, [])

  function set(field: keyof CreateCarRequest) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const value = ['year', 'mileage_km'].includes(field) ? Number(e.target.value) : e.target.value
      setForm(current => ({ ...current, [field]: value }))
      setVe(current => ({ ...current, [field]: undefined }))
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    const errors: typeof ve = {}
    if (!form.client_id) errors.client_id = 'Обязательно'
    if (!form.vin.trim()) errors.vin = 'Обязательно'
    if (!form.make.trim()) errors.make = 'Обязательно'
    if (!form.model.trim()) errors.model = 'Обязательно'
    if (!form.license_plate.trim()) errors.license_plate = 'Обязательно'
    if (Object.keys(errors).length) { setVe(errors); return }

    const result = car
      ? await run(() => carsApi.update(car.id, form))
      : await run(() => carsApi.create(form))
    if (result) onSuccess(result)
  }

  const clientOptions = [
    { value: '', label: 'Выберите клиента...' },
    ...(clients ?? []).map(client => ({ value: client.id, label: `${client.full_name} - ${client.phone}` })),
  ]

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <Select label="Клиент" options={clientOptions} value={form.client_id} onChange={set('client_id')} error={ve.client_id} />
      <Input label="VIN" value={form.vin} onChange={set('vin')} error={ve.vin} placeholder="WBA3A5G59DNP26082" maxLength={17} className="font-mono uppercase" />
      <div className="grid grid-cols-2 gap-3">
        <Input label="Марка" value={form.make} onChange={set('make')} error={ve.make} placeholder="BMW" />
        <Input label="Модель" value={form.model} onChange={set('model')} error={ve.model} placeholder="M3" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Input label="Год" type="number" value={form.year} onChange={set('year')} min={1900} max={new Date().getFullYear() + 1} />
        <Input label="Пробег км" type="number" value={form.mileage_km} onChange={set('mileage_km')} min={0} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Input label="Госномер" value={form.license_plate} onChange={set('license_plate')} error={ve.license_plate} placeholder="A 001 AA 01" />
        <Input label="Цвет" value={form.color ?? ''} onChange={set('color')} placeholder="Черный" />
      </div>
      {error && <p className="text-xs text-[var(--red)]">{error}</p>}
      <div className="flex gap-2 pt-1">
        <Button type="submit" loading={loading} className="flex-1">{car ? 'Сохранить' : 'Добавить машину'}</Button>
        <Button type="button" variant="ghost" onClick={onClose}>Отмена</Button>
      </div>
    </form>
  )
}

function DeleteCarForm({ car, onSuccess, onClose }: {
  car: CarResponse
  onSuccess: (id: string) => void
  onClose: () => void
}) {
  const { loading, error, run } = useAsync<{ id: string }>()

  async function remove() {
    const result = await run(() => carsApi.delete(car.id))
    if (result) onSuccess(car.id)
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-[var(--text-2)]">
        Удалить машину <span className="font-semibold text-[var(--text-1)]">{car.make} {car.model}</span>?
      </p>
      {error && <p className="text-xs text-[var(--red)]">{error}</p>}
      <div className="flex gap-2 pt-1">
        <Button variant="danger" loading={loading} onClick={remove} className="flex-1">Удалить</Button>
        <Button variant="ghost" onClick={onClose}>Отмена</Button>
      </div>
    </div>
  )
}

export function CarsPage() {
  const { data: cars, loading, error, run } = useAsync<CarResponse[]>()
  const [showCreate, setShowCreate] = useState(false)
  const [editing, setEditing] = useState<CarResponse | null>(null)
  const [deleting, setDeleting] = useState<CarResponse | null>(null)
  const [list, setList] = useState<CarResponse[]>([])

  useEffect(() => { run(() => carsApi.list()) }, [])
  useEffect(() => { if (cars) setList(cars) }, [cars])

  function upsert(car: CarResponse) {
    setList(current => current.some(item => item.id === car.id)
      ? current.map(item => item.id === car.id ? car : item)
      : [car, ...current])
    setShowCreate(false)
    setEditing(null)
  }

  function onDeleted(id: string) {
    setList(current => current.filter(item => item.id !== id))
    setDeleting(null)
  }

  return (
    <>
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-1)] tracking-tight">Машины</h1>
          <p className="text-sm text-[var(--text-3)] mt-1">{list.length} всего</p>
        </div>
        <Button onClick={() => setShowCreate(true)}>+ Новая машина</Button>
      </div>

      {loading && <LoadingState />}
      {error && <ErrorState message={error} onRetry={() => run(() => carsApi.list())} />}
      {!loading && !error && list.length === 0 && (
        <EmptyState title="Машин пока нет" description="Добавьте машину клиента" action={<Button onClick={() => setShowCreate(true)}>+ Новая машина</Button>} />
      )}
      {!loading && list.length > 0 && (
        <div className="flex flex-col gap-3">
          {list.map(car => (
            <CarCard key={car.id} car={car} onEdit={setEditing} onDelete={setDeleting} />
          ))}
        </div>
      )}

      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Новая машина">
        <CarForm onSuccess={upsert} onClose={() => setShowCreate(false)} />
      </Modal>
      <Modal open={!!editing} onClose={() => setEditing(null)} title="Редактировать машину">
        {editing && <CarForm car={editing} onSuccess={upsert} onClose={() => setEditing(null)} />}
      </Modal>
      <Modal open={!!deleting} onClose={() => setDeleting(null)} title="Удалить машину">
        {deleting && <DeleteCarForm car={deleting} onSuccess={onDeleted} onClose={() => setDeleting(null)} />}
      </Modal>
    </>
  )
}
