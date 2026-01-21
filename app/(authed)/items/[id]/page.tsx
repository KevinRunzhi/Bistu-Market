'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ItemGallery } from '@/components/ItemGallery'
import { ContactModal } from '@/components/ContactModal'
import { FullPageLoading } from '@/components/ui/loading-spinner'
import { ItemCategory, ItemCondition, ItemStatus } from '@prisma/client'

const CATEGORY_LABELS: Record<ItemCategory, string> = {
  TEXTBOOKS: '教材书籍',
  DIGITAL: '数码产品',
  DAILY: '日用百货',
  CLOTHING: '服装配饰',
  ELECTRONICS: '电子产品',
  SPORTS: '运动户外',
  HOBBY: '爱好收藏',
  OTHER: '其他',
}

const CONDITION_LABELS: Record<ItemCondition, string> = {
  NEW: '全新',
  LIKE_NEW: '九成新',
  GOOD: '八成新',
  FAIR: '七成新及以下',
}

const STATUS_LABELS: Record<ItemStatus, string> = {
  ACTIVE: '在售',
  SOLD: '已售',
  REMOVED: '已下架',
  ADMIN_REMOVED: '管理员下架',
}

interface Item {
  id: string
  sellerId: string
  title: string
  price: string
  category: string
  condition: string
  description: string
  negotiable: boolean
  status: string
  viewCount: number
  createdAt: string
  updatedAt: string
  seller: {
    id: string
    nickname: string | null
    studentNo: string
  }
  images: { id: string; url: string }[]
  contactPhone: string | null
  contactWechat: string | null
}

interface ApiResponse {
  item: Item | null
  removed?: boolean
  message?: string
  error?: string
}

export default function ItemDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const router = useRouter()
  const [id, setId] = useState('')
  const [item, setItem] = useState<Item | null>(null)
  const [removed, setRemoved] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showContact, setShowContact] = useState(false)

  useEffect(() => {
    params.then((p) => setId(p.id))
  }, [params])

  useEffect(() => {
    if (!id) return

    const fetchItem = async () => {
      setLoading(true)
      setError(null)

      try {
        // Increment view count
        fetch(`/api/items/${id}/view`, { method: 'POST' }).catch(() => {})

        // Fetch item details
        const response = await fetch(`/api/items/${id}`)
        const data: ApiResponse = await response.json()

        if (data.error || !response.ok) {
          if (response.status === 401) {
            router.push(`/login?returnUrl=/items/${id}`)
            return
          }
          throw new Error(data.error || '加载商品详情失败')
        }

        if (data.removed || !data.item) {
          setRemoved(true)
          return
        }

        setItem(data.item)
      } catch (err) {
        setError(err instanceof Error ? err.message : '加载商品详情失败')
      } finally {
        setLoading(false)
      }
    }

    fetchItem()
  }, [id, router])

  if (loading) {
    return <FullPageLoading text="加载商品详情..." />
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-red-50 border border-red-200 rounded-xl p-8 text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <button
            onClick={() => router.back()}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
          >
            返回
          </button>
        </div>
      </div>
    )
  }

  if (removed) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-gray-50 border border-gray-200 rounded-xl p-8 text-center">
          <svg
            className="w-16 h-16 mx-auto text-gray-400 mb-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M20 12H4"
            />
          </svg>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">此商品已下架</h2>
          <p className="text-gray-500 mb-4">该商品已被卖家下架或被管理员移除</p>
          <Link
            href="/feed"
            className="inline-block px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            返回浏览商品
          </Link>
        </div>
      </div>
    )
  }

  if (!item) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-gray-50 border border-gray-200 rounded-xl p-8 text-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">商品不存在</h2>
          <Link
            href="/feed"
            className="inline-block px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            返回浏览商品
          </Link>
        </div>
      </div>
    )
  }

  const priceNum = parseFloat(item.price)
  const isSold = item.status === 'SOLD'
  const isOwnItem = false // TODO: Check if current user is seller

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumb */}
      <Link href="/feed" className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700 mb-6">
        <svg className="w-4 h-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        返回商品列表
      </Link>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Left: Images */}
        <div>
          <ItemGallery images={item.images} title={item.title} />
        </div>

        {/* Right: Details */}
        <div className="space-y-6">
          {/* Title and Price */}
          <div>
            <div className="flex items-start justify-between mb-2">
              <h1 className="text-2xl font-bold text-gray-900 flex-1 mr-4">
                {item.title}
              </h1>
              {isSold && (
                <span className="flex-shrink-0 px-3 py-1 bg-gray-900 text-white text-sm rounded">
                  已售
                </span>
              )}
            </div>
            <p className="text-3xl font-bold text-red-600">
              ¥{priceNum.toFixed(2)}
              {item.negotiable && (
                <span className="text-sm font-normal text-gray-500 ml-2">
                  (可议价)
                </span>
              )}
            </p>
          </div>

          {/* Meta Info */}
          <div className="grid grid-cols-2 gap-4 py-4 border-y border-gray-200">
            <div>
              <p className="text-sm text-gray-500">分类</p>
              <p className="font-medium text-gray-900">
                {CATEGORY_LABELS[item.category as ItemCategory]}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500">成色</p>
              <p className="font-medium text-gray-900">
                {CONDITION_LABELS[item.condition as ItemCondition]}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500">浏览</p>
              <p className="font-medium text-gray-900">{item.viewCount} 次</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">状态</p>
              <p className="font-medium text-gray-900">
                {STATUS_LABELS[item.status as ItemStatus]}
              </p>
            </div>
          </div>

          {/* Description */}
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">商品描述</h2>
            <p className="text-gray-700 whitespace-pre-wrap">{item.description}</p>
          </div>

          {/* Seller Info */}
          <div className="py-4 border-t border-gray-200">
            <p className="text-sm text-gray-500 mb-1">卖家</p>
            <p className="font-medium text-gray-900">
              {item.seller.nickname || item.seller.studentNo}
            </p>
          </div>

          {/* Contact Button */}
          {isSold ? (
            <div className="py-4 border-t border-gray-200">
              <p className="text-center text-gray-500">该商品已售出，联系方式不再显示</p>
            </div>
          ) : (
            <button
              onClick={() => setShowContact(true)}
              className="w-full py-3 px-6 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
            >
              查看联系方式
            </button>
          )}

          {/* Timestamp */}
          <p className="text-xs text-gray-400 text-center">
            发布于 {new Date(item.createdAt).toLocaleString('zh-CN')}
          </p>
        </div>
      </div>

      {/* Contact Modal */}
      <ContactModal
        isOpen={showContact}
        onClose={() => setShowContact(false)}
        contactPhone={item.contactPhone}
        contactWechat={item.contactWechat}
        sellerNickname={item.seller.nickname}
      />
    </div>
  )
}
