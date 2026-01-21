/**
 * T041 [US2] Integration test for POST /api/auth/register
 * T042 [US2] Integration test for POST /api/auth/login
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { POST as registerPOST } from '@/app/api/auth/register/route'
import { POST as loginPOST } from '@/app/api/auth/login/route'
import { POST as logoutPOST } from '@/app/api/auth/logout/route'
import { prisma } from '@/lib/prisma'
import { hashPassword } from '@/lib/auth'

describe('Auth API Integration Tests', () => {
  let testStudentNo: string

  beforeEach(async () => {
    // Generate unique student number for each test
    testStudentNo = `TEST${Date.now()}`
  })

  afterEach(async () => {
    // Clean up test users
    await prisma.user.deleteMany({
      where: { studentNo: { startsWith: 'TEST' } }
    })
  })

  describe('POST /api/auth/register', () => {
    it('should register a new user successfully', async () => {
      const requestBody = {
        studentNo: testStudentNo,
        password: 'password123',
        nickname: 'Test User'
      }

      const request = new Request('http://localhost:3000/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      })

      const response = await registerPOST(request as any)
      const data = await response.json()

      expect(response.status).toBe(201)
      expect(data.user).toBeDefined()
      expect(data.user.studentNo).toBe(testStudentNo)
      expect(data.user.nickname).toBe('Test User')
      expect(data.user.role).toBe('USER')
      expect(data.user.passwordHash).toBeUndefined()
      expect(data.user.id).toBeDefined()
    })

    it('should reject registration with existing student number', async () => {
      const requestBody = {
        studentNo: testStudentNo,
        password: 'password123',
      }

      // First registration
      const request1 = new Request('http://localhost:3000/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
      })
      await registerPOST(request1 as any)

      // Second registration with same student number
      const request2 = new Request('http://localhost:3000/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
      })
      const response = await registerPOST(request2 as any)
      const data = await response.json()

      expect(response.status).toBe(409)
      expect(data.error).toContain('已被注册')
    })

    it('should reject registration with short password', async () => {
      const requestBody = {
        studentNo: testStudentNo,
        password: 'short',
      }

      const request = new Request('http://localhost:3000/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
      })

      const response = await registerPOST(request as any)
      const data = await response.json()

      expect(response.status).toBe(400)
      expect(data.error).toBeDefined()
      expect(data.details?.password).toBeDefined()
    })

    it('should reject registration with empty student number', async () => {
      const requestBody = {
        studentNo: '',
        password: 'password123',
      }

      const request = new Request('http://localhost:3000/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
      })

      const response = await registerPOST(request as any)
      const data = await response.json()

      expect(response.status).toBe(400)
      expect(data.details?.studentNo).toBeDefined()
    })

    it('should reject registration with long nickname', async () => {
      const requestBody = {
        studentNo: testStudentNo,
        password: 'password123',
        nickname: 'a'.repeat(101), // Exceeds 100 character limit
      }

      const request = new Request('http://localhost:3000/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
      })

      const response = await registerPOST(request as any)
      const data = await response.json()

      expect(response.status).toBe(400)
      expect(data.details?.nickname).toBeDefined()
    })

    it('should allow registration without nickname', async () => {
      const requestBody = {
        studentNo: testStudentNo,
        password: 'password123',
      }

      const request = new Request('http://localhost:3000/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
      })

      const response = await registerPOST(request as any)
      const data = await response.json()

      expect(response.status).toBe(201)
      expect(data.user.nickname).toBeNull()
    })

    it('should recreate account for soft-deleted user', async () => {
      // Create and soft-delete a user
      const user = await prisma.user.create({
        data: {
          studentNo: testStudentNo,
          passwordHash: await hashPassword('oldpassword'),
          nickname: 'Old User',
          deletedAt: new Date(),
        },
      })

      // Try to register with same student number
      const requestBody = {
        studentNo: testStudentNo,
        password: 'newpassword123',
        nickname: 'New User',
      }

      const request = new Request('http://localhost:3000/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
      })

      const response = await registerPOST(request as any)
      const data = await response.json()

      expect(response.status).toBe(201)
      expect(data.user.nickname).toBe('New User')
    })
  })

  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      // Create a test user first
      await prisma.user.create({
        data: {
          studentNo: testStudentNo,
          passwordHash: await hashPassword('password123'),
          nickname: 'Test User',
        },
      })
    })

    it('should login with correct credentials', async () => {
      const requestBody = {
        studentNo: testStudentNo,
        password: 'password123',
      }

      const request = new Request('http://localhost:3000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
      })

      const response = await loginPOST(request as any)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.user).toBeDefined()
      expect(data.user.studentNo).toBe(testStudentNo)
      expect(data.user.nickname).toBe('Test User')
      expect(data.user.passwordHash).toBeUndefined()
      expect(data.user.id).toBeDefined()
    })

    it('should reject login with wrong password', async () => {
      const requestBody = {
        studentNo: testStudentNo,
        password: 'wrongpassword',
      }

      const request = new Request('http://localhost:3000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
      })

      const response = await loginPOST(request as any)
      const data = await response.json()

      expect(response.status).toBe(401)
      expect(data.error).toContain('学号或密码错误')
    })

    it('should reject login with non-existent student number', async () => {
      const requestBody = {
        studentNo: 'NONEXISTENT',
        password: 'password123',
      }

      const request = new Request('http://localhost:3000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
      })

      const response = await loginPOST(request as any)
      const data = await response.json()

      expect(response.status).toBe(401)
      expect(data.error).toContain('学号或密码错误')
    })

    it('should reject login with empty student number', async () => {
      const requestBody = {
        studentNo: '',
        password: 'password123',
      }

      const request = new Request('http://localhost:3000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
      })

      const response = await loginPOST(request as any)
      const data = await response.json()

      expect(response.status).toBe(400)
      expect(data.details?.studentNo).toBeDefined()
    })

    it('should reject login with empty password', async () => {
      const requestBody = {
        studentNo: testStudentNo,
        password: '',
      }

      const request = new Request('http://localhost:3000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
      })

      const response = await loginPOST(request as any)
      const data = await response.json()

      expect(response.status).toBe(400)
      expect(data.details?.password).toBeDefined()
    })

    it('should reject login for soft-deleted user', async () => {
      // Soft-delete the test user
      await prisma.user.update({
        where: { studentNo: testStudentNo },
        data: { deletedAt: new Date() },
      })

      const requestBody = {
        studentNo: testStudentNo,
        password: 'password123',
      }

      const request = new Request('http://localhost:3000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
      })

      const response = await loginPOST(request as any)
      const data = await response.json()

      expect(response.status).toBe(401)
      expect(data.error).toContain('该账号已被禁用')
    })

    it('should trim whitespace from student number', async () => {
      const requestBody = {
        studentNo: `  ${testStudentNo}  `,
        password: 'password123',
      }

      const request = new Request('http://localhost:3000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
      })

      const response = await loginPOST(request as any)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.user.studentNo).toBe(testStudentNo)
    })
  })

  describe('POST /api/auth/logout', () => {
    it('should clear auth cookie', async () => {
      const response = await logoutPOST()
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.message).toBeDefined()
    })
  })

  describe('Register → Login Flow', () => {
    it('should complete full register then login flow', async () => {
      // Step 1: Register
      const registerBody = {
        studentNo: testStudentNo,
        password: 'password123',
        nickname: 'Flow Test User',
      }

      const registerRequest = new Request('http://localhost:3000/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(registerBody),
      })

      const registerResponse = await registerPOST(registerRequest as any)
      const registerData = await registerResponse.json()

      expect(registerResponse.status).toBe(201)
      expect(registerData.user.studentNo).toBe(testStudentNo)

      // Step 2: Login with same credentials
      const loginBody = {
        studentNo: testStudentNo,
        password: 'password123',
      }

      const loginRequest = new Request('http://localhost:3000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginBody),
      })

      const loginResponse = await loginPOST(loginRequest as any)
      const loginData = await loginResponse.json()

      expect(loginResponse.status).toBe(200)
      expect(loginData.user.studentNo).toBe(testStudentNo)
      expect(loginData.user.nickname).toBe('Flow Test User')
    })
  })
})
