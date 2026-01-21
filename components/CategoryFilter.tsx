'use client'

import { useState } from 'react'
import Link from 'next/link'

const CATEGORIES: { value: string; label: string }[] = [
  { value: 'TEXTBOOKS', label: '教材书籍' },
  { value: 'DIGITAL', label: '数码产品' },
  { value: 'DAILY', label: '日用百货' },
  { value: 'CLOTHING', label: '服装配饰' },
  { value: 'ELECTRONICS', label: '电子产品' },
  { value: 'SPORTS', label: '运动户外' },
  { value: 'HOBBY', label: '爱好收藏' },
  { value: 'OTHER', label: '其他' },
]

interface CategoryFilterProps {
  value?: string | 'all'
  onChange?: (value: string | 'all') => void
}

export function CategoryFilter({ value = 'all', onChange }: CategoryFilterProps) {
  const [showLoginPrompt, setShowLoginPrompt] = useState(false)

  const handleSelect = (selectedValue: string) => {
    if (onChange) {
      onChange(selectedValue === 'all' ? 'all' : selectedValue)
    } else {
      // In a real app, check auth status here
      // For now, show login prompt for guests
      setShowLoginPrompt(true)
    }
  }

  return (
    <>
      <div className="flex items-center gap-2">
        <label htmlFor="category-select" className="text-sm font-medium text-gray-700">
          分类:
        </label>
        <select
          id="category-select"
          value={value}
          onChange={(e) => handleSelect(e.target.value)}
          aria-label="筛选商品分类"
          className="px-3 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-sm"
        >
          <option value="all">全部分类</option>
          {CATEGORIES.map((cat) => (
            <option key={cat.value} value={cat.value}>
              {cat.label}
            </option>
          ))}
        </select>
      </div>

      {/* Login Prompt Modal */}
      {showLoginPrompt && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
          onClick={() => setShowLoginPrompt(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="category-login-title"
          aria-describedby="category-login-description"
        >
          <div
            className="bg-white rounded-xl shadow-xl max-w-sm w-full mx-4 p-6"
            onClick={(e) => e.stopPropagation()}
            role="document"
          >
            <h3 id="category-login-title" className="text-lg font-semibold text-gray-900 mb-2">需要登录</h3>
            <p id="category-login-description" className="text-gray-600 mb-4">登录后即可使用分类筛选功能</p>
            <div className="flex gap-3">
              <Link
                href="/login"
                className="flex-1 py-2 px-4 bg-blue-600 text-white text-center rounded-lg hover:bg-blue-700 font-medium"
              >
                去登录
              </Link>
              <button
                onClick={() => setShowLoginPrompt(false)}
                className="flex-1 py-2 px-4 bg-gray-200 text-gray-900 rounded-lg hover:bg-gray-300 font-medium"
              >
                取消
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
