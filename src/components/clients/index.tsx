'use client'
import { useEffect, useState } from 'react'
import { clientsApi }          from '@/services/api'
import { ClientResponse, CreateClientRequest } from '@/types/dto'
import { useAsync }            from '@/hooks/useAsync'
import {
  Button, Input, Textarea, Card, Modal,
  LoadingState, ErrorState, EmptyState,
} from '@/components/ui'

// --------------- Client card -------------------------------------------------

function ClientCard({ client, onEdit, onDelete }: {
  client: ClientResponse
  onEdit: (client: ClientResponse) => void
  onDelete: (client: ClientResponse) => void
}) {
  return (
    <Card className="flex items-start justify-between gap-4">
      <div className="min-w-0">
        <p className="font-medium text-[var(--text-1)] truncate">{client.full_name}</p>
        <p className="text-sm text-[var(--text-3)] mt-0.5">{client.phone}</p>
        {client.email && <p className="text-xs text-[var(--text-3)]">{client.email}</p>}
        {client.address && <p className="text-xs text-[var(--text-3)] mt-1 truncate">{client.address}</p>}
      </div>
      <div className="shrink-0 flex flex-col items-end gap-2">
        <time className="text-xs text-[var(--text-3)]">
          {new Date(client.created_at).toLocaleDateString()}
        </time>
        <div className="flex gap-2">
          <Button size="sm" variant="ghost" onClick={() => onEdit(client)}>Редактировать</Button>
          <Button size="sm" variant="danger" onClick={() => onDelete(client)}>Удалить</Button>
        </div>
      </div>
    </Card>
  )
}

// --------------- Create form -------------------------------------------------

function CreateClientForm({ onSuccess, onClose }: {
  onSuccess: (c: ClientResponse) => void
  onClose:   () => void
}) {
  const { loading, error, run } = useAsync<ClientResponse>()
  const [form, setForm] = useState<CreateClientRequest>({
    full_name: '', phone: '', email: '', address: '', notes: '',
  })
  const [validationError, setValidationError] = useState<Partial<Record<keyof CreateClientRequest, string>>>({})

  function set(field: keyof CreateClientRequest) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setForm(f => ({ ...f, [field]: e.target.value }))
      setValidationError(v => ({ ...v, [field]: undefined }))
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    const errors: typeof validationError = {}
    if (!form.full_name.trim()) errors.full_name = 'Обязательно'
    if (!form.phone.trim())     errors.phone     = 'Обязательно'
    if (Object.keys(errors).length) { setValidationError(errors); return }

    const result = await run(() => clientsApi.create({
      full_name: form.full_name.trim(),
      phone:     form.phone.trim(),
      email:     form.email?.trim()   || undefined,
      address:   form.address?.trim() || undefined,
      notes:     form.notes?.trim()   || undefined,
    }))
    if (result) onSuccess(result)
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <Input label="ФИО" value={form.full_name} onChange={set('full_name')} error={validationError.full_name} placeholder="Иван Петров" />
      <Input label="Телефон"     value={form.phone}     onChange={set('phone')}     error={validationError.phone}     placeholder="+7 700 000 0000" />
      <Input label="Email"     value={form.email}     onChange={set('email')}     type="email" placeholder="jane@example.com" />
      <Input label="Адрес"   value={form.address}   onChange={set('address')}   placeholder="Адрес клиента" />
      <Textarea label="Заметки"  value={form.notes}     onChange={set('notes')}     placeholder="Дополнительная информация..." />
      {error && <p className="text-xs text-[var(--red)]">{error}</p>}
      <div className="flex gap-2 pt-1">
        <Button type="submit" loading={loading} className="flex-1">Создать клиента</Button>
        <Button type="button" variant="ghost" onClick={onClose}>Отмена</Button>
      </div>
    </form>
  )
}

function EditClientForm({ client, onSuccess, onClose }: {
  client:    ClientResponse
  onSuccess: (c: ClientResponse) => void
  onClose:   () => void
}) {
  const { loading, error, run } = useAsync<ClientResponse>()
  const [form, setForm] = useState<CreateClientRequest>({
    full_name: client.full_name,
    phone:     client.phone,
    email:     client.email ?? '',
    address:   client.address ?? '',
    notes:     client.notes ?? '',
  })
  const [validationError, setValidationError] = useState<Partial<Record<keyof CreateClientRequest, string>>>({})

  function set(field: keyof CreateClientRequest) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setForm(f => ({ ...f, [field]: e.target.value }))
      setValidationError(v => ({ ...v, [field]: undefined }))
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    const errors: typeof validationError = {}
    if (!form.full_name.trim()) errors.full_name = 'Обязательно'
    if (!form.phone.trim())     errors.phone     = 'Обязательно'
    if (Object.keys(errors).length) { setValidationError(errors); return }

    const result = await run(() => clientsApi.update(client.id, {
      full_name: form.full_name.trim(),
      phone:     form.phone.trim(),
      email:     form.email?.trim()   || undefined,
      address:   form.address?.trim() || undefined,
      notes:     form.notes?.trim()   || undefined,
    }))
    if (result) onSuccess(result)
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <Input label="ФИО" value={form.full_name} onChange={set('full_name')} error={validationError.full_name} />
      <Input label="Телефон"     value={form.phone}     onChange={set('phone')}     error={validationError.phone} />
      <Input label="Email"     value={form.email}     onChange={set('email')}     type="email" />
      <Input label="Адрес"   value={form.address}   onChange={set('address')} />
      <Textarea label="Заметки"  value={form.notes}     onChange={set('notes')} />
      {error && <p className="text-xs text-[var(--red)]">{error}</p>}
      <div className="flex gap-2 pt-1">
        <Button type="submit" loading={loading} className="flex-1">Сохранить</Button>
        <Button type="button" variant="ghost" onClick={onClose}>Отмена</Button>
      </div>
    </form>
  )
}

function DeleteClientForm({ client, onSuccess, onClose }: {
  client:    ClientResponse
  onSuccess: (id: string) => void
  onClose:   () => void
}) {
  const { loading, error, run } = useAsync<{ id: string }>()

  async function remove() {
    const result = await run(() => clientsApi.delete(client.id))
    if (result) onSuccess(client.id)
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-[var(--text-2)]">
        Удалить клиента <span className="font-semibold text-[var(--text-1)]">{client.full_name}</span>?
      </p>
      {error && <p className="text-xs text-[var(--red)]">{error}</p>}
      <div className="flex gap-2 pt-1">
        <Button variant="danger" loading={loading} onClick={remove} className="flex-1">Удалить</Button>
        <Button variant="ghost" onClick={onClose}>Отмена</Button>
      </div>
    </div>
  )
}

// --------------- ClientsPage -------------------------------------------------

export function ClientsPage() {
  const { data: clients, loading, error, run } = useAsync<ClientResponse[]>()
  const [showCreate, setShowCreate] = useState(false)
  const [editing, setEditing] = useState<ClientResponse | null>(null)
  const [deleting, setDeleting] = useState<ClientResponse | null>(null)
  const [list, setList] = useState<ClientResponse[]>([])

  useEffect(() => { run(() => clientsApi.list()) }, [])
  useEffect(() => { if (clients) setList(clients) }, [clients])

  function onCreated(c: ClientResponse) {
    setList(l => [c, ...l])
    setShowCreate(false)
  }

  function onEdited(c: ClientResponse) {
    setList(l => l.map(x => x.id === c.id ? c : x))
    setEditing(null)
  }

  function onDeleted(id: string) {
    setList(l => l.filter(x => x.id !== id))
    setDeleting(null)
  }

  return (
    <>
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-1)] tracking-tight">Клиенты</h1>
          <p className="text-sm text-[var(--text-3)] mt-1">{list.length} всего</p>
        </div>
        <Button onClick={() => setShowCreate(true)}>+ Новый клиент</Button>
      </div>

      {loading && <LoadingState />}
      {error   && <ErrorState message={error} onRetry={() => run(() => clientsApi.list())} />}
      {!loading && !error && list.length === 0 && (
        <EmptyState
          title="Клиентов пока нет"
          description="Добавьте первого клиента"
          action={<Button onClick={() => setShowCreate(true)}>+ Новый клиент</Button>}
        />
      )}
      {!loading && list.length > 0 && (
        <div className="flex flex-col gap-3">
          {list.map(c => (
            <ClientCard
              key={c.id}
              client={c}
              onEdit={setEditing}
              onDelete={setDeleting}
            />
          ))}
        </div>
      )}

      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Новый клиент">
        <CreateClientForm onSuccess={onCreated} onClose={() => setShowCreate(false)} />
      </Modal>
      <Modal open={!!editing} onClose={() => setEditing(null)} title="Редактировать клиента">
        {editing && <EditClientForm client={editing} onSuccess={onEdited} onClose={() => setEditing(null)} />}
      </Modal>
      <Modal open={!!deleting} onClose={() => setDeleting(null)} title="Удалить клиента">
        {deleting && <DeleteClientForm client={deleting} onSuccess={onDeleted} onClose={() => setDeleting(null)} />}
      </Modal>
    </>
  )
}
