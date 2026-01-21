import { NextResponse } from 'next/server'
import { clearAuthCookie } from '@/lib/auth-server'

// POST /api/auth/logout - Logout current user
export async function POST() {
  await clearAuthCookie()

  return NextResponse.json({
    success: true,
  })
}
