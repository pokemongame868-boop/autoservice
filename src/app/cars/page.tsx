import { ProtectedRoute } from '@/components/layout/ProtectedRoute'
import { AppShell } from '@/components/layout'
import { CarsPage } from '@/components/cars'

export const metadata = { title: 'Машины — AutoService' }

export default function Page() {
  return (
    <ProtectedRoute>
      <AppShell>
        <CarsPage />
      </AppShell>
    </ProtectedRoute>
  )
}
