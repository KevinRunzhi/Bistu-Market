import Link from 'next/link'
import { getCurrentUser, clearAuthCookie } from '@/lib/auth-server'
import { redirect } from 'next/navigation'

export default async function AuthedLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const user = await getCurrentUser()

  if (!user) {
    redirect('/login')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/feed" className="text-xl font-bold text-blue-600">
              Bistu Market
            </Link>
            <nav className="flex items-center gap-6">
              <Link
                href="/feed"
                className="text-sm font-medium text-gray-700 hover:text-blue-600 transition-colors"
              >
                浏览
              </Link>
              <Link
                href="/post"
                className="text-sm font-medium text-gray-700 hover:text-blue-600 transition-colors"
              >
                发布商品
              </Link>
              <Link
                href="/my-items"
                className="text-sm font-medium text-gray-700 hover:text-blue-600 transition-colors"
              >
                我的商品
              </Link>
              {user.role === 'ADMIN' && (
                <Link
                  href="/admin"
                  className="text-sm font-medium text-gray-700 hover:text-blue-600 transition-colors"
                >
                  管理后台
                </Link>
              )}
              <div className="flex items-center gap-3 pl-4 border-l border-gray-200">
                <span className="text-sm text-gray-600">
                  {user.nickname || user.studentNo}
                </span>
                <form
                  action={async () => {
                    'use server'
                    await clearAuthCookie()
                    redirect('/login')
                  }}
                >
                  <button
                    type="submit"
                    className="text-sm font-medium text-gray-700 hover:text-blue-600 transition-colors"
                  >
                    退出
                  </button>
                </form>
              </div>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main>{children}</main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <p className="text-center text-sm text-gray-500">
            © 2026 Bistu Market. 校园二手交易平台
          </p>
        </div>
      </footer>
    </div>
  )
}
