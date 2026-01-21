/**
 * T121 [Polish] Loading Spinner component
 * Reusable loading indicator for all pages and components
 */

import { cn } from '@/lib/utils'

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg'
  className?: string
  text?: string
}

export function LoadingSpinner({ size = 'md', className, text }: LoadingSpinnerProps) {
  const sizeClasses = {
    sm: 'w-4 h-4 border-2',
    md: 'w-8 h-8 border-3',
    lg: 'w-12 h-12 border-4',
  }

  return (
    <div className={cn('flex flex-col items-center justify-center gap-3', className)} role="status" aria-live="polite">
      <div
        className={cn(
          'rounded-full border-gray-200 border-t-blue-600 animate-spin',
          sizeClasses[size]
        )}
        aria-hidden="true"
      />
      {text && <p className="text-sm text-gray-500">{text}</p>}
      <span className="sr-only">加载中...</span>
    </div>
  )
}

/**
 * Full page loading component for page-level loading states
 */
interface FullPageLoadingProps {
  text?: string
}

export function FullPageLoading({ text = '加载中...' }: FullPageLoadingProps) {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <LoadingSpinner size="lg" text={text} />
    </div>
  )
}

/**
 * Card skeleton for placeholder loading states
 */
interface CardSkeletonProps {
  count?: number
}

export function CardSkeleton({ count = 8 }: CardSkeletonProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" role="status" aria-label="加载商品">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="bg-white rounded-xl shadow-sm overflow-hidden">
          {/* Image skeleton */}
          <div className="aspect-4-3 w-full bg-gray-200 animate-pulse" aria-hidden="true" />
          {/* Content skeleton */}
          <div className="p-4 space-y-3">
            <div className="h-5 bg-gray-200 rounded animate-pulse" aria-hidden="true" />
            <div className="flex justify-between">
              <div className="h-6 w-20 bg-gray-200 rounded animate-pulse" aria-hidden="true" />
              <div className="h-4 w-16 bg-gray-200 rounded animate-pulse" aria-hidden="true" />
            </div>
          </div>
        </div>
      ))}
      <span className="sr-only">正在加载商品...</span>
    </div>
  )
}

/**
 * Table skeleton for data table loading states
 */
export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden" role="status" aria-label="加载数据">
      {/* Header skeleton */}
      <div className="border-b border-gray-200 px-6 py-3 bg-gray-50" aria-hidden="true">
        <div className="h-4 bg-gray-200 rounded w-1/4 animate-pulse" />
      </div>
      {/* Row skeletons */}
      <div className="divide-y divide-gray-200">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="px-6 py-4 flex items-center gap-4">
            <div className="h-12 w-12 bg-gray-200 rounded-lg animate-pulse flex-shrink-0" />
            <div className="flex-1 space-y-2">
              <div className="h-4 bg-gray-200 rounded w-3/4 animate-pulse" />
              <div className="h-3 bg-gray-200 rounded w-1/2 animate-pulse" />
            </div>
            <div className="h-8 w-20 bg-gray-200 rounded animate-pulse flex-shrink-0" />
          </div>
        ))}
      </div>
      <span className="sr-only">正在加载数据...</span>
    </div>
  )
}
