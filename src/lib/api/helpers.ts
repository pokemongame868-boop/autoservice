// =============================================================================
// API helpers — HTTP layer utilities
// No business logic. Error→HTTP status mapping only.
// =============================================================================

import { NextResponse }         from 'next/server'
import { DomainError, DomainErrorCode } from '@/lib/types/domain'

// Map domain error codes → HTTP status codes
const STATUS_MAP: Record<DomainErrorCode, number> = {
  CLIENT_CAR_MISMATCH:         422,
  INVALID_STATUS_TRANSITION:   422,
  MISSING_EMPLOYEE:            422,
  NO_ORDER_ITEMS:              422,
  ORDER_FINALIZED:             422,
  SERVICE_INACTIVE:            422,
  PART_INACTIVE:               422,
  NOT_FOUND:                   404,
  VALIDATION_ERROR:            400,
}

export function ok<T>(data: T, status = 200) {
  return NextResponse.json({ data }, { status })
}

export function created<T>(data: T) {
  return ok(data, 201)
}

export function handleError(error: unknown): NextResponse {
  if (error instanceof DomainError) {
    const status = STATUS_MAP[error.code] ?? 500
    return NextResponse.json(
      {
        error: {
          code:    error.code,
          message: error.message,
          context: error.context ?? null,
        },
      },
      { status },
    )
  }

  // Supabase unique violation (duplicate phone / VIN / plate)
  if (
    typeof error === 'object' && error !== null &&
    'code' in error && (error as { code: string }).code === '23505'
  ) {
    return NextResponse.json(
      { error: { code: 'VALIDATION_ERROR', message: 'Unique constraint violation' } },
      { status: 400 },
    )
  }

  if (
    typeof error === 'object' && error !== null &&
    'code' in error && (error as { code: string }).code === '23503'
  ) {
    return NextResponse.json(
      {
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Cannot delete this record because it is used by another record',
        },
      },
      { status: 400 },
    )
  }

  console.error('[API] Unhandled error', error)
  return NextResponse.json(
    { error: { code: 'INTERNAL_ERROR', message: 'Internal server error' } },
    { status: 500 },
  )
}
