import { ProtectedRoute } from '@/components/layout/ProtectedRoute'
import { AppShell } from '@/components/layout'
import { EmployeesPage } from '@/components/employees'

export const metadata = { title: 'Сотрудники — AutoService' }

export default function Page() {
  return (
    <ProtectedRoute>
      <AppShell>
        <EmployeesPage />
      </AppShell>
    </ProtectedRoute>
  )
}
