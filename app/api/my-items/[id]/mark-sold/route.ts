/**
 * T090 [US4] POST /api/my-items/[id]/mark-sold route handler
 * Sets item status to SOLD, verifies seller ownership
 */
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth-server'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Check authentication
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json(
        { error: '请先登录' },
        { status: 401 }
      )
    }

    const { id } = await params

    // Fetch item to verify ownership
    const item = await prisma.item.findUnique({
      where: { id },
    })

    if (!item) {
      return NextResponse.json(
        { error: '商品不存在' },
        { status: 404 }
      )
    }

    // Verify seller ownership
    if (item.sellerId !== user.userId) {
      return NextResponse.json(
        { error: '无权修改此商品' },
        { status: 403 }
      )
    }

    // Update status to SOLD
    const updatedItem = await prisma.item.update({
      where: { id },
      data: { status: 'SOLD' },
      include: {
        images: {
          orderBy: { sortOrder: 'asc' },
        },
      },
    })

    return NextResponse.json({
      success: true,
      item: {
        id: updatedItem.id,
        sellerId: updatedItem.sellerId,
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
    console.error('Error marking item as sold:', error)
    return NextResponse.json(
      { error: '标记商品失败' },
      { status: 500 }
    )
  }
}
