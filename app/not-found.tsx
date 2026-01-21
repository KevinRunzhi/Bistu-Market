/**
 * T122 [Polish] 404 Not Found page
 * Displayed when a user navigates to a non-existent route
 */
import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="text-center">
        <h1 className="text-9xl font-bold text-gray-200 mb-4">404</h1>
        <h2 className="text-2xl font-semibold text-gray-900 mb-4">页面不存在</h2>
        <p className="text-gray-500 mb-8">
          抱歉，您访问的页面不存在或已被删除。
        </p>
        <div className="flex gap-4 justify-center">
          <Link
            href="/feed"
            className="px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
          >
            浏览商品
          </Link>
          <Link
            href="/post"
            className="px-6 py-3 bg-gray-200 text-gray-900 font-medium rounded-lg hover:bg-gray-300 transition-colors"
          >
            发布商品
          </Link>
        </div>
      </div>
    </div>
  )
}
