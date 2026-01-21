import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth-server'
import { unauthorizedError } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// GET /api/auth/me - Get current authenticated user
export async function GET(request: NextRequest) {
  try {
    const payload = await getCurrentUser()

    if (!payload) {
      throw unauthorizedError()
    }

    // Fetch fresh user data from database
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: {
        id: true,
        studentNo: true,
        nickname: true,
        role: true,
        createdAt: true,
      },
    })

    if (!user) {
      throw unauthorizedError()
    }

    return NextResponse.json({
      user,
    })
  } catch (error) {
    if (error instanceof Error && 'statusCode' in error) {
      const err = error as { statusCode: number; message: string }
      return NextResponse.json({ error: err.message }, { status: err.statusCode })
    }
    return NextResponse.json({ error: '获取用户信息失败' }, { status: 500 })
  }
}
