/**
 * T087 [US4] Integration test for authorization
 * Tests that sellers can only edit/delete their own items
 */
import { describe, it, expect, beforeAll, beforeEach, afterEach, vi } from 'vitest'
import { prisma } from '@/lib/prisma'
import { generateToken } from '@/lib/auth'

// Mock cookies for testing
vi.mock('next/headers', () => ({
  cookies: vi.fn(),
}))

describe('Authorization Tests', () => {
  let seller1Id: string
  let seller1Token: string
  let seller2Id: string
  let seller2Token: string
  let seller1ItemId: string
  let seller2ItemId: string

  beforeAll(() => {
    process.env.JWT_SECRET = 'test-secret-key-for-authz-testing'
  })

  beforeEach(async () => {
    // Create two seller users
    const seller1 = await prisma.user.create({
      data: {
        studentNo: `SELLER1_${Date.now()}`,
        passwordHash: 'hash',
        nickname: 'Seller One',
      },
    })
    seller1Id = seller1.id
    seller1Token = await generateToken({
      userId: seller1Id,
      studentNo: seller1.studentNo,
      role: 'USER',
      nickname: seller1.nickname || undefined,
    })

    const seller2 = await prisma.user.create({
      data: {
        studentNo: `SELLER2_${Date.now()}`,
        passwordHash: 'hash',
        nickname: 'Seller Two',
      },
    })
    seller2Id = seller2.id
    seller2Token = await generateToken({
      userId: seller2Id,
      studentNo: seller2.studentNo,
      role: 'USER',
      nickname: seller2.nickname || undefined,
    })

    // Create items for each seller
    const item1 = await prisma.item.create({
      data: {
        sellerId: seller1Id,
        title: 'Seller 1 Item',
        price: 100,
        category: 'TEXTBOOKS',
        condition: 'NEW',
        description: 'Item from seller 1',
        contactPhone: '13800138000',
        status: 'ACTIVE',
      },
    })
    seller1ItemId = item1.id

    const item2 = await prisma.item.create({
      data: {
        sellerId: seller2Id,
        title: 'Seller 2 Item',
        price: 200,
        category: 'DIGITAL',
        condition: 'LIKE_NEW',
        description: 'Item from seller 2',
        contactPhone: '13900139000',
        status: 'ACTIVE',
      },
    })
    seller2ItemId = item2.id
  })

  afterEach(async () => {
    // Clean up
    await prisma.item.deleteMany({
      where: { id: { in: [seller1ItemId, seller2ItemId] } }
    })
    await prisma.user.deleteMany({
      where: { studentNo: { startsWith: 'SELLER' } }
    })
  })

  describe('PATCH /api/items/[id] - Edit Authorization', () => {
    it('should allow seller to edit their own item', async () => {
      const { cookies } = await import('next/headers')
      vi.mocked(cookies).mockReturnValue({
        get: vi.fn((name) => {
          if (name === 'token') return { value: seller1Token }
          return undefined
        }),
        set: vi.fn(),
        delete: vi.fn(),
      } as any)

      const { PATCH: itemPATCH } = await import('@/app/api/items/[id]/route')

      const request = new Request(`http://localhost:3000/api/items/${seller1ItemId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: 'Updated by Seller 1' }),
      })

      const response = await itemPATCH(request as any, { params: Promise.resolve({ id: seller1ItemId }) })

      expect(response.status).toBe(200)
    })

    it('should prevent seller from editing another seller item', async () => {
      const { cookies } = await import('next/headers')
      vi.mocked(cookies).mockReturnValue({
        get: vi.fn((name) => {
          if (name === 'token') return { value: seller1Token }
          return undefined
        }),
        set: vi.fn(),
        delete: vi.fn(),
      } as any)

      const { PATCH: itemPATCH } = await import('@/app/api/items/[id]/route')

      const request = new Request(`http://localhost:3000/api/items/${seller2ItemId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: 'Hacked Title' }),
      })

      const response = await itemPATCH(request as any, { params: Promise.resolve({ id: seller2ItemId }) })
      const data = await response.json()

      expect(response.status).toBe(403)
      expect(data.error).toBeDefined()

      // Verify item was not modified
      const item = await prisma.item.findUnique({ where: { id: seller2ItemId } })
      expect(item?.title).toBe('Seller 2 Item')
    })
  })

  describe('POST /api/my-items/[id]/mark-sold - Authorization', () => {
    it('should allow seller to mark their own item as sold', async () => {
      const { cookies } = await import('next/headers')
      vi.mocked(cookies).mockReturnValue({
        get: vi.fn((name) => {
          if (name === 'token') return { value: seller2Token }
          return undefined
        }),
        set: vi.fn(),
        delete: vi.fn(),
      } as any)

      const { POST: markSoldPOST } = await import('@/app/api/my-items/[id]/mark-sold/route')

      const request = new Request(`http://localhost:3000/api/my-items/${seller2ItemId}/mark-sold`, {
        method: 'POST',
      })

      const response = await markSoldPOST(request as any, { params: Promise.resolve({ id: seller2ItemId }) })

      expect(response.status).toBe(200)

      // Verify status changed
      const item = await prisma.item.findUnique({ where: { id: seller2ItemId } })
      expect(item?.status).toBe('SOLD')
    })

    it('should prevent seller from marking another seller item as sold', async () => {
      const { cookies } = await import('next/headers')
      vi.mocked(cookies).mockReturnValue({
        get: vi.fn((name) => {
          if (name === 'token') return { value: seller1Token }
          return undefined
        }),
        set: vi.fn(),
        delete: vi.fn(),
      } as any)

      const { POST: markSoldPOST } = await import('@/app/api/my-items/[id]/mark-sold/route')

      const request = new Request(`http://localhost:3000/api/my-items/${seller2ItemId}/mark-sold`, {
        method: 'POST',
      })

      const response = await markSoldPOST(request as any, { params: Promise.resolve({ id: seller2ItemId }) })

      expect(response.status).toBe(403)

      // Verify status did not change
      const item = await prisma.item.findUnique({ where: { id: seller2ItemId } })
      expect(item?.status).toBe('ACTIVE')
    })
  })

  describe('DELETE /api/items/[id] - Remove Authorization', () => {
    it('should allow seller to remove their own item', async () => {
      const { cookies } = await import('next/headers')
      vi.mocked(cookies).mockReturnValue({
        get: vi.fn((name) => {
          if (name === 'token') return { value: seller1Token }
          return undefined
        }),
        set: vi.fn(),
        delete: vi.fn(),
      } as any)

      const { DELETE: itemDELETE } = await import('@/app/api/items/[id]/route')

      const request = new Request(`http://localhost:3000/api/items/${seller1ItemId}`, {
        method: 'DELETE',
      })

      const response = await itemDELETE(request as any, { params: Promise.resolve({ id: seller1ItemId }) })

      expect(response.status).toBe(200)

      // Verify status changed to REMOVED
      const item = await prisma.item.findUnique({ where: { id: seller1ItemId } })
      expect(item?.status).toBe('REMOVED')
    })

    it('should prevent seller from removing another seller item', async () => {
      const { cookies } = await import('next/headers')
      vi.mocked(cookies).mockReturnValue({
        get: vi.fn((name) => {
          if (name === 'token') return { value: seller1Token }
          return undefined
        }),
        set: vi.fn(),
        delete: vi.fn(),
      } as any)

      const { DELETE: itemDELETE } = await import('@/app/api/items/[id]/route')

      const request = new Request(`http://localhost:3000/api/items/${seller2ItemId}`, {
        method: 'DELETE',
      })

      const response = await itemDELETE(request as any, { params: Promise.resolve({ id: seller2ItemId }) })

      expect(response.status).toBe(403)

      // Verify status did not change
      const item = await prisma.item.findUnique({ where: { id: seller2ItemId } })
      expect(item?.status).toBe('ACTIVE')
    })
  })

  describe('Cross-Seller Isolation', () => {
    it('should ensure seller1 cannot see seller2 items in /api/my-items', async () => {
      const { cookies } = await import('next/headers')
      vi.mocked(cookies).mockReturnValue({
        get: vi.fn((name) => {
          if (name === 'token') return { value: seller1Token }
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

      // Should only contain seller1's items
      const seller2Item = data.items.find((i: any) => i.id === seller2ItemId)
      expect(seller2Item).toBeUndefined()

      // Should contain seller1's item
      const seller1Item = data.items.find((i: any) => i.id === seller1ItemId)
      expect(seller1Item).toBeDefined()
    })

    it('should maintain isolation even after status change', async () => {
      // First mark seller1's item as sold
      const { cookies } = await import('next/headers')
      vi.mocked(cookies).mockReturnValue({
        get: vi.fn((name) => {
          if (name === 'token') return { value: seller1Token }
          return undefined
        }),
        set: vi.fn(),
        delete: vi.fn(),
      } as any)

      const markSoldRequest = new Request(`http://localhost:3000/api/my-items/${seller1ItemId}/mark-sold`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      })

      const { POST: markSoldPOST } = await import('@/app/api/my-items/[id]/mark-sold/route')
      await markSoldPOST(markSoldRequest as any, { params: Promise.resolve({ id: seller1ItemId }) })

      // Now check that seller2 still cannot access it
      vi.mocked(cookies).mockReturnValue({
        get: vi.fn((name) => {
          if (name === 'token') return { value: seller2Token }
          return undefined
        }),
        set: vi.fn(),
        delete: vi.fn(),
      } as any)

      const { PATCH: itemPATCH } = await import('@/app/api/items/[id]/route')

      const request = new Request(`http://localhost:3000/api/items/${seller1ItemId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: 'Should Not Work' }),
      })

      const response = await itemPATCH(request as any, { params: Promise.resolve({ id: seller1ItemId }) })

      expect(response.status).toBe(403)
    })
  })
})
