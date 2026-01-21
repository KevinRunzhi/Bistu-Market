import type { Metadata } from 'next'
import './globals.css'

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || 'https://bistu-market.example.com'

export const metadata: Metadata = {
  title: 'Bistu Market - 校园二手交易平台',
  description: '专为校园打造的二手物品交易平台，买卖更便捷。',
  keywords: '二手, 交易, 校园, 市场, 跳蚤市场, 二手书, 数码产品',
  authors: [{ name: 'Bistu Market' }],
  creator: 'Bistu Market',
  publisher: 'Bistu Market',
  formatDetection: {
    telephone: false,
  },
  metadataBase: new URL(BASE_URL),
  icons: {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/favicon.ico', sizes: '32x32', type: 'image/x-icon' },
    ],
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
  manifest: '/manifest.json',
  openGraph: {
    title: 'Bistu Market - 校园二手交易平台',
    description: '专为校园打造的二手物品交易平台，买卖更便捷。',
    url: BASE_URL,
    siteName: 'Bistu Market',
    locale: 'zh_CN',
    type: 'website',
    images: [
      {
        url: `${BASE_URL}/og-image.png`,
        width: 1200,
        height: 630,
        alt: 'Bistu Market',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Bistu Market - 校园二手交易平台',
    description: '专为校园打造的二手物品交易平台，买卖更便捷。',
    images: [`${BASE_URL}/og-image.png`],
  },
  robots: {
    index: true,
    follow: true,
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="zh-CN">
      <body className="chinese-text">
        {children}
      </body>
    </html>
  )
}
