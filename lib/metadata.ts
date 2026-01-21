/**
 * T125 [Polish] Metadata utility for SEO
 * Provides consistent metadata generation for all pages
 */

export interface MetadataProps {
  title?: string
  description?: string
  path?: string
  imageUrl?: string
}

const SITE_NAME = 'Bistu Market'
const DEFAULT_DESCRIPTION = '北京信息工程学院校园二手交易平台，学生可以自由买卖二手物品。'

/**
 * Generate metadata for a page
 */
export function generatePageMetadata({
  title,
  description,
  path,
  imageUrl,
}: MetadataProps): {
  title: string
  description: string
  openGraph: {
    title: string
    description: string
    url: string
    siteName: string
    images: { url: string; width: number; height: number; alt: string }[]
  }
} {
  const fullTitle = title ? `${title} - ${SITE_NAME}` : SITE_NAME
  const pageDescription = description || DEFAULT_DESCRIPTION

  // Base URL from environment or default
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://bistu-market.example.com'
  const url = `${baseUrl}${path || ''}`

  const openGraphImages = imageUrl
    ? [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: title || SITE_NAME,
        },
      ]
    : [
        {
          url: `${baseUrl}/og-image.png`,
          width: 1200,
          height: 630,
          alt: SITE_NAME,
        },
      ]

  return {
    title: fullTitle,
    description: pageDescription,
    openGraph: {
      title: fullTitle,
      description: pageDescription,
      url,
      siteName: SITE_NAME,
      images: openGraphImages,
    },
  }
}

/**
 * Common metadata presets for different page types
 */
export const pageMetadata = {
  home: generatePageMetadata({
    title: '首页',
    description: '浏览校园内的二手物品交易，支持搜索、筛选和分类浏览。',
    path: '/feed',
  }),
  feed: generatePageMetadata({
    title: '商品广场',
    description: '浏览校园内的二手物品交易，支持搜索、筛选和分类浏览。',
    path: '/feed',
  }),
  post: generatePageMetadata({
    title: '发布商品',
    description: '发布您的二手商品，支持多图上传和价格设置。',
    path: '/post',
  }),
  myItems: generatePageMetadata({
    title: '我的商品',
    description: '管理您发布的所有商品，支持编辑、下架和重新上架。',
    path: '/my-items',
  }),
  login: generatePageMetadata({
    title: '登录',
    description: '登录您的账户以发布和管理商品。',
    path: '/login',
  }),
  register: generatePageMetadata({
    title: '注册',
    description: '创建账户即可开始使用校园二手交易平台。',
    path: '/register',
  }),
  admin: generatePageMetadata({
    title: '管理后台',
    description: '管理员审核商品和用户，维护平台安全。',
    path: '/admin',
  }),
}
