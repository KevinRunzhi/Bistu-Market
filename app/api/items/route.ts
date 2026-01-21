import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth-server'
import { validationError, unauthorizedError } from '@/lib/errors'

// GET /api/items - Fetch items with pagination, search, filter, sort
// Guests can see ACTIVE items only, logged-in users can use search/filter/sort
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const pageSize = Math.min(parseInt(searchParams.get('pageSize') || '20'), 100)
    const search = searchParams.get('search')
    const category = searchParams.get('category')
    const sort = searchParams.get('sort') || 'newest'

    // Calculate offset
    const skip = (page - 1) * pageSize

    // Build where clause
    const where: any = {
      status: 'ACTIVE', // Only show active items
    }

    // Add search filter (only if logged in - checked via middleware/cookie)
    if (search) {
      where.title = {
        contains: search,
        mode: 'insensitive',
      }
    }

    // Add category filter
    if (category) {
      where.category = category
    }

    // Build order by
    let orderBy: any = {}
    switch (sort) {
      case 'price_asc':
        orderBy = { price: 'asc' }
        break
      case 'price_desc':
        orderBy = { price: 'desc' }
        break
      case 'views':
        orderBy = { viewCount: 'desc' }
        break
      case 'newest':
      default:
        orderBy = { createdAt: 'desc' }
        break
    }

    // Fetch items with first image
    const [items, totalCount] = await Promise.all([
      prisma.item.findMany({
        where,
        orderBy,
        skip,
        take: pageSize,
        include: {
          images: {
            orderBy: { sortOrder: 'asc' },
            take: 1,
          },
        },
      }),
      prisma.item.count({ where }),
    ])

    // Format items for response
    const formattedItems = items.map((item) => ({
      id: item.id,
      title: item.title,
      price: item.price.toString(),
      category: item.category,
      status: item.status,
      negotiable: item.negotiable,
      viewCount: item.viewCount,
      createdAt: item.createdAt.toISOString(),
      thumbnail: item.images[0]?.url || null,
    }))

    // Calculate pagination metadata
    const totalPages = Math.ceil(totalCount / pageSize)
    const hasNextPage = page < totalPages
    const hasPrevPage = page > 1

    return NextResponse.json({
      data: formattedItems,
      meta: {
        totalCount,
        page,
        pageSize,
        totalPages,
        hasNextPage,
        hasPrevPage,
      },
    })
  } catch (error) {
    console.error('Error fetching items:', error)
    return NextResponse.json(
      { error: 'Failed to fetch items' },
      { status: 500 }
    )
  }
}

/**
 * T077-T078 [US3] POST /api/items - Create a new item listing
 * Validates policyAgreed=true, associates with authenticated user
 * Server-side validation for all required fields
 */
export async function POST(request: NextRequest) {
  try {
    // Check authentication
    const user = await getCurrentUser()
    if (!user) {
      throw unauthorizedError('请先登录')
    }

    const body = await request.json()
    const {
      title,
      description,
      price,
      category,
      condition,
      negotiable = false,
      contactPhone,
      contactWechat,
      policyAgreed,
      images = [],
    } = body

    // Validation errors container
    const errors: Record<string, string[]> = {}

    // Validate title
    if (!title || title.trim().length === 0) {
      errors.title = ['标题不能为空']
    } else if (title.length < 5) {
      errors.title = ['标题至少需要5个字符']
    } else if (title.length > 100) {
      errors.title = ['标题不能超过100个字符']
    }

    // Validate description
    if (!description || description.trim().length === 0) {
      errors.description = ['描述不能为空']
    } else if (description.length < 10) {
      errors.description = ['描述至少需要10个字符']
    } else if (description.length > 2000) {
      errors.description = ['描述不能超过2000个字符']
    }

    // Validate price
    const priceNum = parseFloat(price)
    if (isNaN(priceNum)) {
      errors.price = ['价格必须是数字']
    } else if (priceNum < 0.01) {
      errors.price = ['价格不能低于0.01']
    } else if (priceNum > 999999.99) {
      errors.price = ['价格不能高于999999.99']
    }

    // Validate category
    const validCategories = ['TEXTBOOKS', 'DIGITAL', 'DAILY', 'CLOTHING', 'ELECTRONICS', 'SPORTS', 'HOBBY', 'OTHER']
    if (!category || !validCategories.includes(category)) {
      errors.category = ['请选择商品分类']
    }

    // Validate condition
    const validConditions = ['NEW', 'LIKE_NEW', 'GOOD', 'FAIR']
    if (!condition || !validConditions.includes(condition)) {
      errors.condition = ['请选择商品成色']
    }

    // Validate contact method (at least one required)
    const hasPhone = contactPhone && contactPhone.trim().length > 0
    const hasWechat = contactWechat && contactWechat.trim().length > 0

    if (!hasPhone && !hasWechat) {
      errors.contactMethod = ['请至少填写一种联系方式（手机号或微信号）']
    } else {
      // Validate phone format if provided
      if (hasPhone) {
        const phoneRegex = /^1[3-9]\d{9}$/
        if (!phoneRegex.test(contactPhone.trim())) {
          errors.contactPhone = ['手机号格式不正确']
        }
      }
    }

    // Validate policy agreement
    if (policyAgreed !== true) {
      errors.policyAgreed = ['您必须同意平台条款才能发布商品']
    }

    // Validate images
    if (!images || !Array.isArray(images) || images.length === 0) {
      errors.images = ['请至少上传一张商品图片']
    } else if (images.length > 9) {
      errors.images = ['最多只能上传9张图片']
    }

    // Return validation errors if any
    if (Object.keys(errors).length > 0) {
      throw validationError(errors)
    }

    // Create item with images
    const item = await prisma.item.create({
      data: {
        sellerId: user.userId,
        title: title.trim(),
        description: description.trim(),
        price: priceNum,
        category,
        condition,
        negotiable,
        contactPhone: hasPhone ? contactPhone.trim() : null,
        contactWechat: hasWechat ? contactWechat.trim() : null,
        status: 'ACTIVE',
        images: {
          create: images.map((img: { url: string; sortOrder?: number }) => ({
            url: img.url,
            sortOrder: img.sortOrder || 0,
          })),
        },
      },
      include: {
        images: {
          orderBy: { sortOrder: 'asc' },
        },
      },
    })

    return NextResponse.json(
      {
        success: true,
        item: {
          id: item.id,
          sellerId: item.sellerId,
          title: item.title,
          price: item.price.toString(),
          category: item.category,
          condition: item.condition,
          description: item.description,
          negotiable: item.negotiable,
          status: item.status,
          contactPhone: item.contactPhone,
          contactWechat: item.contactWechat,
          viewCount: item.viewCount,
          createdAt: item.createdAt.toISOString(),
          updatedAt: item.updatedAt.toISOString(),
          images: item.images,
        },
      },
      { status: 201 }
    )
  } catch (error) {
    if (error instanceof Error && 'statusCode' in error) {
      const err = error as { statusCode: number; message: string; details?: Record<string, string[]> }
      return NextResponse.json(
        { error: err.message, details: err.details },
        { status: err.statusCode }
      )
    }
    console.error('Error creating item:', error)
    return NextResponse.json(
      { error: '创建商品失败，请稍后重试' },
      { status: 500 }
    )
  }
}
