import Link from 'next/link'
import Image from 'next/image'

// Category labels in Chinese
const CATEGORY_LABELS: Record<string, string> = {
  TEXTBOOKS: '教材书籍',
  DIGITAL: '数码产品',
  DAILY: '日用百货',
  CLOTHING: '服装配饰',
  ELECTRONICS: '电子产品',
  SPORTS: '运动户外',
  HOBBY: '爱好收藏',
  OTHER: '其他',
}

interface ItemCardProps {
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

export function ItemCard({
  id,
  title,
  price,
  category,
  status,
  negotiable,
  viewCount,
  thumbnail,
  createdAt,
}: ItemCardProps) {
  const priceNum = parseFloat(price)
  const isSold = status === 'SOLD'

  return (
    <Link
      href={`/items/${id}`}
      className="block bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow duration-200 overflow-hidden"
      aria-label={`查看商品详情：${title}，价格 ¥${priceNum.toFixed(2)}`}
    >
      {/* 4:3 Aspect Ratio Image Container */}
      <div className="aspect-4-3 w-full bg-gray-100 relative">
        {thumbnail ? (
          <Image
            src={thumbnail}
            alt={title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400" aria-hidden="true">
            <svg
              className="w-16 h-16"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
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
        {isSold && (
          <div className="absolute top-2 right-2 bg-gray-900 text-white text-xs px-2 py-1 rounded" aria-label="商品已售">
            已售
          </div>
        )}

        {/* Category Badge */}
        <div className="absolute top-2 left-2 bg-white/90 text-gray-900 text-xs px-2 py-1 rounded">
          {CATEGORY_LABELS[category]}
        </div>
      </div>

      {/* Card Content */}
      <div className="p-4">
        <h3 className="font-medium text-gray-900 line-clamp-2 mb-2">{title}</h3>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-lg font-bold text-red-600" aria-label={`价格 ${priceNum.toFixed(2)} 元`}>
              ¥{priceNum.toFixed(2)}
            </span>
            {negotiable && !isSold && (
              <span className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded">
                可议价
              </span>
            )}
          </div>
          <span className="text-xs text-gray-500" aria-label={`${viewCount} 次浏览`}>{viewCount} 次浏览</span>
        </div>
      </div>
    </Link>
  )
}
