import { ProtectedRoute } from '@/components/layout/ProtectedRoute'
import { AppShell } from '@/components/layout'
import { FaqPage } from '@/components/faq'

export const metadata = { title: 'FAQ — AutoService' }

export default function Page() {
  return (
    <ProtectedRoute>
      <AppShell>
        <FaqPage />
      </AppShell>
    </ProtectedRoute>
  )
}
