// GET /api/services — list all active services

import { createServerClient } from '@/lib/supabase/client'
import { ok, handleError }    from '@/lib/api/helpers'

export async function GET() {
  try {
    const db = createServerClient()
    const { data, error } = await db
      .from('services')
      .select('*')
      .eq('is_active', true)
      .order('name')

    if (error) throw error
    return ok(data)
  } catch (e) {
    return handleError(e)
  }
}
