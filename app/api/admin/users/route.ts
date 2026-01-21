/**
 * T108 [US5] GET /api/admin/users route handler
 * Fetches all users including soft-deleted
 * Supports search by studentNo/nickname
 * Verifies admin role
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
    const search = searchParams.get('search')

    // Calculate offset
    const skip = (page - 1) * pageSize

    // Build where clause - admin can see ALL users including soft-deleted
    const where: any = {}

    if (search) {
      where.OR = [
        { studentNo: { contains: search, mode: 'insensitive' } },
        { nickname: { contains: search, mode: 'insensitive' } },
      ]
    }

    // Fetch users with item count
    const [users, totalCount] = await Promise.all([
      prisma.user.findMany({
        where,
        orderBy: [{ createdAt: 'desc' }],
        skip,
        take: pageSize,
        select: {
          id: true,
          studentNo: true,
          nickname: true,
          role: true,
          deletedAt: true,
          createdAt: true,
          _count: {
            select: {
              items: true,
            },
          },
        },
      }),
      prisma.user.count({ where }),
    ])

    // Format users for response
    const formattedUsers = users.map((u) => ({
      id: u.id,
      studentNo: u.studentNo,
      nickname: u.nickname,
      role: u.role,
      deletedAt: u.deletedAt?.toISOString() || null,
      createdAt: u.createdAt.toISOString(),
      itemCount: u._count.items,
      activeItemCount: 0, // Will be populated separately if needed
    }))

    // Calculate pagination metadata
    const totalPages = Math.ceil(totalCount / pageSize)
    const hasNextPage = page < totalPages
    const hasPrevPage = page > 1

    return NextResponse.json({
      users: formattedUsers,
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
    console.error('Error fetching admin users:', error)
    return NextResponse.json(
      { error: '获取用户列表失败' },
      { status: 500 }
    )
  }
}
