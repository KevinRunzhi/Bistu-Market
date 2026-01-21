import React from 'react'
import { cn } from '@/lib/utils'

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'bordered' | 'elevated'
}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, variant = 'default', children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          'rounded-xl bg-white',
          {
            'border border-gray-200': variant === 'bordered',
            'shadow-md': variant === 'elevated',
          },
          className
        )}
        {...props}
      >
        {children}
      </div>
    )
  }
)

Card.displayName = 'Card'

// 4:3 Aspect Ratio Card Container
interface AspectRatioCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode
}

export const AspectRatioCard = React.forwardRef<HTMLDivElement, AspectRatioCardProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn('aspect-4-3 w-full overflow-hidden rounded-xl bg-gray-100', className)}
        {...props}
      >
        {children}
      </div>
    )
  }
)

AspectRatioCard.displayName = 'AspectRatioCard'
