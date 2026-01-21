'use client'

/**
 * T073-T076 [US3] PostItemForm component
 * Fields: title, price, category[8], condition, description, negotiable, contact phone/WeChat, images, policy checkbox
 * Image upload widget with drag-and-drop or file picker, preview, remove, 1-9 images
 * Policy agreement checkbox (required)
 * Client-side validation (required fields, image count limits, price bounds)
 */
import { useState, useRef, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { LoadingSpinner } from '@/components/ui/loading-spinner'

// Categories in Chinese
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

// Conditions in Chinese
const CONDITIONS = [
  { value: 'NEW', label: '全新' },
  { value: 'LIKE_NEW', label: '九成新' },
  { value: 'GOOD', label: '八成新' },
  { value: 'FAIR', label: '七成新及以下' },
]

interface UploadedImage {
  id: string
  url: string
  file: File
  preview: string
}

interface FormErrors {
  title?: string
  description?: string
  price?: string
  category?: string
  condition?: string
  contactPhone?: string
  contactWechat?: string
  images?: string
  policyAgreed?: string
  general?: string
}

export interface PostItemFormProps {
  onSuccess?: () => void
}

export function PostItemForm({ onSuccess }: PostItemFormProps) {
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Form state
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [price, setPrice] = useState('')
  const [category, setCategory] = useState('')
  const [condition, setCondition] = useState('')
  const [negotiable, setNegotiable] = useState(false)
  const [contactPhone, setContactPhone] = useState('')
  const [contactWechat, setContactWechat] = useState('')
  const [policyAgreed, setPolicyAgreed] = useState(false)

  // Image upload state
  const [images, setImages] = useState<UploadedImage[]>([])
  const [isUploading, setIsUploading] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)

  // Form errors
  const [errors, setErrors] = useState<FormErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Validate form
  const validateForm = (): boolean => {
    const newErrors: FormErrors = {}

    // Title validation
    if (!title.trim()) {
      newErrors.title = '标题不能为空'
    } else if (title.length < 5) {
      newErrors.title = '标题至少需要5个字符'
    } else if (title.length > 100) {
      newErrors.title = '标题不能超过100个字符'
    }

    // Description validation
    if (!description.trim()) {
      newErrors.description = '描述不能为空'
    } else if (description.length < 10) {
      newErrors.description = '描述至少需要10个字符'
    } else if (description.length > 2000) {
      newErrors.description = '描述不能超过2000个字符'
    }

    // Price validation
    const priceNum = parseFloat(price)
    if (!price || isNaN(priceNum)) {
      newErrors.price = '请输入价格'
    } else if (priceNum < 0.01) {
      newErrors.price = '价格不能低于0.01元'
    } else if (priceNum > 999999.99) {
      newErrors.price = '价格不能高于999999.99元'
    }

    // Category validation
    if (!category) {
      newErrors.category = '请选择商品分类'
    }

    // Condition validation
    if (!condition) {
      newErrors.condition = '请选择商品成色'
    }

    // Contact method validation
    if (!contactPhone.trim() && !contactWechat.trim()) {
      newErrors.contactPhone = '请至少填写一种联系方式'
      newErrors.contactWechat = '请至少填写一种联系方式'
    } else if (contactPhone && !/^1[3-9]\d{9}$/.test(contactPhone.trim())) {
      newErrors.contactPhone = '手机号格式不正确'
    }

    // Images validation
    if (images.length === 0) {
      newErrors.images = '请至少上传一张商品图片'
    } else if (images.length > 9) {
      newErrors.images = '最多只能上传9张图片'
    }

    // Policy validation
    if (!policyAgreed) {
      newErrors.policyAgreed = '您必须同意平台条款才能发布商品'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  // Handle file selection
  const handleFileSelect = useCallback((files: FileList | null) => {
    if (!files) return

    const fileArray = Array.from(files)
    const remainingSlots = 9 - images.length

    if (remainingSlots <= 0) {
      setErrors({ ...errors, images: '最多只能上传9张图片' })
      return
    }

    const filesToProcess = fileArray.slice(0, remainingSlots)
    const newErrors: FormErrors = { ...errors }

    fileArray.forEach((file, index) => {
      if (index >= remainingSlots) return

      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
      if (!allowedTypes.includes(file.type)) {
        newErrors.images = '仅支持 jpg、jpeg、png、webp 格式的图片'
        return
      }

      // Validate file size (5MB)
      if (file.size > 5 * 1024 * 1024) {
        newErrors.images = '图片大小不能超过5MB'
        return
      }

      // Create preview URL
      const preview = URL.createObjectURL(file)
      const newImage: UploadedImage = {
        id: `${Date.now()}-${index}`,
        url: '',
        file,
        preview,
      }

      setImages((prev) => [...prev, newImage])
    })

    setErrors(newErrors)
  }, [images, errors])

  // Handle drag and drop
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)

    const files = e.dataTransfer.files
    handleFileSelect(files)
  }

  // Upload images to server
  const uploadImages = async (): Promise<string[]> => {
    const uploadedUrls: string[] = []

    for (const image of images) {
      const formData = new FormData()
      formData.append('file', image.file)

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      })

      if (response.ok) {
        const data = await response.json()
        uploadedUrls.push(data.url)
      }
    }

    return uploadedUrls
  }

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    setIsSubmitting(true)
    setErrors({})

    try {
      // Upload images
      setIsUploading(true)
      setUploadProgress(10)

      const uploadedUrls = await uploadImages()

      if (uploadedUrls.length === 0) {
        setErrors({ general: '图片上传失败，请重试' })
        setIsUploading(false)
        return
      }

      setUploadProgress(50)

      // Prepare images with sort order
      const imagesPayload = uploadedUrls.map((url, index) => ({
        url,
        sortOrder: index,
      }))

      setUploadProgress(70)

      // Submit item data
      const response = await fetch('/api/items', {
        method: 'POST',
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
          policyAgreed,
          images: imagesPayload,
        }),
      })

      setUploadProgress(90)

      if (response.ok) {
        setUploadProgress(100)
        const data = await response.json()

        // Reset form
        setTitle('')
        setDescription('')
        setPrice('')
        setCategory('')
        setCondition('')
        setNegotiable(false)
        setContactPhone('')
        setContactWechat('')
        setPolicyAgreed(false)
        setImages([])

        // Call success callback or redirect
        if (onSuccess) {
          onSuccess()
        } else {
          router.push('/?postSuccess=true')
        }
      } else {
        const data = await response.json()
        setErrors({ general: data.error || '发布失败，请重试' })
      }
    } catch (err) {
      setErrors({ general: '网络错误，请检查连接后重试' })
    } finally {
      setIsSubmitting(false)
      setIsUploading(false)
      setUploadProgress(0)
    }
  }

  // Remove image
  const removeImage = (id: string) => {
    setImages((prev) => {
      const updated = prev.filter((img) => img.id !== id)
      // Clear image error if we have valid images
      if (updated.length > 0 && updated.length <= 9) {
        setErrors((prev) => {
          const { images, ...rest } = prev
          return rest
        })
      }
      return updated
    })
  }

  return (
    <div className="max-w-2xl mx-auto bg-white rounded-xl shadow-sm p-6">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">发布商品</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* General error */}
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
              <option value="">请选择</option>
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
              <option value="">请选择</option>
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

        {/* Image Upload */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            商品图片 <span className="text-red-500">*</span>
          </label>
          <p className="text-xs text-gray-500 mb-2">
            最多上传9张图片，支持 jpg、jpeg、png、webp 格式，单张不超过5MB
          </p>

          {/* Upload area */}
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors ${
              isDragging
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-300 hover:border-gray-400'
            }`}
          >
            <svg
              className="w-12 h-12 mx-auto text-gray-400 mb-2"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M12 4.5v15m7.5-7.5h-15m15 7.5l-7.5 7.5 7.5-7.5"
              />
            </svg>
            <p className="text-sm text-gray-600">
              点击或拖拽上传图片
            </p>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/jpg,image/png,image/webp"
            multiple
            onChange={(e) => handleFileSelect(e.target.files)}
            className="hidden"
          />

          {/* Image previews */}
          {images.length > 0 && (
            <div className="grid grid-cols-3 gap-4 mt-4">
              {images.map((image) => (
                <div key={image.id} className="relative group">
                  <img
                    src={image.preview}
                    alt="预览"
                    className="w-full aspect-square object-cover rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={() => removeImage(image.id)}
                    className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          )}

          {errors.images && <p className="mt-1 text-sm text-red-600">{errors.images}</p>}

          {/* Upload progress */}
          {isUploading && uploadProgress > 0 && (
            <div className="mt-2">
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full transition-all"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">正在上传图片... {uploadProgress}%</p>
            </div>
          )}
        </div>

        {/* Policy Agreement */}
        <div className="border-t pt-4">
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={policyAgreed}
              onChange={(e) => setPolicyAgreed(e.target.checked)}
              className={`w-4 h-4 mt-1 text-blue-600 rounded focus:ring-blue-500 ${
                errors.policyAgreed ? 'border-red-500' : ''
              }`}
            />
            <span className="text-sm text-gray-600">
              我已阅读并同意
              <a href="/terms" className="text-blue-600 hover:underline mx-1">
                《平台服务条款》
              </a>
              和
              <a href="/policy" className="text-blue-600 hover:underline ml-1">
                《用户发布规范》
              </a>
              ，承诺发布的信息真实合法
            </span>
          </label>
          {errors.policyAgreed && <p className="mt-1 text-sm text-red-600">{errors.policyAgreed}</p>}
        </div>

        {/* Submit button */}
        <div className="flex gap-4">
          <button
            type="submit"
            disabled={isSubmitting || isUploading}
            className="flex-1 py-3 px-6 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
          >
            {isSubmitting ? (
              <>
                <LoadingSpinner size="sm" className="text-white" />
                <span>发布中...</span>
              </>
            ) : isUploading ? (
              <>
                <LoadingSpinner size="sm" className="text-white" />
                <span>上传中...</span>
              </>
            ) : (
              '发布商品'
            )}
          </button>
          <button
            type="button"
            onClick={() => router.back()}
            className="py-3 px-6 bg-gray-200 text-gray-900 font-medium rounded-lg hover:bg-gray-300 transition-colors"
            disabled={isSubmitting || isUploading}
          >
            取消
          </button>
        </div>
      </form>
    </div>
  )
}
