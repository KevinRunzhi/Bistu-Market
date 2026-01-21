'use client'

/**
 * T094 [US4] Edit item page
 * Pre-fills PostItemForm with existing item data
 * Submits to PATCH /api/items/[id]
 */
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { PostItemForm, PostItemFormProps } from '@/components/PostItemForm'

interface EditItem {
  id: string
  title: string
  description: string
  price: string
  category: string
  condition: string
  negotiable: boolean
  contactPhone: string | null
  contactWechat: string | null
  images: { id: string; url: string; sortOrder: number }[]
}

type PageState = 'loading' | 'ready' | 'notFound' | 'forbidden' | 'error'

export default function EditItemPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const router = useRouter()
  const [itemId, setItemId] = useState('')
  const [item, setItem] = useState<EditItem | null>(null)
  const [pageState, setPageState] = useState<PageState>('loading')

  useEffect(() => {
    params.then((p) => setItemId(p.id))
  }, [params])

  useEffect(() => {
    if (!itemId) return

    const fetchItem = async () => {
      setPageState('loading')

      try {
        const response = await fetch(`/api/items/${itemId}`)
        const data = await response.json()

        if (!response.ok) {
          if (response.status === 401) {
            router.push(`/login?returnUrl=/my-items/${itemId}/edit`)
            return
          }
          if (response.status === 403) {
            setPageState('forbidden')
            return
          }
          if (response.status === 404 || data.removed) {
            setPageState('notFound')
            return
          }
          throw new Error(data.error || '加载商品失败')
        }

        setItem(data.item)
        setPageState('ready')
      } catch (err) {
        setPageState('error')
      }
    }

    fetchItem()
  }, [itemId, router])

  const handleEditSuccess = () => {
    // Redirect back to my items page
    router.push('/my-items?editSuccess=true')
  }

  if (pageState === 'loading') {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-xl shadow-sm p-6 animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-6" />
          <div className="space-y-4">
            <div className="h-12 bg-gray-200 rounded" />
            <div className="h-32 bg-gray-200 rounded" />
            <div className="grid grid-cols-2 gap-4">
              <div className="h-12 bg-gray-200 rounded" />
              <div className="h-12 bg-gray-200 rounded" />
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (pageState === 'notFound') {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-gray-50 border border-gray-200 rounded-xl p-8 text-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">商品不存在</h2>
          <p className="text-gray-500 mb-4">该商品已被删除或从未存在</p>
          <button
            onClick={() => router.push('/my-items')}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            返回我的商品
          </button>
        </div>
      </div>
    )
  }

  if (pageState === 'forbidden') {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-8 text-center">
          <h2 className="text-xl font-semibold text-yellow-900 mb-2">无权访问</h2>
          <p className="text-yellow-700 mb-4">您只能编辑自己发布的商品</p>
          <button
            onClick={() => router.push('/my-items')}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            返回我的商品
          </button>
        </div>
      </div>
    )
  }

  if (pageState === 'error' || !item) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-red-50 border border-red-200 rounded-xl p-8 text-center">
          <p className="text-red-600 mb-4">加载商品失败</p>
          <button
            onClick={() => router.push('/my-items')}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
          >
            返回我的商品
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Page header */}
      <div className="mb-4">
        <button
          onClick={() => router.back()}
          className="text-sm text-gray-500 hover:text-gray-700 mb-2 flex items-center gap-1"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          返回
        </button>
        <h1 className="text-2xl font-bold text-gray-900">编辑商品</h1>
      </div>

      {/* Edit form - we need to create an EditItemForm component or modify PostItemForm */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <p className="text-gray-600 mb-4">
          编辑商品信息。商品图片无法在编辑时修改，请在发布时仔细选择。
        </p>

        {/* Simplified edit form */}
        <EditItemForm item={item} onSuccess={handleEditSuccess} />
      </div>
    </div>
  )
}

/**
 * Simplified edit form component
 * Reuses form fields from PostItemForm but for editing
 */
function EditItemForm({
  item,
  onSuccess,
}: {
  item: EditItem
  onSuccess: () => void
}) {
  const router = useRouter()

  const [title, setTitle] = useState(item.title)
  const [description, setDescription] = useState(item.description)
  const [price, setPrice] = useState(item.price)
  const [category, setCategory] = useState(item.category)
  const [condition, setCondition] = useState(item.condition)
  const [negotiable, setNegotiable] = useState(item.negotiable)
  const [contactPhone, setContactPhone] = useState(item.contactPhone || '')
  const [contactWechat, setContactWechat] = useState(item.contactWechat || '')

  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  const CATEGORIES = [
    { value: 'TEXTBOOKS', label: '教材书籍' },
    { value: 'DIGITAL', label: '数码产品' },
    { value: 'DAILY', label: '日用百货' },
    { value: 'CLOTHING', label: '服装配饰' },
    { value: 'ELECTRONICS', label: '电子产品' },
    { value: 'SPORTS', label: '运动户外' },
    { value: 'HOBBY', label: '爱好收藏' },
    { value: 'OTHER', label: '其他' },
  ]

  const CONDITIONS = [
    { value: 'NEW', label: '全新' },
    { value: 'LIKE_NEW', label: '九成新' },
    { value: 'GOOD', label: '八成新' },
    { value: 'FAIR', label: '七成新及以下' },
  ]

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {}

    if (!title.trim()) {
      newErrors.title = '标题不能为空'
    } else if (title.length < 5) {
      newErrors.title = '标题至少需要5个字符'
    } else if (title.length > 100) {
      newErrors.title = '标题不能超过100个字符'
    }

    if (!description.trim()) {
      newErrors.description = '描述不能为空'
    } else if (description.length < 10) {
      newErrors.description = '描述至少需要10个字符'
    } else if (description.length > 2000) {
      newErrors.description = '描述不能超过2000个字符'
    }

    const priceNum = parseFloat(price)
    if (isNaN(priceNum)) {
      newErrors.price = '请输入价格'
    } else if (priceNum < 0.01) {
      newErrors.price = '价格不能低于0.01元'
    } else if (priceNum > 999999.99) {
      newErrors.price = '价格不能高于999999.99元'
    }

    if (!category) {
      newErrors.category = '请选择商品分类'
    }

    if (!condition) {
      newErrors.condition = '请选择商品成色'
    }

    if (!contactPhone.trim() && !contactWechat.trim()) {
      newErrors.contactPhone = '请至少填写一种联系方式'
    } else if (contactPhone && !/^1[3-9]\d{9}$/.test(contactPhone.trim())) {
      newErrors.contactPhone = '手机号格式不正确'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    setIsSubmitting(true)
    setErrors({})

    try {
      const response = await fetch(`/api/items/${item.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          price: parseFloat(price),
          category,
          condition,
          negotiable,
          contactPhone: contactPhone.trim() || undefined,
          contactWechat: contactWechat.trim() || undefined,
          images: item.images,
        }),
      })

      if (response.ok) {
        onSuccess()
      } else {
        const data = await response.json()
        setErrors({ general: data.error || '更新失败，请重试' })
      }
    } catch (err) {
      setErrors({ general: '网络错误，请检查连接后重试' })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {errors.general && (
        <div className="p-4 bg-red-50 text-red-700 rounded-lg">
          {errors.general}
        </div>
      )}

      {/* Title */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          标题 <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="请输入商品标题（5-100字符）"
          className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
            errors.title ? 'border-red-500' : 'border-gray-300'
          }`}
        />
        {errors.title && <p className="mt-1 text-sm text-red-600">{errors.title}</p>}
      </div>

      {/* Description */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          描述 <span className="text-red-500">*</span>
        </label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="请详细描述商品的品牌、型号、购买时间、使用情况等"
          rows={4}
          className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
            errors.description ? 'border-red-500' : 'border-gray-300'
          }`}
        />
        {errors.description && <p className="mt-1 text-sm text-red-600">{errors.description}</p>}
      </div>

      {/* Price and Category */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            价格（元）<span className="text-red-500">*</span>
          </label>
          <input
            type="number"
            step="0.01"
            min="0.01"
            max="999999.99"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="0.00"
            className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.price ? 'border-red-500' : 'border-gray-300'
            }`}
          />
          {errors.price && <p className="mt-1 text-sm text-red-600">{errors.price}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            分类 <span className="text-red-500">*</span>
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white ${
              errors.category ? 'border-red-500' : 'border-gray-300'
            }`}
          >
            {CATEGORIES.map((cat) => (
              <option key={cat.value} value={cat.value}>
                {cat.label}
              </option>
            ))}
          </select>
          {errors.category && <p className="mt-1 text-sm text-red-600">{errors.category}</p>}
        </div>
      </div>

      {/* Condition and Negotiable */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            成色 <span className="text-red-500">*</span>
          </label>
          <select
            value={condition}
            onChange={(e) => setCondition(e.target.value)}
            className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white ${
              errors.condition ? 'border-red-500' : 'border-gray-300'
            }`}
          >
            {CONDITIONS.map((cond) => (
              <option key={cond.value} value={cond.value}>
                {cond.label}
              </option>
            ))}
          </select>
          {errors.condition && <p className="mt-1 text-sm text-red-600">{errors.condition}</p>}
        </div>

        <div className="flex items-end">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={negotiable}
              onChange={(e) => setNegotiable(e.target.checked)}
              className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
            />
            <span className="text-sm font-medium text-gray-700">价格可议</span>
          </label>
        </div>
      </div>

      {/* Contact Information */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            手机号 <span className="text-gray-400">（选填）</span>
          </label>
          <input
            type="tel"
            value={contactPhone}
            onChange={(e) => setContactPhone(e.target.value)}
            placeholder="请输入手机号"
            className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.contactPhone ? 'border-red-500' : 'border-gray-300'
            }`}
          />
          {errors.contactPhone && <p className="mt-1 text-sm text-red-600">{errors.contactPhone}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            微信号 <span className="text-gray-400">（选填）</span>
          </label>
          <input
            type="text"
            value={contactWechat}
            onChange={(e) => setContactWechat(e.target.value)}
            placeholder="请输入微信号"
            className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.contactWechat ? 'border-red-500' : 'border-gray-300'
            }`}
          />
        </div>
      </div>
      <p className="text-xs text-gray-500">请至少填写一种联系方式</p>

      {/* Current Images Info */}
      <div className="bg-gray-50 p-4 rounded-lg">
        <p className="text-sm text-gray-600">
          当前商品有 <span className="font-medium">{item.images.length}</span> 张图片
        </p>
        <p className="text-xs text-gray-500 mt-1">
          图片无法在编辑时修改，如需更换图片请删除商品后重新发布
        </p>
      </div>

      {/* Submit buttons */}
      <div className="flex gap-4">
        <button
          type="submit"
          disabled={isSubmitting}
          className="flex-1 py-3 px-6 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
        >
          {isSubmitting ? '保存中...' : '保存修改'}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="py-3 px-6 bg-gray-200 text-gray-900 font-medium rounded-lg hover:bg-gray-300 transition-colors"
          disabled={isSubmitting}
        >
          取消
        </button>
      </div>
    </form>
  )
}
