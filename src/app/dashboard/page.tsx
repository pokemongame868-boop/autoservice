import { ProtectedRoute } from '@/components/layout/ProtectedRoute'
import { AppShell } from '@/components/layout'
import { DashboardPage } from '@/components/dashboard'

export const metadata = { title: 'Главная — AutoService' }

export default function Page() {
  return (
    <ProtectedRoute>
      <AppShell>
        <DashboardPage />
      </AppShell>
    </ProtectedRoute>
  )
}
