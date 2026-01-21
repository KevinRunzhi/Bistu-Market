/**
 * T109 [US5] DELETE /api/admin/users/[id] route handler
 * Soft deletes user, marks all user's items as ADMIN_REMOVED via transaction
 * Creates AdminAction record, verifies admin role
 */
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth-server'

export async function DELETE(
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

    // Check if target user exists
    const targetUser = await prisma.user.findUnique({
      where: { id },
      include: {
        items: {
          select: { id: true },
        },
      },
    })

    if (!targetUser) {
      return NextResponse.json(
        { error: '用户不存在' },
        { status: 404 }
      )
    }

    // Prevent deleting admin users
    if (targetUser.role === 'ADMIN') {
      return NextResponse.json(
        { error: '无法删除管理员账户' },
        { status: 400 }
      )
    }

    // Prevent self-deletion
    if (targetUser.id === user.userId) {
      return NextResponse.json(
        { error: '无法删除自己的账户' },
        { status: 400 }
      )
    }

    // Soft delete user, mark all items as ADMIN_REMOVED, and create audit record
    await prisma.$transaction(async (tx) => {
      // Mark all user's items as ADMIN_REMOVED
      await tx.item.updateMany({
        where: { sellerId: id },
        data: { status: 'ADMIN_REMOVED' },
      })

      // Soft delete user
      await tx.user.update({
        where: { id },
        data: { deletedAt: new Date() },
      })

      // Create audit record
      await tx.adminAction.create({
        data: {
          adminId: user.userId,
          targetType: 'USER',
          targetId: id,
          action: 'DELETE_USER',
          reason: reason || null,
        },
      })
    })

    return NextResponse.json({
      success: true,
      message: '用户已删除',
    })
  } catch (error) {
    console.error('Error deleting user:', error)
    return NextResponse.json(
      { error: '删除用户失败' },
      { status: 500 }
    )
  }
}
