import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// POST /api/items/[id]/view - Increment view count (non-blocking)
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    // Increment view count (non-blocking, errors ignored)
    await prisma.item.update({
      where: { id },
      data: {
        viewCount: {
          increment: 1,
        },
      },
    }).catch(() => {
      // Silently fail if item doesn't exist or other error
      // This is intentional - view count should not block the page
    })

    return NextResponse.json({
      success: true,
    })
  } catch (error) {
    console.error('Error incrementing view count:', error)
    // Still return success even if view count fails
    return NextResponse.json({
      success: true,
    })
  }
}
