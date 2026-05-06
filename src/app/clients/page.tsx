import { ProtectedRoute } from '@/components/layout/ProtectedRoute'
import { AppShell } from '@/components/layout'
import { ClientsPage } from '@/components/clients'

export const metadata = { title: 'Клиенты — AutoService' }

export default function Page() {
  return (
    <ProtectedRoute>
      <AppShell>
        <ClientsPage />
      </AppShell>
    </ProtectedRoute>
  )
}
