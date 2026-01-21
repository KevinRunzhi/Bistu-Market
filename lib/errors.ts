import { NextResponse } from 'next/server'

export class ApiError extends Error {
  constructor(
    public statusCode: number,
    public message: string,
    public details?: Record<string, string[]>
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

export function errorResponse(error: ApiError) {
  return NextResponse.json(
    {
      error: error.message,
      details: error.details,
    },
    { status: error.statusCode }
  )
}

export function validationError(details: Record<string, string[]>) {
  return new ApiError(400, 'Validation failed', details)
}

export function unauthorizedError(message = 'Unauthorized') {
  return new ApiError(401, message)
}

export function forbiddenError(message = 'Forbidden') {
  return new ApiError(403, message)
}

export function notFoundError(message = 'Not found') {
  return new ApiError(404, message)
}

export function conflictError(message = 'Conflict') {
  return new ApiError(409, message)
}

export function internalError(message = 'Internal server error') {
  return new ApiError(500, message)
}

// Re-export for convenience
export { unauthorizedError as UnauthorizedError, notFoundError as NotFoundError } from './errors'
