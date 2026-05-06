'use client'
import { useEffect, useState } from 'react'
import { employeesApi } from '@/services/api'
import {
  CreateEmployeeRequest,
  EmployeeResponse,
  EmployeeRole,
} from '@/types/dto'
import { useAsync } from '@/hooks/useAsync'
import {
  Button, Input, Select, Card, Modal,
  LoadingState, ErrorState, EmptyState,
} from '@/components/ui'

const ROLE_LABELS: Record<EmployeeRole, string> = {
  admin: 'Администратор',
  mechanic: 'Механик',
  manager: 'Менеджер',
  receptionist: 'Приемщик',
}

const roleOptions = [
  { value: 'mechanic', label: 'Механик' },
  { value: 'receptionist', label: 'Приемщик' },
  { value: 'manager', label: 'Менеджер' },
  { value: 'admin', label: 'Администратор' },
]

function EmployeeForm({ employee, onSuccess, onClose }: {
  employee?: EmployeeResponse
  onSuccess: (employee: EmployeeResponse) => void
  onClose: () => void
}) {
  const { loading, error, run } = useAsync<EmployeeResponse>()
  const [form, setForm] = useState<CreateEmployeeRequest>({
    full_name: employee?.full_name ?? '',
    phone: employee?.phone ?? '',
    role: employee?.role ?? 'mechanic',
    hire_date: employee?.hire_date ?? new Date().toISOString().slice(0, 10),
    is_active: employee?.is_active ?? true,
  })
  const [ve, setVe] = useState<Partial<Record<keyof CreateEmployeeRequest, string>>>({})

  function set(field: keyof CreateEmployeeRequest) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const value = field === 'is_active'
        ? e.target.value === 'true'
        : e.target.value
      setForm(f => ({ ...f, [field]: value }))
      setVe(v => ({ ...v, [field]: undefined }))
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    const errors: typeof ve = {}
    if (!form.full_name.trim()) errors.full_name = 'Обязательно'
    if (!form.phone.trim()) errors.phone = 'Обязательно'
    if (Object.keys(errors).length) { setVe(errors); return }

    const payload = {
      ...form,
      full_name: form.full_name.trim(),
      phone: form.phone.trim(),
    }
    const result = employee
      ? await run(() => employeesApi.update(employee.id, payload))
      : await run(() => employeesApi.create(payload))
    if (result) onSuccess(result)
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <Input label="ФИО" value={form.full_name} onChange={set('full_name')} error={ve.full_name} />
      <Input label="Телефон" value={form.phone} onChange={set('phone')} error={ve.phone} />
      <Select label="Роль" value={form.role} onChange={set('role')} options={roleOptions} />
      <Input label="Дата найма" type="date" value={form.hire_date} onChange={set('hire_date')} />
      <Select
        label="Статус"
        value={String(form.is_active)}
        onChange={set('is_active')}
        options={[
          { value: 'true', label: 'Активен' },
          { value: 'false', label: 'Неактивен' },
        ]}
      />
      {error && <p className="text-xs text-[var(--red)]">{error}</p>}
      <div className="flex gap-2 pt-1">
        <Button type="submit" loading={loading} className="flex-1">
          {employee ? 'Сохранить' : 'Добавить'}
        </Button>
        <Button type="button" variant="ghost" onClick={onClose}>Отмена</Button>
      </div>
    </form>
  )
}

function DeleteEmployee({ employee, onSuccess, onClose }: {
  employee: EmployeeResponse
  onSuccess: (id: string) => void
  onClose: () => void
}) {
  const { loading, error, run } = useAsync<{ id: string }>()

  async function remove() {
    const result = await run(() => employeesApi.delete(employee.id))
    if (result) onSuccess(employee.id)
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-[var(--text-2)]">
        Удалить сотрудника <span className="font-semibold text-[var(--text-1)]">{employee.full_name}</span>?
      </p>
      {error && <p className="text-xs text-[var(--red)]">{error}</p>}
      <div className="flex gap-2">
        <Button variant="danger" loading={loading} onClick={remove} className="flex-1">Удалить</Button>
        <Button variant="ghost" onClick={onClose}>Отмена</Button>
      </div>
    </div>
  )
}

export function EmployeesPage() {
  const { data, loading, error, run } = useAsync<EmployeeResponse[]>()
  const [list, setList] = useState<EmployeeResponse[]>([])
  const [creating, setCreating] = useState(false)
  const [editing, setEditing] = useState<EmployeeResponse | null>(null)
  const [deleting, setDeleting] = useState<EmployeeResponse | null>(null)

  useEffect(() => { run(() => employeesApi.list()) }, [])
  useEffect(() => { if (data) setList(data) }, [data])

  function upsert(employee: EmployeeResponse) {
    setList(l => l.some(x => x.id === employee.id)
      ? l.map(x => x.id === employee.id ? employee : x)
      : [employee, ...l])
    setCreating(false)
    setEditing(null)
  }

  function remove(id: string) {
    setList(l => l.filter(x => x.id !== id))
    setDeleting(null)
  }

  return (
    <>
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-1)] tracking-tight">Сотрудники</h1>
          <p className="text-sm text-[var(--text-3)] mt-1">{list.length} всего</p>
        </div>
        <Button onClick={() => setCreating(true)}>+ Новый сотрудник</Button>
      </div>

      {loading && <LoadingState />}
      {error && <ErrorState message={error} onRetry={() => run(() => employeesApi.list())} />}
      {!loading && !error && list.length === 0 && (
        <EmptyState title="Нет сотрудников" description="Добавьте мастера или приемщика" action={<Button onClick={() => setCreating(true)}>+ Новый сотрудник</Button>} />
      )}
      {!loading && list.length > 0 && (
        <div className="flex flex-col gap-3">
          {list.map(employee => (
            <Card key={employee.id} className="flex items-start justify-between gap-4">
              <div>
                <p className="font-medium text-[var(--text-1)]">{employee.full_name}</p>
                <p className="text-sm text-[var(--text-3)] mt-0.5">{employee.phone}</p>
                <p className="text-xs text-[var(--text-3)] mt-1">
                  {ROLE_LABELS[employee.role]} · {employee.is_active ? 'активен' : 'неактивен'}
                </p>
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="ghost" onClick={() => setEditing(employee)}>Редактировать</Button>
                <Button size="sm" variant="danger" onClick={() => setDeleting(employee)}>Удалить</Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal open={creating} onClose={() => setCreating(false)} title="Новый сотрудник">
        <EmployeeForm onSuccess={upsert} onClose={() => setCreating(false)} />
      </Modal>
      <Modal open={!!editing} onClose={() => setEditing(null)} title="Редактировать сотрудника">
        {editing && <EmployeeForm employee={editing} onSuccess={upsert} onClose={() => setEditing(null)} />}
      </Modal>
      <Modal open={!!deleting} onClose={() => setDeleting(null)} title="Удалить сотрудника">
        {deleting && <DeleteEmployee employee={deleting} onSuccess={remove} onClose={() => setDeleting(null)} />}
      </Modal>
    </>
  )
}
