/**
 * T107 [US5] PATCH /api/admin/items/[id]/remove route handler
 * Sets item status to ADMIN_REMOVED, creates AdminAction record
 * Verifies admin role
 */
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth-server'

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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

    const { id } = await params
    const body = await request.json()
    const { reason } = body

    // Check if item exists
    const item = await prisma.item.findUnique({
      where: { id },
    })

    if (!item) {
      return NextResponse.json(
        { error: '商品不存在' },
        { status: 404 }
      )
    }

    // Update item status to ADMIN_REMOVED and create audit record in transaction
    const updatedItem = await prisma.$transaction(async (tx) => {
      // Update item status
      const updated = await tx.item.update({
        where: { id },
        data: { status: 'ADMIN_REMOVED' },
        include: {
          images: {
            orderBy: { sortOrder: 'asc' },
          },
        },
      })

      // Create audit record
      await tx.adminAction.create({
        data: {
          adminId: user.userId,
          targetType: 'ITEM',
          targetId: id,
          action: 'REMOVE_ITEM',
          reason: reason || null,
        },
      })

      return updated
    })

    return NextResponse.json({
      success: true,
      item: {
        id: updatedItem.id,
        title: updatedItem.title,
        price: updatedItem.price.toString(),
        category: updatedItem.category,
        condition: updatedItem.condition,
        status: updatedItem.status,
        viewCount: updatedItem.viewCount,
        createdAt: updatedItem.createdAt.toISOString(),
        updatedAt: updatedItem.updatedAt.toISOString(),
        images: updatedItem.images,
      },
    })
  } catch (error) {
    console.error('Error removing item:', error)
    return NextResponse.json(
      { error: '删除商品失败' },
      { status: 500 }
    )
  }
}
