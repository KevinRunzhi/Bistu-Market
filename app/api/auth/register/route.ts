import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { hashPassword, generateToken } from '@/lib/auth'
import { setAuthCookie } from '@/lib/auth-server'
import { conflictError, validationError } from '@/lib/errors'

// POST /api/auth/register - Register a new user
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { studentNo, password, nickname } = body

    // Validate input
    const errors: Record<string, string[]> = {}
    if (!studentNo || studentNo.trim().length === 0) {
      errors.studentNo = ['学号不能为空']
    } else if (studentNo.length > 50) {
      errors.studentNo = ['学号不能超过50个字符']
    }

    if (!password || password.length < 8) {
      errors.password = ['密码至少需要8个字符']
    } else if (password.length > 100) {
      errors.password = ['密码不能超过100个字符']
    }

    if (nickname && nickname.length > 100) {
      errors.nickname = ['昵称不能超过100个字符']
    }

    if (Object.keys(errors).length > 0) {
      throw validationError(errors)
    }

    // Check if studentNo already exists
    const existingUser = await prisma.user.findUnique({
      where: { studentNo: studentNo.trim() },
    })

    if (existingUser) {
      if (existingUser.deletedAt) {
        // User was soft-deleted, create new account
        await prisma.user.delete({
          where: { id: existingUser.id },
        })
      } else {
        throw conflictError('该学号已被注册')
      }
    }

    // Hash password and create user
    const passwordHash = await hashPassword(password)

    const user = await prisma.user.create({
      data: {
        studentNo: studentNo.trim(),
        passwordHash,
        nickname: nickname?.trim() || null,
        role: 'USER',
      },
      select: {
        id: true,
        studentNo: true,
        nickname: true,
        role: true,
        createdAt: true,
      },
    })

    // Generate JWT token
    const token = await generateToken({
      userId: user.id,
      studentNo: user.studentNo,
      role: user.role,
      nickname: user.nickname || undefined,
    })

    // Set cookie
    await setAuthCookie(token)

    return NextResponse.json(
      {
        user,
      },
      { status: 201 }
    )
  } catch (error) {
    if (error instanceof Error && 'statusCode' in error) {
      const err = error as { statusCode: number; message: string; details?: Record<string, string[]> }
      return NextResponse.json(
        { error: err.message, details: err.details },
        { status: err.statusCode }
      )
    }
    console.error('Registration error:', error)
    return NextResponse.json(
      { error: '注册失败，请稍后重试' },
      { status: 500 }
    )
  }
}
