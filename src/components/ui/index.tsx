'use client'
import React from 'react'

// --------------- Button ------------------------------------------------------

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'ghost' | 'danger'
  size?:    'sm' | 'md'
  loading?: boolean
}

export function Button({
  variant = 'primary', size = 'md', loading, children, disabled, className = '', ...rest
}: ButtonProps) {
  const base = 'inline-flex items-center justify-center font-medium rounded-lg transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none'
  const variants = {
    primary: 'bg-[var(--accent)] text-[var(--bg)] hover:opacity-90 focus-visible:ring-[var(--accent)]',
    ghost:   'border border-[var(--border)] text-[var(--text-2)] hover:bg-[var(--surface-2)] focus-visible:ring-[var(--border)]',
    danger:  'bg-[var(--red)] text-white hover:opacity-90 focus-visible:ring-[var(--red)]',
  }
  const sizes = { sm: 'px-3 py-1.5 text-sm gap-1.5', md: 'px-4 py-2 text-sm gap-2' }

  return (
    <button
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      disabled={disabled || loading}
      {...rest}
    >
      {loading && <Spinner size={14} />}
      {children}
    </button>
  )
}

// --------------- Input -------------------------------------------------------

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
}

export function Input({ label, error, className = '', id, ...rest }: InputProps) {
  const inputId = id ?? label?.toLowerCase().replace(/\s/g, '-')
  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label htmlFor={inputId} className="text-xs font-medium text-[var(--text-2)] uppercase tracking-wider">
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={`w-full bg-[var(--surface-2)] border rounded-lg px-3 py-2 text-sm text-[var(--text-1)] placeholder:text-[var(--text-3)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)] transition-all ${error ? 'border-[var(--red)]' : 'border-[var(--border)]'} ${className}`}
        {...rest}
      />
      {error && <p className="text-xs text-[var(--red)]">{error}</p>}
    </div>
  )
}

// --------------- Textarea ----------------------------------------------------

export function Textarea({ label, error, className = '', id, ...rest }: InputProps & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const inputId = id ?? label?.toLowerCase().replace(/\s/g, '-')
  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label htmlFor={inputId} className="text-xs font-medium text-[var(--text-2)] uppercase tracking-wider">
          {label}
        </label>
      )}
      <textarea
        id={inputId}
        rows={3}
        className={`w-full bg-[var(--surface-2)] border rounded-lg px-3 py-2 text-sm text-[var(--text-1)] placeholder:text-[var(--text-3)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)] transition-all resize-none ${error ? 'border-[var(--red)]' : 'border-[var(--border)]'} ${className}`}
        {...(rest as React.TextareaHTMLAttributes<HTMLTextAreaElement>)}
      />
    </div>
  )
}

// --------------- Select ------------------------------------------------------

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  error?: string
  options: { value: string; label: string }[]
}

export function Select({ label, error, options, className = '', id, ...rest }: SelectProps) {
  const inputId = id ?? label?.toLowerCase().replace(/\s/g, '-')
  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label htmlFor={inputId} className="text-xs font-medium text-[var(--text-2)] uppercase tracking-wider">
          {label}
        </label>
      )}
      <select
        id={inputId}
        className={`w-full bg-[var(--surface-2)] border rounded-lg px-3 py-2 text-sm text-[var(--text-1)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)] transition-all ${error ? 'border-[var(--red)]' : 'border-[var(--border)]'} ${className}`}
        {...rest}
      >
        {options.map(o => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
      {error && <p className="text-xs text-[var(--red)]">{error}</p>}
    </div>
  )
}

// --------------- Badge -------------------------------------------------------

type BadgeVariant = 'default' | 'created' | 'in_progress' | 'completed' | 'cancelled'

export function Badge({ children, variant = 'default' }: { children: React.ReactNode; variant?: BadgeVariant }) {
  const styles: Record<BadgeVariant, string> = {
    default:     'bg-[var(--surface-2)] text-[var(--text-2)]',
    created:     'bg-blue-500/10 text-blue-400',
    in_progress: 'bg-amber-500/10 text-amber-400',
    completed:   'bg-emerald-500/10 text-emerald-400',
    cancelled:   'bg-red-500/10 text-red-400',
  }
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium ${styles[variant]}`}>
      {children}
    </span>
  )
}

// --------------- Spinner -----------------------------------------------------

export function Spinner({ size = 20 }: { size?: number }) {
  return (
    <svg
      width={size} height={size}
      viewBox="0 0 24 24" fill="none"
      className="animate-spin text-[var(--accent)]"
    >
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" strokeOpacity="0.2"/>
      <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  )
}

// --------------- Loading state -----------------------------------------------

export function LoadingState({ message = 'Loading...' }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3 text-[var(--text-3)]">
      <Spinner size={28} />
      <p className="text-sm">{message}</p>
    </div>
  )
}

// --------------- Empty state -------------------------------------------------

export function EmptyState({ title, description, action }: {
  title:       string
  description: string
  action?:     React.ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
      <div className="w-12 h-12 rounded-2xl bg-[var(--surface-2)] border border-[var(--border)] flex items-center justify-center">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--text-3)" strokeWidth="1.5">
          <rect x="3" y="3" width="18" height="18" rx="3"/>
          <path d="M9 12h6M12 9v6"/>
        </svg>
      </div>
      <div>
        <p className="font-medium text-[var(--text-1)]">{title}</p>
        <p className="text-sm text-[var(--text-3)] mt-1">{description}</p>
      </div>
      {action}
    </div>
  )
}

// --------------- Error state -------------------------------------------------

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3 text-center">
      <div className="w-10 h-10 rounded-xl bg-[var(--red)]/10 flex items-center justify-center">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--red)" strokeWidth="2">
          <circle cx="12" cy="12" r="10"/>
          <path d="M12 8v4M12 16h.01"/>
        </svg>
      </div>
      <div>
        <p className="font-medium text-[var(--text-1)]">Error</p>
        <p className="text-sm text-[var(--text-3)] mt-1 max-w-xs">{message}</p>
      </div>
      {onRetry && <Button variant="ghost" size="sm" onClick={onRetry}>Retry</Button>}
    </div>
  )
}

// --------------- Card --------------------------------------------------------

export function Card({ children, className = '', ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={`bg-[var(--surface-1)] border border-[var(--border)] rounded-xl p-5 ${className}`} {...rest}>
      {children}
    </div>
  )
}

// --------------- Modal -------------------------------------------------------

export function Modal({ open, onClose, title, children }: {
  open:     boolean
  onClose:  () => void
  title:    string
  children: React.ReactNode
}) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose}/>
      <div className="relative z-10 w-full max-w-md bg-[var(--surface-1)] border border-[var(--border)] rounded-2xl shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border)]">
          <h2 className="font-semibold text-[var(--text-1)]">{title}</h2>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-[var(--text-3)] hover:bg-[var(--surface-2)] transition-colors"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M18 6 6 18M6 6l12 12"/>
            </svg>
          </button>
        </div>
        <div className="px-6 py-5">{children}</div>
      </div>
    </div>
  )
}
