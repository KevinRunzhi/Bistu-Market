import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth-server'
import { unauthorizedError, notFoundError } from '@/lib/auth'

// GET /api/items/[id] - Get item details (requires login)
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser()

    if (!user) {
      throw unauthorizedError('请先登录')
    }

    const { id } = await params

    // Fetch item with all images and seller info
    const item = await prisma.item.findUnique({
      where: { id },
      include: {
        images: {
          orderBy: { sortOrder: 'asc' },
        },
        seller: {
          select: {
            id: true,
            nickname: true,
            studentNo: true,
          },
        },
      },
    })

    if (!item) {
      throw notFoundError()
    }

    // Check if item was removed
    if (item.status === 'REMOVED' || item.status === 'ADMIN_REMOVED') {
      return NextResponse.json({
        item: null,
        removed: true,
        message: '此商品已下架',
      })
    }

    // Format response
    const formattedItem = {
      id: item.id,
      sellerId: item.sellerId,
      title: item.title,
      price: item.price.toString(),
      category: item.category,
      condition: item.condition,
      description: item.description,
      negotiable: item.negotiable,
      status: item.status,
      viewCount: item.viewCount,
      createdAt: item.createdAt.toISOString(),
      updatedAt: item.updatedAt.toISOString(),
      seller: item.seller,
      images: item.images,
      // Contact info is included for display in ContactModal
      contactPhone: item.contactPhone,
      contactWechat: item.contactWechat,
    }

    return NextResponse.json({
      item: formattedItem,
    })
  } catch (error) {
    if (error instanceof Error && 'statusCode' in error) {
      const err = error as { statusCode: number; message: string }
      return NextResponse.json({ error: err.message }, { status: err.statusCode })
    }
    console.error('Error fetching item:', error)
    return NextResponse.json(
      { error: '获取商品详情失败' },
      { status: 500 }
    )
  }
}

/**
 * T089 [US4] PATCH /api/items/[id] - Update item fields
 * Verifies seller ownership before allowing updates
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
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

    const body = await request.json()
    const {
      title,
      description,
      price,
      category,
      condition,
      negotiable,
      contactPhone,
      contactWechat,
      images,
    } = body

    // Build update data with only allowed fields
    const updateData: any = {}

    if (title !== undefined) updateData.title = title.trim()
    if (description !== undefined) updateData.description = description.trim()
    if (price !== undefined) updateData.price = parseFloat(price)
    if (category !== undefined) updateData.category = category
    if (condition !== undefined) updateData.condition = condition
    if (negotiable !== undefined) updateData.negotiable = negotiable
    if (contactPhone !== undefined) updateData.contactPhone = contactPhone || null
    if (contactWechat !== undefined) updateData.contactWechat = contactWechat || null

    // Update item
    const updatedItem = await prisma.item.update({
      where: { id },
      data: updateData,
      include: {
        images: {
          orderBy: { sortOrder: 'asc' },
        },
      },
    })

    // Handle images update if provided
    if (images && Array.isArray(images)) {
      // Delete existing images
      await prisma.itemImage.deleteMany({
        where: { itemId: id },
      })

      // Create new images
      if (images.length > 0) {
        await prisma.itemImage.createMany({
          data: images.map((img: { url: string; sortOrder: number }) => ({
            itemId: id,
            url: img.url,
            sortOrder: img.sortOrder,
          })),
        })
      }

      // Re-fetch with updated images
      updatedItem.images = await prisma.itemImage.findMany({
        where: { itemId: id },
        orderBy: { sortOrder: 'asc' },
      })
    }

    return NextResponse.json({
      success: true,
      item: {
        id: updatedItem.id,
        sellerId: updatedItem.sellerId,
        title: updatedItem.title,
        price: updatedItem.price.toString(),
        category: updatedItem.category,
        condition: updatedItem.condition,
        description: updatedItem.description,
        negotiable: updatedItem.negotiable,
        status: updatedItem.status,
        contactPhone: updatedItem.contactPhone,
        contactWechat: updatedItem.contactWechat,
        viewCount: updatedItem.viewCount,
        createdAt: updatedItem.createdAt.toISOString(),
        updatedAt: updatedItem.updatedAt.toISOString(),
        images: updatedItem.images,
      },
    })
  } catch (error) {
    console.error('Error updating item:', error)
    return NextResponse.json(
      { error: '更新商品失败' },
      { status: 500 }
    )
  }
}

/**
 * T091 [US4] DELETE /api/items/[id] - Remove item (soft delete)
 * Sets status to REMOVED, verifies seller ownership
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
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
        { error: '无权删除此商品' },
        { status: 403 }
      )
    }

    // Soft delete by setting status to REMOVED
    const updatedItem = await prisma.item.update({
      where: { id },
      data: { status: 'REMOVED' },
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
    console.error('Error deleting item:', error)
    return NextResponse.json(
      { error: '删除商品失败' },
      { status: 500 }
    )
  }
}
