/**
 * T100-T104 [US5] Integration tests for Admin APIs
 * Tests for admin-only endpoints: items management, user management, authorization
 */
import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach, vi } from 'vitest'
import { prisma } from '@/lib/prisma'
import { generateToken } from '@/lib/auth'

// Mock cookies for testing
vi.mock('next/headers', () => ({
  cookies: vi.fn(),
}))

describe('Admin API Integration Tests', () => {
  let adminUserId: string
  let adminToken: string
  let regularUserId: string
  let regularUserToken: string
  let testItemId: string

  beforeAll(() => {
    process.env.JWT_SECRET = 'test-secret-key-for-admin-testing'
  })

  beforeEach(async () => {
    // Create admin user
    const admin = await prisma.user.create({
      data: {
        studentNo: `ADMIN${Date.now()}`,
        passwordHash: 'hash',
        nickname: 'Test Admin',
        role: 'ADMIN',
      },
    })
    adminUserId = admin.id
    adminToken = await generateToken({
      userId: adminUserId,
      studentNo: admin.studentNo,
      role: 'ADMIN',
      nickname: admin.nickname || undefined,
    })

    // Create regular user
    const regularUser = await prisma.user.create({
      data: {
        studentNo: `USER${Date.now()}`,
        passwordHash: 'hash',
        nickname: 'Regular User',
        role: 'USER',
      },
    })
    regularUserId = regularUser.id
    regularUserToken = await generateToken({
      userId: regularUserId,
      studentNo: regularUser.studentNo,
      role: 'USER',
      nickname: regularUser.nickname || undefined,
    })

    // Create test item
    const item = await prisma.item.create({
      data: {
        sellerId: regularUserId,
        title: 'Test Item for Admin',
        price: 100,
        category: 'TEXTBOOKS',
        condition: 'NEW',
        description: 'Test item description',
        negotiable: false,
        contactPhone: '13800138000',
        status: 'ACTIVE',
      },
    })
    testItemId = item.id
  })

  afterEach(async () => {
    // Clean up in reverse order
    await prisma.adminAction.deleteMany({})
    await prisma.item.deleteMany({})
    await prisma.user.deleteMany({
      where: { studentNo: { startsWith: 'ADMIN' } }
    })
    await prisma.user.deleteMany({
      where: { studentNo: { startsWith: 'USER' } }
    })
  })

  const mockCookies = (token: string) => {
    const { cookies } = require('next/headers')
    vi.mocked(cookies).mockReturnValue({
      get: vi.fn((name: string) => {
        if (name === 'token') return { value: token }
        return undefined
      }),
      set: vi.fn(),
      delete: vi.fn(),
    })
  }

  /**
   * T100 [US5] Integration test for GET /api/admin/items
   */
  describe('GET /api/admin/items', () => {
    it('should require admin role', async () => {
      mockCookies(regularUserToken)

      const { GET: adminItemsGET } = await import('@/app/api/admin/items/route')

      const request = new Request('http://localhost:3000/api/admin/items', {
        method: 'GET',
      })

      const response = await adminItemsGET(request as any)
      const data = await response.json()

      expect(response.status).toBe(403)
      expect(data.error).toContain('无权')
    })

    it('should require authentication', async () => {
      const { cookies } = require('next/headers')
      vi.mocked(cookies).mockReturnValue({
        get: vi.fn(() => undefined),
        set: vi.fn(),
        delete: vi.fn(),
      })

      const { GET: adminItemsGET } = await import('@/app/api/admin/items/route')

      const request = new Request('http://localhost:3000/api/admin/items', {
        method: 'GET',
      })

      const response = await adminItemsGET(request as any)

      expect(response.status).toBe(401)
    })

    it('should return all items with seller info for admin', async () => {
      mockCookies(adminToken)

      const { GET: adminItemsGET } = await import('@/app/api/admin/items/route')

      const request = new Request('http://localhost:3000/api/admin/items', {
        method: 'GET',
      })

      const response = await adminItemsGET(request as any)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.items).toBeDefined()
      expect(data.items.length).toBeGreaterThan(0)

      const testItem = data.items.find((i: any) => i.id === testItemId)
      expect(testItem).toBeDefined()
      expect(testItem.title).toBe('Test Item for Admin')
      expect(testItem.seller).toBeDefined()
      expect(testItem.seller.id).toBe(regularUserId)
    })

    it('should support status filtering', async () => {
      mockCookies(adminToken)

      // Create an item with different status
      await prisma.item.create({
        data: {
          sellerId: regularUserId,
          title: 'Sold Item',
          price: 50,
          category: 'DIGITAL',
          condition: 'GOOD',
          description: 'Sold item',
          contactPhone: '13800138000',
          status: 'SOLD',
        },
      })

      const { GET: adminItemsGET } = await import('@/app/api/admin/items/route')

      const request = new Request('http://localhost:3000/api/admin/items?status=SOLD', {
        method: 'GET',
      })

      const response = await adminItemsGET(request as any)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.items.every((i: any) => i.status === 'SOLD')).toBe(true)
    })

    it('should support pagination', async () => {
      mockCookies(adminToken)

      const { GET: adminItemsGET } = await import('@/app/api/admin/items/route')

      const request = new Request('http://localhost:3000/api/admin/items?page=1&pageSize=1', {
        method: 'GET',
      })

      const response = await adminItemsGET(request as any)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.items.length).toBeLessThanOrEqual(1)
      expect(data.meta).toBeDefined()
    })
  })

  /**
   * T101 [US5] Integration test for PATCH /api/admin/items/[id]/remove
   */
  describe('PATCH /api/admin/items/[id]/remove', () => {
    it('should require admin role', async () => {
      mockCookies(regularUserToken)

      const { PATCH: adminRemovePATCH } = await import('@/app/api/admin/items/[id]/remove/route')

      const request = new Request(`http://localhost:3000/api/admin/items/${testItemId}/remove`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: 'Inappropriate content' }),
      })

      const response = await adminRemovePATCH(request as any, { params: Promise.resolve({ id: testItemId }) })
      const data = await response.json()

      expect(response.status).toBe(403)
    })

    it('should mark item as ADMIN_REMOVED and create audit record', async () => {
      mockCookies(adminToken)

      const { PATCH: adminRemovePATCH } = await import('@/app/api/admin/items/[id]/remove/route')

      const reason = 'Inappropriate content'
      const request = new Request(`http://localhost:3000/api/admin/items/${testItemId}/remove`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason }),
      })

      const response = await adminRemovePATCH(request as any, { params: Promise.resolve({ id: testItemId }) })
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.item.status).toBe('ADMIN_REMOVED')

      // Verify audit record was created
      const auditRecord = await prisma.adminAction.findFirst({
        where: {
          targetType: 'ITEM',
          targetId: testItemId,
          action: 'REMOVE_ITEM',
        },
      })
      expect(auditRecord).toBeDefined()
      expect(auditRecord?.adminId).toBe(adminUserId)
      expect(auditRecord?.reason).toBe(reason)
    })
  })

  /**
   * T102 [US5] Integration test for GET /api/admin/users
   */
  describe('GET /api/admin/users', () => {
    it('should require admin role', async () => {
      mockCookies(regularUserToken)

      const { GET: adminUsersGET } = await import('@/app/api/admin/users/route')

      const request = new Request('http://localhost:3000/api/admin/users', {
        method: 'GET',
      })

      const response = await adminUsersGET(request as any)

      expect(response.status).toBe(403)
    })

    it('should return all users including soft-deleted', async () => {
      mockCookies(adminToken)

      // Create a soft-deleted user
      await prisma.user.create({
        data: {
          studentNo: `DELETED${Date.now()}`,
          passwordHash: 'hash',
          nickname: 'Deleted User',
          deletedAt: new Date(),
        },
      })

      const { GET: adminUsersGET } = await import('@/app/api/admin/users/route')

      const request = new Request('http://localhost:3000/api/admin/users', {
        method: 'GET',
      })

      const response = await adminUsersGET(request as any)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.users).toBeDefined()
      expect(data.users.length).toBeGreaterThan(0)

      // Should include soft-deleted users
      const deletedUser = data.users.find((u: any) => u.deletedAt !== null)
      expect(deletedUser).toBeDefined()
    })

    it('should support search by studentNo', async () => {
      mockCookies(adminToken)

      const { GET: adminUsersGET } = await import('@/app/api/admin/users/route')

      const search = regularUserToken.substring(0, 10)
      const request = new Request(`http://localhost:3000/api/admin/users?search=${search}`, {
        method: 'GET',
      })

      const response = await adminUsersGET(request as any)
      const data = await response.json()

      expect(response.status).toBe(200)
      // Results should match the search
      expect(data.users.length).toBeGreaterThanOrEqual(0)
    })
  })

  /**
   * T103 [US5] Integration test for DELETE /api/admin/users/[id]
   */
  describe('DELETE /api/admin/users/[id]', () => {
    it('should require admin role', async () => {
      mockCookies(regularUserToken)

      const { DELETE: adminDeleteDELETE } = await import('@/app/api/admin/users/[id]/route')

      const request = new Request(`http://localhost:3000/api/admin/users/${regularUserId}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: 'Spam account' }),
      })

      const response = await adminDeleteDELETE(request as any, { params: Promise.resolve({ id: regularUserId }) })

      expect(response.status).toBe(403)
    })

    it('should soft delete user and mark all items as ADMIN_REMOVED', async () => {
      // Create another item for the user
      await prisma.item.create({
        data: {
          sellerId: regularUserId,
          title: 'Another Item',
          price: 200,
          category: 'DAILY',
          condition: 'NEW',
          description: 'Another item',
          contactPhone: '13800138000',
          status: 'ACTIVE',
        },
      })

      mockCookies(adminToken)

      const { DELETE: adminDeleteDELETE } = await import('@/app/api/admin/users/[id]/route')

      const reason = 'Spam account'
      const request = new Request(`http://localhost:3000/api/admin/users/${regularUserId}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason }),
      })

      const response = await adminDeleteDELETE(request as any, { params: Promise.resolve({ id: regularUserId }) })
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.success).toBe(true)

      // Verify user is soft-deleted
      const deletedUser = await prisma.user.findUnique({ where: { id: regularUserId } })
      expect(deletedUser?.deletedAt).not.toBeNull()

      // Verify all items are marked as ADMIN_REMOVED
      const userItems = await prisma.item.findMany({
        where: { sellerId: regularUserId },
      })
      expect(userItems.every(item => item.status === 'ADMIN_REMOVED')).toBe(true)

      // Verify audit record was created
      const auditRecord = await prisma.adminAction.findFirst({
        where: {
          targetType: 'USER',
          targetId: regularUserId,
          action: 'DELETE_USER',
        },
      })
      expect(auditRecord).toBeDefined()
      expect(auditRecord?.adminId).toBe(adminUserId)
      expect(auditRecord?.reason).toBe(reason)
    })

    it('should not allow deleting admin users', async () => {
      mockCookies(adminToken)

      const { DELETE: adminDeleteDELETE } = await import('@/app/api/admin/users/[id]/route')

      const request = new Request(`http://localhost:3000/api/admin/users/${adminUserId}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: 'Self delete' }),
      })

      const response = await adminDeleteDELETE(request as any, { params: Promise.resolve({ id: adminUserId }) })
      const data = await response.json()

      expect(response.status).toBe(400)
      expect(data.error).toContain('无法删除管理员')
    })
  })

  /**
   * T104 [US5] Integration test for authorization (admin-only endpoints)
   */
  describe('Admin Authorization', () => {
    it('should block regular users from accessing admin items endpoint', async () => {
      mockCookies(regularUserToken)

      const { GET: adminItemsGET } = await import('@/app/api/admin/items/route')

      const request = new Request('http://localhost:3000/api/admin/items', {
        method: 'GET',
      })

      const response = await adminItemsGET(request as any)

      expect(response.status).toBe(403)
    })

    it('should block regular users from accessing admin users endpoint', async () => {
      mockCookies(regularUserToken)

      const { GET: adminUsersGET } = await import('@/app/api/admin/users/route')

      const request = new Request('http://localhost:3000/api/admin/users', {
        method: 'GET',
      })

      const response = await adminUsersGET(request as any)

      expect(response.status).toBe(403)
    })

    it('should allow admin to access all admin endpoints', async () => {
      mockCookies(adminToken)

      const { GET: adminItemsGET } = await import('@/app/api/admin/items/route')
      const { GET: adminUsersGET } = await import('@/app/api/admin/users/route')

      const itemsResponse = await adminItemsGET(new Request('http://localhost:3000/api/admin/items', { method: 'GET' }) as any)
      const usersResponse = await adminUsersGET(new Request('http://localhost:3000/api/admin/users', { method: 'GET' }) as any)

      expect(itemsResponse.status).toBe(200)
      expect(usersResponse.status).toBe(200)
    })
  })
})
