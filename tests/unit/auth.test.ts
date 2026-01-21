/**
 * T040 [US2] Unit test for auth logic
 * Tests password hashing and JWT validation
 */
import { describe, it, expect, beforeEach } from 'vitest'
import { vi } from 'vitest'
import type { JWTPayload } from '@/lib/auth'

let hashPassword: (password: string) => Promise<string>
let verifyPassword: (password: string, hash: string) => Promise<boolean>
let generateToken: (payload: JWTPayload) => Promise<string>
let verifyToken: (token: string) => Promise<JWTPayload | null>

describe('Auth Logic Unit Tests', () => {
  beforeEach(async () => {
    // Set environment variable before importing auth module
    vi.stubEnv('JWT_SECRET', 'test-secret-key-for-unit-testing')

    // Dynamic import after setting environment variable
    const authModule = await import('@/lib/auth')
    hashPassword = authModule.hashPassword
    verifyPassword = authModule.verifyPassword
    generateToken = authModule.generateToken
    verifyToken = authModule.verifyToken
  })
  describe('hashPassword', () => {
    it('should hash a password with bcrypt', async () => {
      const password = 'testPassword123'
      const hash = await hashPassword(password)

      expect(hash).toBeDefined()
      expect(hash).not.toBe(password)
      expect(hash.length).toBeGreaterThan(20)
    })

    it('should generate different hashes for the same password', async () => {
      const password = 'testPassword123'
      const hash1 = await hashPassword(password)
      const hash2 = await hashPassword(password)

      expect(hash1).not.toBe(hash2)
    })

    it('should use bcrypt with 10 rounds (salt length)', async () => {
      const password = 'testPassword123'
      const hash = await hashPassword(password)

      // Bcrypt hashes start with $2b$ or $2a$ followed by cost parameter
      expect(hash).toMatch(/^\$2[ab]\$/)
      // Check for cost parameter of 10
      expect(hash).toMatch(/^\$2[ab]\$10\$/)
    })
  })

  describe('verifyPassword', () => {
    it('should return true for correct password', async () => {
      const password = 'testPassword123'
      const hash = await hashPassword(password)

      const isValid = await verifyPassword(password, hash)
      expect(isValid).toBe(true)
    })

    it('should return false for incorrect password', async () => {
      const password = 'testPassword123'
      const wrongPassword = 'wrongPassword456'
      const hash = await hashPassword(password)

      const isValid = await verifyPassword(wrongPassword, hash)
      expect(isValid).toBe(false)
    })

    it('should return false for empty password', async () => {
      const password = 'testPassword123'
      const hash = await hashPassword(password)

      const isValid = await verifyPassword('', hash)
      expect(isValid).toBe(false)
    })
  })

  describe('generateToken', () => {
    it('should generate a valid JWT token', async () => {
      const payload: JWTPayload = {
        userId: 'user-123',
        studentNo: '2021001',
        role: 'USER',
        nickname: 'Test User',
      }

      const token = await generateToken(payload)

      expect(token).toBeDefined()
      expect(typeof token).toBe('string')
      expect(token.length).toBeGreaterThan(50)

      // JWT format: header.payload.signature
      const parts = token.split('.')
      expect(parts).toHaveLength(3)
    })

    it('should include payload data in token', async () => {
      const payload: JWTPayload = {
        userId: 'user-123',
        studentNo: '2021001',
        role: 'USER',
        nickname: 'Test User',
      }

      const token = await generateToken(payload)
      const decoded = await verifyToken(token)

      expect(decoded).toBeDefined()
      expect(decoded?.userId).toBe(payload.userId)
      expect(decoded?.studentNo).toBe(payload.studentNo)
      expect(decoded?.role).toBe(payload.role)
      expect(decoded?.nickname).toBe(payload.nickname)
    })

    it('should work with optional nickname', async () => {
      const payload: JWTPayload = {
        userId: 'user-123',
        studentNo: '2021001',
        role: 'ADMIN',
      }

      const token = await generateToken(payload)
      const decoded = await verifyToken(token)

      expect(decoded?.userId).toBe(payload.userId)
      expect(decoded?.studentNo).toBe(payload.studentNo)
      expect(decoded?.role).toBe(payload.role)
      expect(decoded?.nickname).toBeUndefined()
    })

    it('should set expiration to 7 days', async () => {
      const payload: JWTPayload = {
        userId: 'user-123',
        studentNo: '2021001',
        role: 'USER',
      }

      const token = await generateToken(payload)

      // Decode the payload (base64url encoded)
      const payloadPart = token.split('.')[1]
      const decoded = JSON.parse(Buffer.from(payloadPart, 'base64url').toString())

      // Check exp exists and is approximately 7 days from now (within 1 second tolerance)
      expect(decoded.exp).toBeDefined()
      const now = Math.floor(Date.now() / 1000)
      const sevenDaysInSeconds = 7 * 24 * 60 * 60
      expect(decoded.exp).toBeGreaterThan(now + sevenDaysInSeconds - 1)
      expect(decoded.exp).toBeLessThan(now + sevenDaysInSeconds + 1)
    })
  })

  describe('verifyToken', () => {
    it('should decode a valid token', async () => {
      const payload: JWTPayload = {
        userId: 'user-123',
        studentNo: '2021001',
        role: 'USER',
        nickname: 'Test User',
      }

      const token = await generateToken(payload)
      const decoded = await verifyToken(token)

      expect(decoded).toBeDefined()
      expect(decoded?.userId).toBe(payload.userId)
      expect(decoded?.studentNo).toBe(payload.studentNo)
      expect(decoded?.role).toBe(payload.role)
      expect(decoded?.nickname).toBe(payload.nickname)
    })

    it('should return null for invalid token', async () => {
      const invalidToken = 'invalid.token.string'

      const decoded = await verifyToken(invalidToken)

      expect(decoded).toBeNull()
    })

    it('should return null for malformed token', async () => {
      const malformedToken = 'not-a-jwt'

      const decoded = await verifyToken(malformedToken)

      expect(decoded).toBeNull()
    })

    it('should return null for empty string', async () => {
      const decoded = await verifyToken('')

      expect(decoded).toBeNull()
    })

    it('should return null for tampered token', async () => {
      const payload: JWTPayload = {
        userId: 'user-123',
        studentNo: '2021001',
        role: 'USER',
      }

      const token = await generateToken(payload)

      // Tamper with the token by changing the last character
      const tamperedToken = token.slice(0, -1) + 'X'

      const decoded = await verifyToken(tamperedToken)

      expect(decoded).toBeNull()
    })
  })

  describe('Password Hashing and Verification Integration', () => {
    it('should hash and verify password correctly end-to-end', async () => {
      const password = 'SecurePassword123!'

      const hash = await hashPassword(password)
      const isValid = await verifyPassword(password, hash)

      expect(isValid).toBe(true)
    })

    it('should handle unicode characters in password', async () => {
      const password = '密码测试123'

      const hash = await hashPassword(password)
      const isValid = await verifyPassword(password, hash)

      expect(isValid).toBe(true)
    })

    it('should handle long passwords', async () => {
      const password = 'a'.repeat(100)

      const hash = await hashPassword(password)
      const isValid = await verifyPassword(password, hash)

      expect(isValid).toBe(true)
    })
  })

  describe('JWT Token Round-trip', () => {
    it('should generate and verify token correctly end-to-end', async () => {
      const originalPayload: JWTPayload = {
        userId: 'test-user-id',
        studentNo: '2021999',
        role: 'ADMIN',
        nickname: 'Admin User',
      }

      const token = await generateToken(originalPayload)
      const decodedPayload = await verifyToken(token)

      // JWT adds iat and exp fields, so we match our original fields
      expect(decodedPayload).toBeDefined()
      expect(decodedPayload?.userId).toBe(originalPayload.userId)
      expect(decodedPayload?.studentNo).toBe(originalPayload.studentNo)
      expect(decodedPayload?.role).toBe(originalPayload.role)
      expect(decodedPayload?.nickname).toBe(originalPayload.nickname)
    })
  })
})
