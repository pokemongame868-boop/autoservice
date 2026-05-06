import { createClient } from '@supabase/supabase-js'

// Server-side client — uses service role key, bypasses RLS only when explicitly needed.
// Default client respects RLS.
export function createServerClient() {
  const url  = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const key  = process.env.SUPABASE_SERVICE_ROLE_KEY!
  return createClient(url, key, {
    auth: { persistSession: false },
  })
}

// Browser / edge client — anon key, full RLS enforcement.
export function createAnonClient() {
  const url  = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const key  = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  return createClient(url, key)
}

export type SupabaseClient = ReturnType<typeof createServerClient>
