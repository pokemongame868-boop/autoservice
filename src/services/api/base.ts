// =============================================================================
// API client base — wraps fetch, handles errors uniformly
// =============================================================================

import { ApiError } from '@/types/dto'

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? ''

export class ApiClientError extends Error {
  constructor(
    public readonly status: number,
    public readonly error:  ApiError,
  ) {
    super(error.message)
    this.name = 'ApiClientError'
  }
}

async function request<T>(
  path:    string,
  options: RequestInit = {},
): Promise<T> {
  const res = await fetch(`${BASE_URL}/api${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  })

  const json = await res.json()

  if (!res.ok) {
    throw new ApiClientError(res.status, json.error)
  }

  return json.data as T
}

export const apiClient = {
  get:   <T>(path: string) =>
    request<T>(path),

  post:  <T>(path: string, body: unknown) =>
    request<T>(path, { method: 'POST', body: JSON.stringify(body) }),

  patch: <T>(path: string, body: unknown) =>
    request<T>(path, { method: 'PATCH', body: JSON.stringify(body) }),

  delete: <T>(path: string) =>
    request<T>(path, { method: 'DELETE' }),
}
