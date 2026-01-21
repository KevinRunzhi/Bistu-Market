/**
 * T088 [US4] GET /api/my-items route handler
 * Fetches current user's items with all statuses
 * Supports pagination and status filtering
 */
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth-server'

export async function GET(request: NextRequest) {
  try {
    // Check authentication
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json(
        { error: '请先登录' },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const pageSize = Math.min(parseInt(searchParams.get('pageSize') || '20'), 100)
    const statusFilter = searchParams.get('status')

    // Calculate offset
    const skip = (page - 1) * pageSize

    // Build where clause - only fetch current user's items
    const where: any = {
      sellerId: user.userId,
    }

    // Add status filter if provided
    if (statusFilter && ['ACTIVE', 'SOLD', 'REMOVED', 'ADMIN_REMOVED'].includes(statusFilter)) {
      where.status = statusFilter
    }

    // Fetch items with images
    const [items, totalCount] = await Promise.all([
      prisma.item.findMany({
        where,
        orderBy: [{ createdAt: 'desc' }],
        skip,
        take: pageSize,
        include: {
          images: {
            orderBy: { sortOrder: 'asc' },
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
    console.error('Error fetching my items:', error)
    return NextResponse.json(
      { error: '获取商品列表失败' },
      { status: 500 }
    )
  }
}
