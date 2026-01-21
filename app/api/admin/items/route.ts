/**
 * T106 [US5] GET /api/admin/items route handler
 * Fetches all items across all statuses with seller info
 * Verifies admin role, supports filtering by status and userId
 */
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth-server'

export async function GET(request: NextRequest) {
  try {
    // Check authentication and admin role
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json(
        { error: '请先登录' },
        { status: 401 }
      )
    }

    if (user.role !== 'ADMIN') {
      return NextResponse.json(
        { error: '无权访问此接口' },
        { status: 403 }
      )
    }

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const pageSize = Math.min(parseInt(searchParams.get('pageSize') || '50'), 100)
    const statusFilter = searchParams.get('status')
    const sellerId = searchParams.get('sellerId')

    // Calculate offset
    const skip = (page - 1) * pageSize

    // Build where clause - admin can see ALL items (no status filter by default)
    const where: any = {}

    if (statusFilter && ['ACTIVE', 'SOLD', 'REMOVED', 'ADMIN_REMOVED'].includes(statusFilter)) {
      where.status = statusFilter
    }

    if (sellerId) {
      where.sellerId = sellerId
    }

    // Fetch items with seller info and first image
    const [items, totalCount] = await Promise.all([
      prisma.item.findMany({
        where,
        orderBy: [{ createdAt: 'desc' }],
        skip,
        take: pageSize,
        include: {
          seller: {
            select: {
              id: true,
              studentNo: true,
              nickname: true,
              role: true,
              deletedAt: true,
            },
          },
          images: {
            orderBy: { sortOrder: 'asc' },
            take: 1,
          },
        },
      }),
      prisma.item.count({ where }),
    ])

    // Format items for response
    const formattedItems = items.map((item) => ({
      id: item.id,
      title: item.title,
      price: item.price.toString(),
      category: item.category,
      condition: item.condition,
      status: item.status,
      negotiable: item.negotiable,
      viewCount: item.viewCount,
      createdAt: item.createdAt.toISOString(),
      updatedAt: item.updatedAt.toISOString(),
      thumbnail: item.images[0]?.url || null,
      imageCount: item.images.length,
      seller: {
        id: item.seller.id,
        studentNo: item.seller.studentNo,
        nickname: item.seller.nickname,
        role: item.seller.role,
        isDeleted: item.seller.deletedAt !== null,
      },
    }))

    // Calculate pagination metadata
    const totalPages = Math.ceil(totalCount / pageSize)
    const hasNextPage = page < totalPages
    const hasPrevPage = page > 1

    return NextResponse.json({
      items: formattedItems,
      meta: {
        totalCount,
        page,
        pageSize,
        totalPages,
        hasNextPage,
        hasPrevPage,
      },
    })
  } catch (error) {
    console.error('Error fetching admin items:', error)
    return NextResponse.json(
      { error: '获取商品列表失败' },
      { status: 500 }
    )
  }
}
