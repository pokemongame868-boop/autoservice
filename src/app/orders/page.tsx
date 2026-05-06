import { ProtectedRoute } from '@/components/layout/ProtectedRoute'
import { AppShell } from '@/components/layout'
import { OrdersPage } from '@/components/orders'

export const metadata = { title: 'Заказы — AutoService' }

export default function Page() {
  return (
    <ProtectedRoute>
      <AppShell>
        <OrdersPage />
      </AppShell>
    </ProtectedRoute>
  )
}
