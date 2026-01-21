import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyPassword, generateToken } from '@/lib/auth'
import { setAuthCookie } from '@/lib/auth-server'
import { unauthorizedError, validationError } from '@/lib/errors'

// POST /api/auth/login - Login with student ID and password
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { studentNo, password } = body

    // Validate input
    const errors: Record<string, string[]> = {}
    if (!studentNo || studentNo.trim().length === 0) {
      errors.studentNo = ['请输入学号']
    }
    if (!password) {
      errors.password = ['请输入密码']
    }

    if (Object.keys(errors).length > 0) {
      throw validationError(errors)
    }

    // Find user
    const user = await prisma.user.findUnique({
      where: { studentNo: studentNo.trim() },
    })

    if (!user) {
      throw unauthorizedError('学号或密码错误')
    }

    // Check if user is deleted
    if (user.deletedAt) {
      throw unauthorizedError('该账号已被禁用')
    }

    // Verify password
    const isValid = await verifyPassword(password, user.passwordHash)
    if (!isValid) {
      throw unauthorizedError('学号或密码错误')
    }

    // Generate JWT token
    const token = await generateToken({
      userId: user.id,
      studentNo: user.studentNo,
      role: user.role,
      nickname: user.nickname || undefined,
    })

    // Set cookie
    await setAuthCookie(token)

    return NextResponse.json({
      user: {
        id: user.id,
        studentNo: user.studentNo,
        nickname: user.nickname,
        role: user.role,
        createdAt: user.createdAt,
      },
    })
  } catch (error) {
    if (error instanceof Error && 'statusCode' in error) {
      const err = error as { statusCode: number; message: string; details?: Record<string, string[]> }
      return NextResponse.json(
        { error: err.message, details: err.details },
        { status: err.statusCode }
      )
    }
    console.error('Login error:', error)
    return NextResponse.json(
      { error: '登录失败，请稍后重试' },
      { status: 500 }
    )
  }
}
