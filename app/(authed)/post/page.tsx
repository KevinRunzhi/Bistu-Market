'use client'

/**
 * T079-T080 [US3] Post item page
 * Renders PostItemForm component with loading, error, and success states
 * Protected by middleware - requires authentication
 */
import { useSearchParams } from 'next/navigation'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { PostItemForm } from '@/components/PostItemForm'

type PageState = 'loading' | 'ready' | 'success' | 'error'

export default function PostPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [pageState, setPageState] = useState<PageState>('loading')
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [currentUser, setCurrentUser] = useState<{ nickname: string | null | undefined; studentNo: string } | null>(null)

  useEffect(() => {
    // Check authentication client-side as fallback
    const checkAuth = async () => {
      try {
        const res = await fetch('/api/auth/me')
        if (!res.ok) {
          router.push('/login?returnUrl=/post')
          return
        }
        const data = await res.json()
        setCurrentUser({ nickname: data.user.nickname, studentNo: data.user.studentNo })
        setPageState('ready')
      } catch {
        router.push('/login?returnUrl=/post')
      }
    }

    checkAuth()
  }, [router])

  // Handle successful item post
  const handlePostSuccess = () => {
    setPageState('success')
    // Auto redirect after 2 seconds
    setTimeout(() => {
      router.push('/my-items')
    }, 2000)
  }

  // Handle post error
  const handlePostError = (error: string) => {
    setErrorMessage(error)
    setPageState('error')
  }

  if (pageState === 'loading') {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Loading skeleton */}
          <div className="bg-white rounded-xl shadow-sm p-6 animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/3 mb-6" />
            <div className="space-y-4">
              <div className="h-12 bg-gray-200 rounded" />
              <div className="h-32 bg-gray-200 rounded" />
              <div className="grid grid-cols-2 gap-4">
                <div className="h-12 bg-gray-200 rounded" />
                <div className="h-12 bg-gray-200 rounded" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="h-12 bg-gray-200 rounded" />
                <div className="h-12 bg-gray-200 rounded" />
              </div>
              <div className="h-48 bg-gray-200 rounded border-2 border-dashed" />
              <div className="h-6 bg-gray-200 rounded w-2/3" />
              <div className="grid grid-cols-2 gap-4">
                <div className="h-12 bg-gray-200 rounded" />
                <div className="h-12 bg-gray-200 rounded" />
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (pageState === 'success') {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-xl shadow-sm p-8 text-center">
            <div className="w-16 h-16 mx-auto mb-4 bg-green-100 rounded-full flex items-center justify-center">
              <svg
                className="w-8 h-8 text-green-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">发布成功！</h2>
            <p className="text-gray-600 mb-6">
              您的商品已成功发布，正在跳转到我的商品页面...
            </p>
            <button
              onClick={() => router.push('/my-items')}
              className="inline-block px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700"
            >
              立即查看
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      {/* Page header */}
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 mb-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">发布商品</h1>
            <p className="text-sm text-gray-600 mt-1">
              {currentUser ? `欢迎, ${currentUser.nickname || currentUser.studentNo}` : ''}
            </p>
          </div>
        </div>
      </div>

      {/* Error state */}
      {pageState === 'error' && errorMessage && (
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 mb-4">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center justify-between">
            <div className="flex items-center">
              <svg
                className="w-5 h-5 text-red-600 mr-2"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <span className="text-red-700">{errorMessage}</span>
            </div>
            <button
              onClick={() => {
                setErrorMessage(null)
                setPageState('ready')
              }}
              className="text-red-700 hover:text-red-900 font-medium text-sm"
            >
              关闭
            </button>
          </div>
        </div>
      )}

      {/* Post form */}
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <PostItemForm onSuccess={handlePostSuccess} />
      </div>

      {/* Help text */}
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h3 className="font-medium text-blue-900 mb-2">发布须知</h3>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• 请确保商品信息真实准确，图片清晰展示商品细节</li>
            <li>• 禁止发布违禁品、假冒伪劣商品</li>
            <li>• 发布成功后，您可以在「我的商品」中管理或下架商品</li>
          </ul>
        </div>
      </div>
    </div>
  )
}
