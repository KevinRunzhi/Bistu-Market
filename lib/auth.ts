import { SignJWT, jwtVerify } from 'jose'
import bcrypt from 'bcryptjs'
import { unauthorizedError, notFoundError } from './errors'

// JWT Configuration - use function to get secret dynamically
function getJwtSecret(): Uint8Array {
  return new TextEncoder().encode(
    process.env.JWT_SECRET || 'fallback-secret-key-change-in-production'
  )
}

export interface JWTPayload {
  userId: string
  studentNo: string
  role: 'USER' | 'ADMIN'
  nickname?: string
}

/**
 * Generate JWT token for authenticated user
 */
export async function generateToken(payload: JWTPayload): Promise<string> {
  const token = await new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(getJwtSecret())

  return token
}

/**
 * Verify and decode JWT token
 */
export async function verifyToken(token: string): Promise<JWTPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret())
    return payload as unknown as JWTPayload
  } catch {
    return null
  }
}

/**
 * Hash password using bcrypt
 */
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10)
}

/**
 * Verify password against hash
 */
export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash)
}

// Re-export error functions for convenience
export { unauthorizedError, notFoundError } from './errors'
