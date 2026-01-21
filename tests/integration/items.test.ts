/**
 * T043 [US2] Integration test for GET /api/items/:id
 * T044 [US2] Integration test for POST /api/items/:id/view
 */
import { describe, it, expect, beforeAll, beforeEach, afterEach, vi } from 'vitest'
import { GET as getItemGET } from '@/app/api/items/[id]/route'
import { POST as itemViewPOST } from '@/app/api/items/[id]/view/route'
import { prisma } from '@/lib/prisma'
import { generateToken, type JWTPayload } from '@/lib/auth'

// Mock cookies for testing
vi.mock('next/headers', () => ({
  cookies: vi.fn(),
}))

describe('Items API Integration Tests', () => {
  let testItemId: string
  let testUserId: string
  let testUserToken: string

  beforeAll(() => {
    process.env.JWT_SECRET = 'test-secret-key-for-integration-testing'
  })

  beforeEach(async () => {
    // Create test user
    const user = await prisma.user.create({
      data: {
        studentNo: `TEST${Date.now()}`,
        passwordHash: 'hash',
        nickname: 'Test Seller',
      },
    })
    testUserId = user.id

    // Generate auth token
    testUserToken = await generateToken({
      userId: testUserId,
      studentNo: user.studentNo,
      role: 'USER',
      nickname: user.nickname || undefined,
    })

    // Create test item
    const item = await prisma.item.create({
      data: {
        sellerId: testUserId,
        title: 'Test Item',
        price: 100,
        category: 'TEXTBOOKS',
        condition: 'NEW',
        description: 'Test description',
        negotiable: true,
        contactPhone: '13800138000',
        contactWechat: 'test_wechat',
        status: 'ACTIVE',
      },
    })
    testItemId = item.id
  })

  afterEach(async () => {
    // Clean up in reverse order of dependencies
    await prisma.itemImage.deleteMany({
      where: { itemId: testItemId }
    })
    await prisma.item.deleteMany({ where: { sellerId: testUserId } })
    await prisma.user.deleteMany({ where: { studentNo: { startsWith: 'TEST' } } })
  })

  describe('GET /api/items/:id', () => {
    it('should require authentication', async () => {
      const request = new Request(`http://localhost:3000/api/items/${testItemId}`, {
        method: 'GET',
      })

      const response = await getItemGET(request as any, { params: Promise.resolve({ id: testItemId }) })
      const data = await response.json()

      expect(response.status).toBe(401)
      expect(data.error).toContain('请先登录')
    })

    it('should return item details for authenticated user', async () => {
      const { cookies } = await import('next/headers')
      vi.mocked(cookies).mockReturnValue({
        get: vi.fn((name) => {
          if (name === 'token') return { value: testUserToken }
          return undefined
        }),
        set: vi.fn(),
        delete: vi.fn(),
      } as any)

      const request = new Request(`http://localhost:3000/api/items/${testItemId}`, {
        method: 'GET',
      })

      const response = await getItemGET(request as any, { params: Promise.resolve({ id: testItemId }) })
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.item).toBeDefined()
      expect(data.item.id).toBe(testItemId)
      expect(data.item.title).toBe('Test Item')
      expect(data.item.price).toBe('100')
      expect(data.item.category).toBe('TEXTBOOKS')
      expect(data.item.condition).toBe('NEW')
      expect(data.item.description).toBe('Test description')
      expect(data.item.negotiable).toBe(true)
      expect(data.item.contactPhone).toBe('13800138000')
      expect(data.item.contactWechat).toBe('test_wechat')
      expect(data.item.status).toBe('ACTIVE')
      expect(data.item.seller).toBeDefined()
      expect(data.item.seller.id).toBe(testUserId)
      expect(data.item.images).toEqual([])
    })

    it('should return 404 for non-existent item', async () => {
      const { cookies } = await import('next/headers')
      vi.mocked(cookies).mockReturnValue({
        get: vi.fn((name) => {
          if (name === 'token') return { value: testUserToken }
          return undefined
        }),
        set: vi.fn(),
        delete: vi.fn(),
      } as any)

      const request = new Request(`http://localhost:3000/api/items/non-existent-id`, {
        method: 'GET',
      })

      const response = await getItemGET(request as any, { params: Promise.resolve({ id: 'non-existent-id' }) })
      const data = await response.json()

      expect(response.status).toBe(404)
      expect(data.error).toBeDefined()
    })

    it('should return removed message for REMOVED items', async () => {
      // Mark item as removed
      await prisma.item.update({
        where: { id: testItemId },
        data: { status: 'REMOVED' },
      })

      const { cookies } = await import('next/headers')
      vi.mocked(cookies).mockReturnValue({
        get: vi.fn((name) => {
          if (name === 'token') return { value: testUserToken }
          return undefined
        }),
        set: vi.fn(),
        delete: vi.fn(),
      } as any)

      const request = new Request(`http://localhost:3000/api/items/${testItemId}`, {
        method: 'GET',
      })

      const response = await getItemGET(request as any, { params: Promise.resolve({ id: testItemId }) })
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.item).toBeNull()
      expect(data.removed).toBe(true)
      expect(data.message).toBe('此商品已下架')
    })

    it('should return removed message for ADMIN_REMOVED items', async () => {
      // Mark item as admin removed
      await prisma.item.update({
        where: { id: testItemId },
        data: { status: 'ADMIN_REMOVED' },
      })

      const { cookies } = await import('next/headers')
      vi.mocked(cookies).mockReturnValue({
        get: vi.fn((name) => {
          if (name === 'token') return { value: testUserToken }
          return undefined
        }),
        set: vi.fn(),
        delete: vi.fn(),
      } as any)

      const request = new Request(`http://localhost:3000/api/items/${testItemId}`, {
        method: 'GET',
      })

      const response = await getItemGET(request as any, { params: Promise.resolve({ id: testItemId }) })
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.item).toBeNull()
      expect(data.removed).toBe(true)
      expect(data.message).toBe('此商品已下架')
    })

    it('should return item with images', async () => {
      // Add images to item
      await prisma.itemImage.create({
        data: {
          itemId: testItemId,
          url: 'https://example.com/image1.jpg',
          sortOrder: 0,
        },
      })
      await prisma.itemImage.create({
        data: {
          itemId: testItemId,
          url: 'https://example.com/image2.jpg',
          sortOrder: 1,
        },
      })

      const { cookies } = await import('next/headers')
      vi.mocked(cookies).mockReturnValue({
        get: vi.fn((name) => {
          if (name === 'token') return { value: testUserToken }
          return undefined
        }),
        set: vi.fn(),
        delete: vi.fn(),
      } as any)

      const request = new Request(`http://localhost:3000/api/items/${testItemId}`, {
        method: 'GET',
      })

      const response = await getItemGET(request as any, { params: Promise.resolve({ id: testItemId }) })
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.item.images).toHaveLength(2)
      expect(data.item.images[0].url).toBe('https://example.com/image1.jpg')
      expect(data.item.images[1].url).toBe('https://example.com/image2.jpg')
    })

    it('should include seller info without sensitive data', async () => {
      const { cookies } = await import('next/headers')
      vi.mocked(cookies).mockReturnValue({
        get: vi.fn((name) => {
          if (name === 'token') return { value: testUserToken }
          return undefined
        }),
        set: vi.fn(),
        delete: vi.fn(),
      } as any)

      const request = new Request(`http://localhost:3000/api/items/${testItemId}`, {
        method: 'GET',
      })

      const response = await getItemGET(request as any, { params: Promise.resolve({ id: testItemId }) })
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.item.seller).toBeDefined()
      expect(data.item.seller.id).toBe(testUserId)
      expect(data.item.seller.nickname).toBe('Test Seller')
      expect(data.item.seller.studentNo).toBeDefined()
      // Password hash should never be exposed
      expect(data.item.seller.passwordHash).toBeUndefined()
    })
  })

  describe('POST /api/items/:id/view', () => {
    it('should increment view count', async () => {
      const initialItem = await prisma.item.findUnique({ where: { id: testItemId } })
      const initialViewCount = initialItem!.viewCount

      const request = new Request(`http://localhost:3000/api/items/${testItemId}/view`, {
        method: 'POST',
      })

      const response = await itemViewPOST(request as any, { params: Promise.resolve({ id: testItemId }) })
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.success).toBe(true)

      const updatedItem = await prisma.item.findUnique({ where: { id: testItemId } })
      expect(updatedItem!.viewCount).toBe(initialViewCount + 1)
    })

    it('should return success even for non-existent item', async () => {
      const request = new Request(`http://localhost:3000/api/items/non-existent-id/view`, {
        method: 'POST',
      })

      const response = await itemViewPOST(request as any, { params: Promise.resolve({ id: 'non-existent-id' }) })
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.success).toBe(true)
    })

    it('should handle multiple view count increments', async () => {
      const initialItem = await prisma.item.findUnique({ where: { id: testItemId } })
      const initialViewCount = initialItem!.viewCount

      // Increment 3 times
      for (let i = 0; i < 3; i++) {
        const request = new Request(`http://localhost:3000/api/items/${testItemId}/view`, {
          method: 'POST',
        })
        await itemViewPOST(request as any, { params: Promise.resolve({ id: testItemId }) })
      }

      const updatedItem = await prisma.item.findUnique({ where: { id: testItemId } })
      expect(updatedItem!.viewCount).toBe(initialViewCount + 3)
    })

    it('should be non-blocking (returns success even on error)', async () => {
      // Use an invalid ID format
      const request = new Request(`http://localhost:3000/api/items/invalid-uuid-format/view`, {
        method: 'POST',
      })

      const response = await itemViewPOST(request as any, { params: Promise.resolve({ id: 'invalid-uuid-format' }) })
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.success).toBe(true)
    })
  })

  describe('View Count Integration', () => {
    it('should track view count independently of authentication', async () => {
      const initialItem = await prisma.item.findUnique({ where: { id: testItemId } })
      const initialViewCount = initialItem!.viewCount

      // Call view endpoint without authentication
      const request = new Request(`http://localhost:3000/api/items/${testItemId}/view`, {
        method: 'POST',
      })

      const response = await itemViewPOST(request as any, { params: Promise.resolve({ id: testItemId }) })

      expect(response.status).toBe(200)

      const updatedItem = await prisma.item.findUnique({ where: { id: testItemId } })
      expect(updatedItem!.viewCount).toBe(initialViewCount + 1)
    })
  })

  /**
   * T069 [US3] Integration test for POST /api/items (create item)
   */
  describe('POST /api/items (create item)', () => {
    it('should create item with valid data', async () => {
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

      const { POST: itemsPOST } = await import('@/app/api/items/route')

      const requestBody = {
        title: 'Test Item for Sale',
        description: 'This is a test item description with enough characters',
        price: 100,
        category: 'TEXTBOOKS',
        condition: 'NEW',
        negotiable: true,
        contactPhone: '13800138000',
        contactWechat: 'test_wechat_id',
        policyAgreed: true,
        images: [
          { url: 'https://example.com/image1.jpg', sortOrder: 0 },
          { url: 'https://example.com/image2.jpg', sortOrder: 1 },
        ],
      }

      const request = new Request('http://localhost:3000/api/items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
      })

      const response = await itemsPOST(request as any)
      const data = await response.json()

      expect(response.status).toBe(201)
      expect(data.item).toBeDefined()
      expect(data.item.title).toBe(requestBody.title)
      expect(data.item.price).toBe('100.00')
      expect(data.item.sellerId).toBe(testUserId)

      // Clean up created item
      await prisma.item.delete({ where: { id: data.item.id } })
    })

    it('should require authentication', async () => {
      const { cookies } = await import('next/headers')
      vi.mocked(cookies).mockReturnValue({
        get: vi.fn(() => undefined),
        set: vi.fn(),
        delete: vi.fn(),
      } as any)

      const { POST: itemsPOST } = await import('@/app/api/items/route')

      const requestBody = {
        title: 'Test Item',
        description: 'Test description',
        price: 100,
        category: 'TEXTBOOKS',
        condition: 'NEW',
        contactPhone: '13800138000',
        policyAgreed: true,
        images: [],
      }

      const request = new Request('http://localhost:3000/api/items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
      })

      const response = await itemsPOST(request as any)
      const data = await response.json()

      expect(response.status).toBe(401)
    })

    it('should reject item without policy agreement', async () => {
      const { cookies } = await import('next/headers')
      vi.mocked(cookies).mockReturnValue({
        get: vi.fn((name) => {
          if (name === 'token') return { value: testUserToken }
          return undefined
        }),
        set: vi.fn(),
        delete: vi.fn(),
      } as any)

      const { POST: itemsPOST } = await import('@/app/api/items/route')

      const requestBody = {
        title: 'Test Item',
        description: 'Test description',
        price: 100,
        category: 'TEXTBOOKS',
        condition: 'NEW',
        contactPhone: '13800138000',
        policyAgreed: false,
        images: [],
      }

      const request = new Request('http://localhost:3000/api/items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
      })

      const response = await itemsPOST(request as any)
      const data = await response.json()

      expect(response.status).toBe(400)
      expect(data.error).toContain('必须同意')
    })

    it('should reject item without contact method', async () => {
      const { cookies } = await import('next/headers')
      vi.mocked(cookies).mockReturnValue({
        get: vi.fn((name) => {
          if (name === 'token') return { value: testUserToken }
          return undefined
        }),
        set: vi.fn(),
        delete: vi.fn(),
      } as any)

      const { POST: itemsPOST } = await import('@/app/api/items/route')

      const requestBody = {
        title: 'Test Item',
        description: 'Test description',
        price: 100,
        category: 'TEXTBOOKS',
        condition: 'NEW',
        contactPhone: '',
        contactWechat: '',
        policyAgreed: true,
        images: [],
      }

      const request = new Request('http://localhost:3000/api/items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
      })

      const response = await itemsPOST(request as any)
      const data = await response.json()

      expect(response.status).toBe(400)
      expect(data.error).toContain('联系方式')
    })

    it('should reject item with invalid price', async () => {
      const { cookies } = await import('next/headers')
      vi.mocked(cookies).mockReturnValue({
        get: vi.fn((name) => {
          if (name === 'token') return { value: testUserToken }
          return undefined
        }),
        set: vi.fn(),
        delete: vi.fn(),
      } as any)

      const { POST: itemsPOST } = await import('@/app/api/items/route')

      const requestBody = {
        title: 'Test Item',
        description: 'Test description',
        price: -10,
        category: 'TEXTBOOKS',
        condition: 'NEW',
        contactPhone: '13800138000',
        policyAgreed: true,
        images: [],
      }

      const request = new Request('http://localhost:3000/api/items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
      })

      const response = await itemsPOST(request as any)
      const data = await response.json()

      expect(response.status).toBe(400)
    })

    it('should create item with images', async () => {
      const { cookies } = await import('next/headers')
      vi.mocked(cookies).mockReturnValue({
        get: vi.fn((name) => {
          if (name === 'token') return { value: testUserToken }
          return undefined
        }),
        set: vi.fn(),
        delete: vi.fn(),
      } as any)

      const { POST: itemsPOST } = await import('@/app/api/items/route')

      const requestBody = {
        title: 'Test Item with Images',
        description: 'This is a test item with images',
        price: 50,
        category: 'DIGITAL',
        condition: 'LIKE_NEW',
        negotiable: false,
        contactPhone: '13900139000',
        policyAgreed: true,
        images: [
          { url: 'https://example.com/img1.jpg', sortOrder: 0 },
          { url: 'https://example.com/img2.png', sortOrder: 1 },
          { url: 'https://example.com/img3.webp', sortOrder: 2 },
        ],
      }

      const request = new Request('http://localhost:3000/api/items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
      })

      const response = await itemsPOST(request as any)
      const data = await response.json()

      expect(response.status).toBe(201)
      expect(data.item.images).toBeDefined()
      expect(data.item.images.length).toBe(3)

      // Clean up
      await prisma.item.delete({ where: { id: data.item.id } })
    })
  })

  /**
   * T026 [US1] Integration test for GET /api/items (guest feed)
   * Tests for guest access to item feed, ACTIVE items only, pagination
   */
  describe('GET /api/items (Guest Feed)', () => {
    beforeEach(async () => {
      // Create test items with different statuses
      await prisma.item.create({
        data: {
          sellerId: testUserId,
          title: 'Active Item 1',
          price: 100,
          category: 'TEXTBOOKS',
          condition: 'NEW',
          description: 'Active item for guest feed',
          contactPhone: '13800138000',
          status: 'ACTIVE',
        },
      })
      await prisma.item.create({
        data: {
          sellerId: testUserId,
          title: 'Active Item 2',
          price: 200,
          category: 'DIGITAL',
          condition: 'LIKE_NEW',
          description: 'Another active item',
          contactPhone: '13800138000',
          status: 'ACTIVE',
        },
      })
      await prisma.item.create({
        data: {
          sellerId: testUserId,
          title: 'Sold Item',
          price: 50,
          category: 'DAILY',
          condition: 'GOOD',
          description: 'Sold item (not visible in guest feed)',
          contactPhone: '13800138000',
          status: 'SOLD',
        },
      })
      await prisma.item.create({
        data: {
          sellerId: testUserId,
          title: 'Removed Item',
          price: 75,
          category: 'CLOTHING',
          condition: 'FAIR',
          description: 'Removed item (not visible in guest feed)',
          contactPhone: '13800138000',
          status: 'REMOVED',
        },
      })
    })

    it('should return only ACTIVE items without authentication', async () => {
      const { GET: itemsGET } = await import('@/app/api/items/route')

      const request = new Request('http://localhost:3000/api/items', {
        method: 'GET',
      })

      const response = await itemsGET(request as any)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.data).toBeDefined()
      expect(Array.isArray(data.data)).toBe(true)

      // Should only contain ACTIVE items
      data.data.forEach((item: any) => {
        expect(item.status).toBe('ACTIVE')
      })

      // Should not contain SOLD or REMOVED items
      const soldItem = data.data.find((i: any) => i.title === 'Sold Item')
      const removedItem = data.data.find((i: any) => i.title === 'Removed Item')
      expect(soldItem).toBeUndefined()
      expect(removedItem).toBeUndefined()
    })

    it('should support pagination', async () => {
      const { GET: itemsGET } = await import('@/app/api/items/route')

      // Request first page with page size 1
      const request = new Request('http://localhost:3000/api/items?page=1&pageSize=1', {
        method: 'GET',
      })

      const response = await itemsGET(request as any)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.data.length).toBeLessThanOrEqual(1)
      expect(data.meta).toBeDefined()
      expect(data.meta.page).toBe(1)
      expect(data.meta.pageSize).toBe(1)
      expect(data.meta.totalCount).toBeGreaterThanOrEqual(2) // At least the 2 active items
    })

    it('should return items with thumbnail URL', async () => {
      const { GET: itemsGET } = await import('@/app/api/items/route')

      const request = new Request('http://localhost:3000/api/items', {
        method: 'GET',
      })

      const response = await itemsGET(request as any)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.data.length).toBeGreaterThan(0)

      // Each item should have thumbnail (may be null if no images)
      data.data.forEach((item: any) => {
        expect(item).toHaveProperty('thumbnail')
      })
    })

    it('should support category filter for authenticated users', async () => {
      const { cookies } = await import('next/headers')
      vi.mocked(cookies).mockReturnValue({
        get: vi.fn((name) => {
          if (name === 'token') return { value: testUserToken }
          return undefined
        }),
        set: vi.fn(),
        delete: vi.fn(),
      } as any)

      const { GET: itemsGET } = await import('@/app/api/items/route')

      const request = new Request('http://localhost:3000/api/items?category=TEXTBOOKS', {
        method: 'GET',
      })

      const response = await itemsGET(request as any)
      const data = await response.json()

      expect(response.status).toBe(200)
      // All returned items should be TEXTBOOKS category
      data.data.forEach((item: any) => {
        expect(item.category).toBe('TEXTBOOKS')
      })
    })

    it('should support sort options', async () => {
      const { GET: itemsGET } = await import('@/app/api/items/route')

      // Test price ascending sort
      const request = new Request('http://localhost:3000/api/items?sort=price_asc', {
        method: 'GET',
      })

      const response = await itemsGET(request as any)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.data.length).toBeGreaterThanOrEqual(2)

      // Items should be sorted by price ascending
      const prices = data.data.map((item: any) => parseFloat(item.price))
      for (let i = 1; i < prices.length; i++) {
        expect(prices[i]).toBeGreaterThanOrEqual(prices[i - 1])
      }
    })

    it('should return empty array when no items exist', async () => {
      // Clean up all items first
      await prisma.item.deleteMany({})

      const { GET: itemsGET } = await import('@/app/api/items/route')

      const request = new Request('http://localhost:3000/api/items', {
        method: 'GET',
      })

      const response = await itemsGET(request as any)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.data).toEqual([])
      expect(data.meta.totalCount).toBe(0)
    })

    it('should return correct pagination metadata', async () => {
      const { GET: itemsGET } = await import('@/app/api/items/route')

      const request = new Request('http://localhost:3000/api/items?page=1&pageSize=10', {
        method: 'GET',
      })

      const response = await itemsGET(request as any)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.meta).toMatchObject({
        totalCount: expect.any(Number),
        page: 1,
        pageSize: 10,
        totalPages: expect.any(Number),
        hasNextPage: expect.any(Boolean),
        hasPrevPage: false,
      })
    })
  })

  /**
   * T083 [US4] Integration test for GET /api/my-items
   */
  describe('GET /api/my-items', () => {
    let otherUserId: string
    let otherUserToken: string

    beforeEach(async () => {
      // Create another user
      const otherUser = await prisma.user.create({
        data: {
          studentNo: `OTHER${Date.now()}`,
          passwordHash: 'hash',
          nickname: 'Other Seller',
        },
      })
      otherUserId = otherUser.id
      otherUserToken = await generateToken({
        userId: otherUserId,
        studentNo: otherUser.studentNo,
        role: 'USER',
        nickname: otherUser.nickname || undefined,
      })

      // Create items for test user with different statuses
      await prisma.item.create({
        data: {
          sellerId: testUserId,
          title: 'Active Item 1',
          price: 100,
          category: 'TEXTBOOKS',
          condition: 'NEW',
          description: 'Active item',
          contactPhone: '13800138000',
          status: 'ACTIVE',
        },
      })
      await prisma.item.create({
        data: {
          sellerId: testUserId,
          title: 'Sold Item',
          price: 200,
          category: 'DIGITAL',
          condition: 'LIKE_NEW',
          description: 'Sold item',
          contactPhone: '13800138000',
          status: 'SOLD',
        },
      })
      await prisma.item.create({
        data: {
          sellerId: testUserId,
          title: 'Removed Item',
          price: 300,
          category: 'DAILY',
          condition: 'GOOD',
          description: 'Removed item',
          contactPhone: '13800138000',
          status: 'REMOVED',
        },
      })
      // Create item for other user
      await prisma.item.create({
        data: {
          sellerId: otherUserId,
          title: 'Other User Item',
          price: 150,
          category: 'ELECTRONICS',
          condition: 'NEW',
          description: 'Other user item',
          contactPhone: '13800138000',
          status: 'ACTIVE',
        },
      })
    })

    afterEach(async () => {
      // Clean up all items and other user
      await prisma.item.deleteMany({ where: { sellerId: otherUserId } })
      await prisma.user.deleteMany({ where: { studentNo: { startsWith: 'OTHER' } } })
    })

    it('should require authentication', async () => {
      const { GET: myItemsGET } = await import('@/app/api/my-items/route')

      const request = new Request('http://localhost:3000/api/my-items', {
        method: 'GET',
      })

      const response = await myItemsGET(request as any)
      const data = await response.json()

      expect(response.status).toBe(401)
    })

    it('should return only current user items with all statuses', async () => {
      const { cookies } = await import('next/headers')
      vi.mocked(cookies).mockReturnValue({
        get: vi.fn((name) => {
          if (name === 'token') return { value: testUserToken }
          return undefined
        }),
        set: vi.fn(),
        delete: vi.fn(),
      } as any)

      const { GET: myItemsGET } = await import('@/app/api/my-items/route')

      const request = new Request('http://localhost:3000/api/my-items', {
        method: 'GET',
      })

      const response = await myItemsGET(request as any)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.items).toBeDefined()
      expect(data.items.length).toBeGreaterThanOrEqual(4) // testItemId + 3 created items

      // Should not include other user's items
      const otherUserItem = data.items.find((i: any) => i.title === 'Other User Item')
      expect(otherUserItem).toBeUndefined()

      // Should include all statuses
      const activeItem = data.items.find((i: any) => i.title === 'Active Item 1')
      expect(activeItem?.status).toBe('ACTIVE')

      const soldItem = data.items.find((i: any) => i.title === 'Sold Item')
      expect(soldItem?.status).toBe('SOLD')

      const removedItem = data.items.find((i: any) => i.title === 'Removed Item')
      expect(removedItem?.status).toBe('REMOVED')
    })

    it('should filter by status parameter', async () => {
      const { cookies } = await import('next/headers')
      vi.mocked(cookies).mockReturnValue({
        get: vi.fn((name) => {
          if (name === 'token') return { value: testUserToken }
          return undefined
        }),
        set: vi.fn(),
        delete: vi.fn(),
      } as any)

      const { GET: myItemsGET } = await import('@/app/api/my-items/route')

      const request = new Request('http://localhost:3000/api/my-items?status=ACTIVE', {
        method: 'GET',
      })

      const response = await myItemsGET(request as any)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.items.every((i: any) => i.status === 'ACTIVE')).toBe(true)
    })

    it('should support pagination', async () => {
      const { cookies } = await import('next/headers')
      vi.mocked(cookies).mockReturnValue({
        get: vi.fn((name) => {
          if (name === 'token') return { value: testUserToken }
          return undefined
        }),
        set: vi.fn(),
        delete: vi.fn(),
      } as any)

      const { GET: myItemsGET } = await import('@/app/api/my-items/route')

      const request = new Request('http://localhost:3000/api/my-items?page=1&pageSize=2', {
        method: 'GET',
      })

      const response = await myItemsGET(request as any)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.items.length).toBeLessThanOrEqual(2)
      expect(data.meta).toBeDefined()
      expect(data.meta.page).toBe(1)
      expect(data.meta.pageSize).toBe(2)
    })
  })

  /**
   * T084 [US4] Integration test for PATCH /api/items/[id] (edit)
   */
  describe('PATCH /api/items/[id]', () => {
    it('should update item fields for seller', async () => {
      const { cookies } = await import('next/headers')
      vi.mocked(cookies).mockReturnValue({
        get: vi.fn((name) => {
          if (name === 'token') return { value: testUserToken }
          return undefined
        }),
        set: vi.fn(),
        delete: vi.fn(),
      } as any)

      const { PATCH: itemPATCH } = await import('@/app/api/items/[id]/route')

      const updateData = {
        title: 'Updated Item Title',
        description: 'Updated description',
        price: 150,
        negotiable: false,
      }

      const request = new Request(`http://localhost:3000/api/items/${testItemId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updateData),
      })

      const response = await itemPATCH(request as any, { params: Promise.resolve({ id: testItemId }) })
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.item.title).toBe('Updated Item Title')
      expect(data.item.description).toBe('Updated description')
      expect(data.item.price).toBe('150.00')
      expect(data.item.negotiable).toBe(false)

      // Verify in database
      const updatedItem = await prisma.item.findUnique({ where: { id: testItemId } })
      expect(updatedItem?.title).toBe('Updated Item Title')
    })

    it('should reject update from non-seller', async () => {
      // Create another user and token
      const otherUser = await prisma.user.create({
        data: {
          studentNo: `HACKER${Date.now()}`,
          passwordHash: 'hash',
          nickname: 'Hacker',
        },
      })
      const otherToken = await generateToken({
        userId: otherUser.id,
        studentNo: otherUser.studentNo,
        role: 'USER',
        nickname: otherUser.nickname || undefined,
      })

      const { cookies } = await import('next/headers')
      vi.mocked(cookies).mockReturnValue({
        get: vi.fn((name) => {
          if (name === 'token') return { value: otherToken }
          return undefined
        }),
        set: vi.fn(),
        delete: vi.fn(),
      } as any)

      const { PATCH: itemPATCH } = await import('@/app/api/items/[id]/route')

      const request = new Request(`http://localhost:3000/api/items/${testItemId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: 'Hacked Title' }),
      })

      const response = await itemPATCH(request as any, { params: Promise.resolve({ id: testItemId }) })
      const data = await response.json()

      expect(response.status).toBe(403)
      expect(data.error).toContain('无权')

      // Clean up
      await prisma.user.delete({ where: { id: otherUser.id } })
    })

    it('should not allow updating seller or status fields', async () => {
      const { cookies } = await import('next/headers')
      vi.mocked(cookies).mockReturnValue({
        get: vi.fn((name) => {
          if (name === 'token') return { value: testUserToken }
          return undefined
        }),
        set: vi.fn(),
        delete: vi.fn(),
      } as any)

      const { PATCH: itemPATCH } = await import('@/app/api/items/[id]/route')

      const request = new Request(`http://localhost:3000/api/items/${testItemId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: 'Valid Update',
          sellerId: 'some-other-id', // Should be ignored
          status: 'SOLD', // Should be ignored
        }),
      })

      const response = await itemPATCH(request as any, { params: Promise.resolve({ id: testItemId }) })
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.item.sellerId).toBe(testUserId)
      expect(data.item.status).toBe('ACTIVE')
    })
  })

  /**
   * T085 [US4] Integration test for POST /api/my-items/[id]/mark-sold
   */
  describe('POST /api/my-items/[id]/mark-sold', () => {
    it('should mark item as sold for seller', async () => {
      const { cookies } = await import('next/headers')
      vi.mocked(cookies).mockReturnValue({
        get: vi.fn((name) => {
          if (name === 'token') return { value: testUserToken }
          return undefined
        }),
        set: vi.fn(),
        delete: vi.fn(),
      } as any)

      const { POST: markSoldPOST } = await import('@/app/api/my-items/[id]/mark-sold/route')

      const request = new Request(`http://localhost:3000/api/my-items/${testItemId}/mark-sold`, {
        method: 'POST',
      })

      const response = await markSoldPOST(request as any, { params: Promise.resolve({ id: testItemId }) })
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.item.status).toBe('SOLD')

      // Verify in database
      const updatedItem = await prisma.item.findUnique({ where: { id: testItemId } })
      expect(updatedItem?.status).toBe('SOLD')
    })

    it('should reject mark-sold from non-seller', async () => {
      const otherUser = await prisma.user.create({
        data: {
          studentNo: `HACKER2${Date.now()}`,
          passwordHash: 'hash',
        },
      })
      const otherToken = await generateToken({
        userId: otherUser.id,
        studentNo: otherUser.studentNo,
        role: 'USER',
      })

      const { cookies } = await import('next/headers')
      vi.mocked(cookies).mockReturnValue({
        get: vi.fn((name) => {
          if (name === 'token') return { value: otherToken }
          return undefined
        }),
        set: vi.fn(),
        delete: vi.fn(),
      } as any)

      const { POST: markSoldPOST } = await import('@/app/api/my-items/[id]/mark-sold/route')

      const request = new Request(`http://localhost:3000/api/my-items/${testItemId}/mark-sold`, {
        method: 'POST',
      })

      const response = await markSoldPOST(request as any, { params: Promise.resolve({ id: testItemId }) })
      const data = await response.json()

      expect(response.status).toBe(403)

      // Verify item is still ACTIVE
      const item = await prisma.item.findUnique({ where: { id: testItemId } })
      expect(item?.status).toBe('ACTIVE')

      // Clean up
      await prisma.user.delete({ where: { id: otherUser.id } })
    })

    it('should require authentication', async () => {
      const { POST: markSoldPOST } = await import('@/app/api/my-items/[id]/mark-sold/route')

      const request = new Request(`http://localhost:3000/api/my-items/${testItemId}/mark-sold`, {
        method: 'POST',
      })

      const response = await markSoldPOST(request as any, { params: Promise.resolve({ id: testItemId }) })

      expect(response.status).toBe(401)
    })
  })

  /**
   * T086 [US4] Integration test for DELETE /api/items/[id] (remove)
   */
  describe('DELETE /api/items/[id]', () => {
    it('should set status to REMOVED for seller', async () => {
      const { cookies } = await import('next/headers')
      vi.mocked(cookies).mockReturnValue({
        get: vi.fn((name) => {
          if (name === 'token') return { value: testUserToken }
          return undefined
        }),
        set: vi.fn(),
        delete: vi.fn(),
      } as any)

      const { DELETE: itemDELETE } = await import('@/app/api/items/[id]/route')

      const request = new Request(`http://localhost:3000/api/items/${testItemId}`, {
        method: 'DELETE',
      })

      const response = await itemDELETE(request as any, { params: Promise.resolve({ id: testItemId }) })
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.item.status).toBe('REMOVED')

      // Verify in database
      const updatedItem = await prisma.item.findUnique({ where: { id: testItemId } })
      expect(updatedItem?.status).toBe('REMOVED')
      // Item should still exist (soft delete)
      expect(updatedItem).not.toBeNull()
    })

    it('should reject delete from non-seller', async () => {
      const otherUser = await prisma.user.create({
        data: {
          studentNo: `HACKER3${Date.now()}`,
          passwordHash: 'hash',
        },
      })
      const otherToken = await generateToken({
        userId: otherUser.id,
        studentNo: otherUser.studentNo,
        role: 'USER',
      })

      const { cookies } = await import('next/headers')
      vi.mocked(cookies).mockReturnValue({
        get: vi.fn((name) => {
          if (name === 'token') return { value: otherToken }
          return undefined
        }),
        set: vi.fn(),
        delete: vi.fn(),
      } as any)

      const { DELETE: itemDELETE } = await import('@/app/api/items/[id]/route')

      const request = new Request(`http://localhost:3000/api/items/${testItemId}`, {
        method: 'DELETE',
      })

      const response = await itemDELETE(request as any, { params: Promise.resolve({ id: testItemId }) })

      expect(response.status).toBe(403)

      // Verify item is still ACTIVE
      const item = await prisma.item.findUnique({ where: { id: testItemId } })
      expect(item?.status).toBe('ACTIVE')

      // Clean up
      await prisma.user.delete({ where: { id: otherUser.id } })
    })

    it('should require authentication', async () => {
      const { DELETE: itemDELETE } = await import('@/app/api/items/[id]/route')

      const request = new Request(`http://localhost:3000/api/items/${testItemId}`, {
        method: 'DELETE',
      })

      const response = await itemDELETE(request as any, { params: Promise.resolve({ id: testItemId }) })

      expect(response.status).toBe(401)
    })
  })
})
