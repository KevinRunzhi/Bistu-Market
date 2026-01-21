import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { verifyToken } from './lib/auth'

// Routes that require authentication
const protectedRoutes = ['/items/', '/post', '/my-items']
// Routes that require admin role
const adminRoutes = ['/admin']

// Routes that should redirect authenticated users to feed
const authRoutes = ['/login', '/register']

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Get token from cookie
  const token = request.cookies.get('token')?.value

  // Verify token
  const payload = token ? await verifyToken(token) : null

  // Check if route requires authentication
  const isProtectedRoute = protectedRoutes.some((route) => pathname.includes(route))
  const isAdminRoute = adminRoutes.some((route) => pathname.includes(route))
  const isAuthRoute = authRoutes.some((route) => pathname.includes(route))

  // Redirect authenticated users away from auth pages
  if (payload && isAuthRoute) {
    return NextResponse.redirect(new URL('/feed', request.url))
  }

  // Require authentication for protected routes
  if (isProtectedRoute && !payload) {
    const loginUrl = new URL('/login', request.url)
    loginUrl.searchParams.set('returnUrl', pathname)
    return NextResponse.redirect(loginUrl)
  }

  // Require admin role for admin routes
  if (isAdminRoute) {
    if (!payload) {
      return NextResponse.redirect(new URL('/login', request.url))
    }
    if (payload.role !== 'ADMIN') {
      return NextResponse.redirect(new URL('/feed', request.url))
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - api routes that handle their own auth (API routes still protected)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public files (images, etc.)
     */
    '/((?!api/auth|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
