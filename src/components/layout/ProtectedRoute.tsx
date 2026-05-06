'use client'
import { useEffect }    from 'react'
import { useRouter }    from 'next/navigation'
import { useAuth }      from '@/hooks/useAuth'
import { LoadingState } from '@/components/ui'

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && !user) router.replace('/login')
  }, [user, loading, router])

  if (loading) return <LoadingState message="Проверка входа..." />
  if (!user)   return null

  return <>{children}</>
}
