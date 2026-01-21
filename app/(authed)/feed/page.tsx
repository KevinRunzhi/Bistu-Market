'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ItemGrid } from '@/components/ItemGrid'
import { SearchBar } from '@/components/SearchBar'
import { CategoryFilter } from '@/components/CategoryFilter'
import { SortOptions } from '@/components/SortOptions'

interface Item {
  id: string
  title: string
  price: string
  category: string
  status: string
  negotiable: boolean
  viewCount: number
  thumbnail: string | null
  createdAt: string
}

interface Meta {
  totalCount: number
  page: number
  pageSize: number
  totalPages: number
  hasNextPage: boolean
  hasPrevPage: boolean
}

interface ApiResponse {
  data: Item[]
  meta: Meta
}

export default function FeedPage() {
  const router = useRouter()
  const [items, setItems] = useState<Item[]>([])
  const [meta, setMeta] = useState<Meta | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState<string>('all')
  const [sort, setSort] = useState('newest')
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  // Check auth status
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await fetch('/api/auth/me')
        setIsAuthenticated(res.ok)
      } catch {
        setIsAuthenticated(false)
      }
    }
    checkAuth()
  }, [])

  const fetchItems = async (pageNum = 1, searchQuery = '', categoryFilter = '', sortOption = 'newest') => {
    setLoading(true)
    setError(null)

    try {
      const params = new URLSearchParams({
        page: pageNum.toString(),
        pageSize: '20',
      })

      if (searchQuery && isAuthenticated) {
        params.append('search', searchQuery)
      }
      if (categoryFilter !== 'all' && isAuthenticated) {
        params.append('category', categoryFilter)
      }
      params.append('sort', sortOption)

      const response = await fetch(`/api/items?${params.toString()}`)
      if (!response.ok) {
        if (response.status === 401) {
          // Redirect to login with return URL
          router.push(`/login?returnUrl=/feed`)
          return
        }
        throw new Error('加载商品失败')
      }
      const data: ApiResponse = await response.json()
      setItems(data.data)
      setMeta(data.meta)
      setPage(pageNum)
    } catch (err) {
      setError(err instanceof Error ? err.message : '加载商品失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchItems(page, search, category, sort)
  }, [])

  const handleSearch = (value: string) => {
    if (!isAuthenticated) {
      // SearchBar will show login prompt
      return
    }
    setSearch(value)
    setPage(1)
    fetchItems(1, value, category, sort)
  }

  const handleCategoryChange = (value: string) => {
    if (!isAuthenticated) {
      // CategoryFilter will show login prompt
      return
    }
    setCategory(value)
    setPage(1)
    fetchItems(1, search, value, sort)
  }

  const handleSortChange = (value: string) => {
    if (!isAuthenticated) {
      // SortOptions will show login prompt
      return
    }
    setSort(value)
    setPage(1)
    fetchItems(page, search, category, value)
  }

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && (!meta || newPage <= meta.totalPages)) {
      fetchItems(newPage, search, category, sort)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">校园二手市场</h1>
        <p className="text-gray-500 mt-1">浏览校园内的二手物品交易</p>
      </div>

      {/* Search and Filters */}
      <div className="mb-6 space-y-4">
        <SearchBar defaultValue={search} onSearch={handleSearch} />
        <div className="flex flex-wrap gap-4">
          <CategoryFilter value={category} onChange={handleCategoryChange} />
          <SortOptions value={sort} onChange={handleSortChange} />
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
          <p className="text-red-600">{error}</p>
          <button
            onClick={() => fetchItems(page, search, category, sort)}
            className="mt-3 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
          >
            重试
          </button>
        </div>
      )}

      {/* Items Grid */}
      {!error && <ItemGrid items={items} loading={loading} />}

      {/* Pagination */}
      {!loading && !error && meta && meta.totalPages > 1 && (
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

      {/* Page Info */}
      {!loading && !error && meta && (
        <div className="text-center mt-4 text-sm text-gray-500">
          共 {meta.totalCount} 件商品，第 {page} / {meta.totalPages} 页
        </div>
      )}
    </div>
  )
}
