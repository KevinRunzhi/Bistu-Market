'use client'

import { useState } from 'react'
import Link from 'next/link'

interface SearchBarProps {
  defaultValue?: string
  onSearch?: (value: string) => void
}

export function SearchBar({ defaultValue = '', onSearch }: SearchBarProps) {
  const [value, setValue] = useState(defaultValue)
  const [showLoginPrompt, setShowLoginPrompt] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (value.trim()) {
      if (onSearch) {
        onSearch(value.trim())
      } else {
        // In a real app, check auth status here
        // For now, show login prompt for guests
        setShowLoginPrompt(true)
      }
    }
  }

  return (
    <>
      <form onSubmit={handleSubmit} className="relative" role="search">
        <label htmlFor="search-input" className="sr-only">
          搜索商品
        </label>
        <input
          id="search-input"
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="搜索商品标题..."
          aria-label="搜索商品标题"
          className="w-full px-4 py-2.5 pl-10 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
        <svg
          className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
          />
        </svg>
        <button
          type="submit"
          aria-label="执行搜索"
          className="absolute right-2 top-1/2 -translate-y-1/2 px-3 py-1 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 transition-colors"
        >
          搜索
        </button>
      </form>

      {/* Login Prompt Modal */}
      {showLoginPrompt && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
          onClick={() => setShowLoginPrompt(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="login-prompt-title"
          aria-describedby="login-prompt-description"
        >
          <div
            className="bg-white rounded-xl shadow-xl max-w-sm w-full mx-4 p-6"
            onClick={(e) => e.stopPropagation()}
            role="document"
          >
            <h3 id="login-prompt-title" className="text-lg font-semibold text-gray-900 mb-2">需要登录</h3>
            <p id="login-prompt-description" className="text-gray-600 mb-4">登录后即可使用搜索功能查找商品</p>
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
