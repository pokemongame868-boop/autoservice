'use client'
import { useState, useCallback } from 'react'
import { ApiClientError }        from '@/services/api/base'

export interface AsyncState<T> {
  data:    T | null
  loading: boolean
  error:   string | null
}

export function useAsync<T>() {
  const [state, setState] = useState<AsyncState<T>>({
    data: null, loading: false, error: null,
  })

  const run = useCallback(async (fn: () => Promise<T>): Promise<T | null> => {
    setState(s => ({ ...s, loading: true, error: null }))
    try {
      const data = await fn()
      setState({ data, loading: false, error: null })
      return data
    } catch (e) {
      const msg = e instanceof ApiClientError ? e.error.message : 'Something went wrong'
      setState(s => ({ ...s, loading: false, error: msg }))
      return null
    }
  }, [])

  const reset = useCallback(() =>
    setState({ data: null, loading: false, error: null }), [])

  return { ...state, run, reset }
}
