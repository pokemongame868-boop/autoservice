'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import { Button, Input } from '@/components/ui'

export default function LoginPage() {
  const { user, loading, signIn } = useAuth()
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!loading && user) router.replace('/dashboard')
  }, [user, loading, router])

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setBusy(true)
    const { error: authError } = await signIn(email, password)
    if (authError) {
      setError(authError.message)
      setBusy(false)
    }
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[var(--accent)]/10 mb-4">
            <span className="text-xl text-[var(--accent)]">▣</span>
          </div>
          <h1 className="text-xl font-bold tracking-tight text-[var(--text-1)]">AutoService</h1>
          <p className="text-sm text-[var(--text-3)] mt-1">Вход в систему автосервиса</p>
        </div>

        <form
          onSubmit={submit}
          className="bg-[var(--surface-1)] border border-[var(--border)] rounded-2xl p-6 flex flex-col gap-4 shadow-xl shadow-black/20"
        >
          <Input
            label="Email"
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
            autoComplete="email"
          />
          <Input
            label="Пароль"
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="••••••••"
            required
            autoComplete="current-password"
          />
          {error && (
            <p className="text-xs text-[var(--red)] bg-[var(--red)]/8 border border-[var(--red)]/20 rounded-lg px-3 py-2">
              {error}
            </p>
          )}
          <Button type="submit" loading={busy} className="w-full mt-1">
            Войти
          </Button>
        </form>
      </div>
    </div>
  )
}
