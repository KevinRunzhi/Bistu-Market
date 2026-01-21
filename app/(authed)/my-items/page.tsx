'use client'

/**
 * T092-T099 [US4] My Items page
 * Displays seller's items with status badges in Chinese
 * Provides edit, mark as sold, remove, and reactivate actions
 */
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { FullPageLoading, LoadingSpinner } from '@/components/ui/loading-spinner'
import { ItemStatus } from '@prisma/client'

// Status labels in Chinese
const STATUS_LABELS: Record<ItemStatus, string> = {
  ACTIVE: '在售',
  SOLD: '已售',
  REMOVED: '已下架',
  ADMIN_REMOVED: '管理员下架',
}

const STATUS_STYLES: Record<ItemStatus, string> = {
  ACTIVE: 'bg-green-100 text-green-800',
  SOLD: 'bg-gray-100 text-gray-800',
  REMOVED: 'bg-yellow-100 text-yellow-800',
  ADMIN_REMOVED: 'bg-red-100 text-red-800',
}

interface MyItem {
  id: string
  title: string
  price: string
  category: string
  condition: string
  status: ItemStatus
  negotiable: boolean
  viewCount: number
  thumbnail: string | null
  imageCount: number
  createdAt: string
  updatedAt: string
}

interface ApiResponse {
  items: MyItem[]
  meta: {
    totalCount: number
    page: number
    pageSize: number
    totalPages: number
    hasNextPage: boolean
    hasPrevPage: boolean
  }
}

type PageState = 'loading' | 'ready' | 'error'

export default function MyItemsPage() {
  const router = useRouter()
  const [items, setItems] = useState<MyItem[]>([])
  const [meta, setMeta] = useState<ApiResponse['meta'] | null>(null)
  const [pageState, setPageState] = useState<PageState>('loading')
  const [error, setError] = useState<string | null>(null)
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [page, setPage] = useState(1)
  const [actionLoading, setActionLoading] = useState<string | null>(null)

  const fetchItems = async (pageNum = 1, status = 'all') => {
    setPageState('loading')
    setError(null)

    try {
      const params = new URLSearchParams({
        page: pageNum.toString(),
        pageSize: '20',
      })

      if (status !== 'all') {
        params.append('status', status)
      }

      const response = await fetch(`/api/my-items?${params.toString()}`)
      if (!response.ok) {
        if (response.status === 401) {
          router.push('/login?returnUrl=/my-items')
          return
        }
        throw new Error('加载商品失败')
      }

      const data: ApiResponse = await response.json()
      setItems(data.items)
      setMeta(data.meta)
      setPage(pageNum)
      setPageState('ready')
    } catch (err) {
      setError(err instanceof Error ? err.message : '加载商品失败')
      setPageState('error')
    }
  }

  useEffect(() => {
    fetchItems(page, statusFilter)
  }, [])

  const handleStatusFilter = (status: string) => {
    setStatusFilter(status)
    setPage(1)
    fetchItems(1, status)
  }

  const handleMarkSold = async (itemId: string, title: string) => {
    if (!confirm(`确定要将 "${title}" 标记为已售吗？`)) {
      return
    }

    setActionLoading(itemId)
    try {
      const response = await fetch(`/api/my-items/${itemId}/mark-sold`, {
        method: 'POST',
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || '标记失败')
      }

      // Refresh items
      fetchItems(page, statusFilter)
    } catch (err) {
      alert(err instanceof Error ? err.message : '标记失败')
    } finally {
      setActionLoading(null)
    }
  }

  const handleRemove = async (itemId: string, title: string) => {
    if (!confirm(`确定要下架 "${title}" 吗？下架后可以重新上架。`)) {
      return
    }

    setActionLoading(itemId)
    try {
      const response = await fetch(`/api/items/${itemId}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || '下架失败')
      }

      // Refresh items
      fetchItems(page, statusFilter)
    } catch (err) {
      alert(err instanceof Error ? err.message : '下架失败')
    } finally {
      setActionLoading(null)
    }
  }

  const handleReactivate = async (itemId: string, title: string) => {
    if (!confirm(`确定要重新上架 "${title}" 吗？`)) {
      return
    }

    setActionLoading(itemId)
    try {
      const response = await fetch(`/api/items/${itemId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'ACTIVE' }),
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || '重新上架失败')
      }

      // Refresh items
      fetchItems(page, statusFilter)
    } catch (err) {
      alert(err instanceof Error ? err.message : '重新上架失败')
    } finally {
      setActionLoading(null)
    }
  }

  const handlePageChange = (newPage: number) => {
    if (meta && newPage >= 1 && newPage <= meta.totalPages) {
      fetchItems(newPage, statusFilter)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  if (pageState === 'loading') {
    return <FullPageLoading text="加载我的商品..." />
  }

  if (pageState === 'error') {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-red-50 border border-red-200 rounded-xl p-8 text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <button
            onClick={() => fetchItems(page, statusFilter)}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
          >
            重试
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">我的商品</h1>
          <p className="text-gray-500 mt-1">
            {meta ? `共 ${meta.totalCount} 件商品` : ''}
          </p>
        </div>
        <Link
          href="/post"
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
        >
          发布新商品
        </Link>
      </div>

      {/* Status Filter */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        <button
          onClick={() => handleStatusFilter('all')}
          className={`px-4 py-2 rounded-lg whitespace-nowrap ${
            statusFilter === 'all'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          全部
        </button>
        <button
          onClick={() => handleStatusFilter('ACTIVE')}
          className={`px-4 py-2 rounded-lg whitespace-nowrap ${
            statusFilter === 'ACTIVE'
              ? 'bg-green-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          在售中
        </button>
        <button
          onClick={() => handleStatusFilter('SOLD')}
          className={`px-4 py-2 rounded-lg whitespace-nowrap ${
            statusFilter === 'SOLD'
              ? 'bg-gray-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          已售出
        </button>
        <button
          onClick={() => handleStatusFilter('REMOVED')}
          className={`px-4 py-2 rounded-lg whitespace-nowrap ${
            statusFilter === 'REMOVED'
              ? 'bg-yellow-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          已下架
        </button>
        <button
          onClick={() => handleStatusFilter('ADMIN_REMOVED')}
          className={`px-4 py-2 rounded-lg whitespace-nowrap ${
            statusFilter === 'ADMIN_REMOVED'
              ? 'bg-red-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          管理员下架
        </button>
      </div>

      {/* Items Grid */}
      {items.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl">
          <svg
            className="mx-auto h-24 w-24 text-gray-300"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
            />
          </svg>
          <p className="mt-4 text-gray-500">
            {statusFilter === 'all'
              ? '还没有发布任何商品'
              : `没有${STATUS_LABELS[statusFilter as ItemStatus]}的商品`}
          </p>
          {statusFilter === 'all' && (
            <Link
              href="/post"
              className="inline-block mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              发布第一个商品
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item) => (
            <div key={item.id} className="bg-white rounded-xl shadow-sm overflow-hidden">
              {/* Image */}
              <Link href={`/items/${item.id}`} className="block aspect-4-3 bg-gray-100 relative">
                {item.thumbnail ? (
                  <Image
                    src={item.thumbnail}
                    alt={item.title}
                    fill
                    sizes="(max-width: 768px) 50vw, 33vw"
                    className="object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400">
                    <svg className="w-16 h-16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.5}
                        d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                      />
                    </svg>
                  </div>
                )}

                {/* Status Badge */}
                <div className={`absolute top-2 left-2 text-xs px-2 py-1 rounded ${STATUS_STYLES[item.status]}`}>
                  {STATUS_LABELS[item.status]}
                </div>

                {/* Image Count */}
                {item.imageCount > 0 && (
                  <div className="absolute top-2 right-2 bg-black/50 text-white text-xs px-2 py-1 rounded">
                    {item.imageCount} 张
                  </div>
                )}
              </Link>

              {/* Content */}
              <div className="p-4">
                <Link href={`/items/${item.id}`}>
                  <h3 className="font-medium text-gray-900 line-clamp-2 mb-2 hover:text-blue-600">
                    {item.title}
                  </h3>
                </Link>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-lg font-bold text-red-600">
                    ¥{parseFloat(item.price).toFixed(2)}
                  </span>
                  {item.negotiable && (
                    <span className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded">
                      可议价
                    </span>
                  )}
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  {item.status === 'ACTIVE' && (
                    <>
                      <Link
                        href={`/my-items/${item.id}/edit`}
                        className="flex-1 text-center py-2 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
                      >
                        编辑
                      </Link>
                      <button
                        onClick={() => handleMarkSold(item.id, item.title)}
                        disabled={actionLoading === item.id}
                        className="flex-1 py-2 text-sm bg-green-100 text-green-700 rounded-lg hover:bg-green-200 disabled:opacity-50 flex items-center justify-center gap-2"
                      >
                        {actionLoading === item.id ? (
                          <>
                            <LoadingSpinner size="sm" className="text-green-700" />
                            <span>处理中...</span>
                          </>
                        ) : (
                          '已售'
                        )}
                      </button>
                      <button
                        onClick={() => handleRemove(item.id, item.title)}
                        disabled={actionLoading === item.id}
                        className="py-2 px-3 text-sm bg-red-100 text-red-700 rounded-lg hover:bg-red-200 disabled:opacity-50"
                      >
                        下架
                      </button>
                    </>
                  )}
                  {item.status === 'REMOVED' && (
                    <button
                      onClick={() => handleReactivate(item.id, item.title)}
                      disabled={actionLoading === item.id}
                      className="w-full py-2 text-sm bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                      {actionLoading === item.id ? (
                        <>
                          <LoadingSpinner size="sm" className="text-blue-700" />
                          <span>处理中...</span>
                        </>
                      ) : (
                        '重新上架'
                      )}
                    </button>
                  )}
                  {item.status === 'SOLD' && (
                    <div className="w-full py-2 text-sm text-center text-gray-500">
                      该商品已售出
                    </div>
                  )}
                  {item.status === 'ADMIN_REMOVED' && (
                    <div className="w-full py-2 text-sm text-center text-red-500">
                      该商品被管理员下架
                    </div>
                  )}
                </div>

                {/* Meta */}
                <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
                  <span>{item.viewCount} 次浏览</span>
                  <span>{new Date(item.createdAt).toLocaleDateString('zh-CN')}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {meta && meta.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-8">
          <button
            onClick={() => handlePageChange(page - 1)}
            disabled={!meta.hasPrevPage}
            className="px-4 py-2 rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            上一页
          </button>

          <div className="flex items-center gap-1">
            {Array.from({ length: Math.min(meta.totalPages, 5) }, (_, i) => {
              let pageNum: number
              if (meta.totalPages <= 5) {
                pageNum = i + 1
              } else if (page <= 3) {
                pageNum = i + 1
              } else if (page >= meta.totalPages - 2) {
                pageNum = meta.totalPages - 4 + i
              } else {
                pageNum = page - 2 + i
              }

              return (
                <button
                  key={pageNum}
                  onClick={() => handlePageChange(pageNum)}
                  className={`min-w-[40px] px-3 py-2 rounded-lg border ${
                    pageNum === page
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  {pageNum}
                </button>
              )
            })}
          </div>

          <button
            onClick={() => handlePageChange(page + 1)}
            disabled={!meta.hasNextPage}
            className="px-4 py-2 rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            下一页
          </button>
        </div>
      )}
    </div>
  )
}
