'use client'

import { useState } from 'react'
import Link from 'next/link'

const SORT_OPTIONS = [
  { value: 'newest', label: '最新发布' },
  { value: 'price_asc', label: '价格从低到高' },
  { value: 'price_desc', label: '价格从高到低' },
  { value: 'views', label: '最多浏览' },
]

interface SortOptionsProps {
  value?: string
  onChange?: (value: string) => void
}

export function SortOptions({ value = 'newest', onChange }: SortOptionsProps) {
  const [showLoginPrompt, setShowLoginPrompt] = useState(false)

  const handleSelect = (selectedValue: string) => {
    if (onChange) {
      onChange(selectedValue)
    } else {
      // In a real app, check auth status here
      // For now, show login prompt for guests
      setShowLoginPrompt(true)
    }
  }

  return (
    <>
      <div className="flex items-center gap-2">
        <label htmlFor="sort-select" className="text-sm font-medium text-gray-700">
          排序:
        </label>
        <select
          id="sort-select"
          value={value}
          onChange={(e) => handleSelect(e.target.value)}
          aria-label="商品排序方式"
          className="px-3 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-sm"
        >
          {SORT_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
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
          aria-labelledby="sort-login-title"
          aria-describedby="sort-login-description"
        >
          <div
            className="bg-white rounded-xl shadow-xl max-w-sm w-full mx-4 p-6"
            onClick={(e) => e.stopPropagation()}
            role="document"
          >
            <h3 id="sort-login-title" className="text-lg font-semibold text-gray-900 mb-2">需要登录</h3>
            <p id="sort-login-description" className="text-gray-600 mb-4">登录后即可使用排序功能</p>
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
