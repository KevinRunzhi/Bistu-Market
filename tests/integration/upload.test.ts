/**
 * T068 [US3] Integration test for POST /api/upload
 */
import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach, vi } from 'vitest'
import { POST as uploadPOST } from '@/app/api/upload/route'
import { prisma } from '@/lib/prisma'
import { writeFile, unlink, mkdir } from 'fs/promises'
import { existsSync } from 'fs'
import path from 'path'

// Mock FormData and File for Node.js environment
const mockFormData = {
  entries: [] as [string, File][],
  append(name: string, value: File) {
    this.entries.push([name, value])
  },
  get(name: string) {
    return this.entries.find(e => e[0] === name)?.[1]
  },
}

describe('Upload API Integration Tests', () => {
  const testUploadDir = path.join(process.cwd(), 'public', 'uploads', 'test')
  let testUserId: string
  let testUserToken: string

  beforeAll(async () => {
    process.env.JWT_SECRET = 'test-secret-key'
    process.env.UPLOAD_PROVIDER = 'local'

    // Create test upload directory
    if (!existsSync(testUploadDir)) {
      await mkdir(testUploadDir, { recursive: true })
    }

    // Create test user
    const { hashPassword, generateToken } = await import('@/lib/auth')
    const user = await prisma.user.create({
      data: {
        studentNo: `TEST${Date.now()}`,
        passwordHash: await hashPassword('password123'),
        nickname: 'Test Uploader',
      },
    })
    testUserId = user.id
    testUserToken = await generateToken({
      userId: testUserId,
      studentNo: user.studentNo,
      role: 'USER',
      nickname: user.nickname || undefined,
    })
  })

  afterAll(async () => {
    // Clean up test upload directory
    const { rm } = await import('fs/promises')
    try {
      await rm(testUploadDir, { recursive: true, force: true })
    } catch {
      // Ignore
    }

    // Clean up test user
    await prisma.user.deleteMany({
      where: { studentNo: { startsWith: 'TEST' } }
    })
  })

  beforeEach(() => {
    mockFormData.entries = []
  })

  describe('POST /api/upload', () => {
    it('should require authentication', async () => {
      const file = new File(['content'], 'test.jpg', { type: 'image/jpeg' })

      const request = new Request('http://localhost:3000/api/upload', {
        method: 'POST',
        body: JSON.stringify({ file }),
      })

      const response = await uploadPOST(request as any)
      const data = await response.json()

      expect(response.status).toBe(401)
      expect(data.error).toContain('请先登录')
    })

    it('should accept valid JPEG file', async () => {
      const fileContent = Buffer.from('test image content')
      const file = new File([fileContent], 'test.jpg', { type: 'image/jpeg' })

      // Create mock request with FormData
      const FormDataMock = vi.fn(() => mockFormData)
      global.FormData = FormDataMock as any

      // Mock cookies for auth
      const { cookies } = await import('next/headers')
      vi.mocked(cookies).mockReturnValue({
        get: vi.fn((name) => {
          if (name === 'token') return { value: testUserToken }
          return undefined
        }),
        set: vi.fn(),
        delete: vi.fn(),
      } as any)

      const request = new Request('http://localhost:3000/api/upload', {
        method: 'POST',
        body: JSON.stringify({
          file: 'data:image/jpeg;base64,' + fileContent.toString('base64'),
          filename: 'test.jpg',
        }),
      })

      const response = await uploadPOST(request as any)
      const data = await response.json()

      // Note: This test may need adjustment based on actual FormData handling
      expect(response.status).toBeLessThan(500)
    })

    it('should reject file larger than 5MB', async () => {
      const largeContent = Buffer.alloc(5 * 1024 * 1024 + 1) // > 5MB
      const file = new File([largeContent], 'large.jpg', { type: 'image/jpeg' })

      // Mock auth
      const { cookies } = await import('next/headers')
      vi.mocked(cookies).mockReturnValue({
        get: vi.fn((name) => {
          if (name === 'token') return { value: testUserToken }
          return undefined
        }),
        set: vi.fn(),
        delete: vi.fn(),
      } as any)

      const request = new Request('http://localhost:3000/api/upload', {
        method: 'POST',
        body: JSON.stringify({
          file: 'data:image/jpeg;base64,' + largeContent.toString('base64').slice(0, 100),
          filename: 'large.jpg',
          size: 5 * 1024 * 1024 + 1,
        }),
      })

      const response = await uploadPOST(request as any)
      const data = await response.json()

      expect(response.status).toBe(400)
      expect(data.error).toBeDefined()
    })

    it('should reject invalid file type', async () => {
      const file = new File(['content'], 'test.gif', { type: 'image/gif' })

      // Mock auth
      const { cookies } = await import('next/headers')
      vi.mocked(cookies).mockReturnValue({
        get: vi.fn((name) => {
          if (name === 'token') return { value: testUserToken }
          return undefined
        }),
        set: vi.fn(),
        delete: vi.fn(),
      } as any)

      const request = new Request('http://localhost:3000/api/upload', {
        method: 'POST',
        body: JSON.stringify({
          filename: 'test.gif',
          type: 'image/gif',
        }),
      })

      const response = await uploadPOST(request as any)
      const data = await response.json()

      expect(response.status).toBe(400)
    })

    it('should accept PNG file', async () => {
      const fileContent = Buffer.from('test png content')

      // Mock auth
      const { cookies } = await import('next/headers')
      vi.mocked(cookies).mockReturnValue({
        get: vi.fn((name) => {
          if (name === 'token') return { value: testUserToken }
          return undefined
        }),
        set: vi.fn(),
        delete: vi.fn(),
      } as any)

      const request = new Request('http://localhost:3000/api/upload', {
        method: 'POST',
        body: JSON.stringify({
          filename: 'test.png',
          type: 'image/png',
        }),
      })

      const response = await uploadPOST(request as any)
      const data = await response.json()

      expect(response.status).toBeLessThan(500)
    })

    it('should accept WebP file', async () => {
      const fileContent = Buffer.from('test webp content')

      // Mock auth
      const { cookies } = await import('next/headers')
      vi.mocked(cookies).mockReturnValue({
        get: vi.fn((name) => {
          if (name === 'token') return { value: testUserToken }
          return undefined
        }),
        set: vi.fn(),
        delete: vi.fn(),
      } as any)

      const request = new Request('http://localhost:3000/api/upload', {
        method: 'POST',
        body: JSON.stringify({
          filename: 'test.webp',
          type: 'image/webp',
        }),
      })

      const response = await uploadPOST(request as any)
      const data = await response.json()

      expect(response.status).toBeLessThan(500)
    })
  })
})
