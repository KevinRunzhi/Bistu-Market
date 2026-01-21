/**
 * T119 [Polish] Input validation schemas with Zod
 * Reusable validation schemas for all forms in the application
 */
import { z } from 'zod'

/**
 * Item categories enum
 */
export const ItemCategoryEnum = z.enum([
  'TEXTBOOKS',
  'DIGITAL',
  'DAILY',
  'CLOTHING',
  'ELECTRONICS',
  'SPORTS',
  'HOBBY',
  'OTHER',
])

/**
 * Item conditions enum
 */
export const ItemConditionEnum = z.enum(['NEW', 'LIKE_NEW', 'GOOD', 'FAIR'])

/**
 * User roles enum
 */
export const UserRoleEnum = z.enum(['USER', 'ADMIN'])

/**
 * Item statuses enum
 */
export const ItemStatusEnum = z.enum(['ACTIVE', 'SOLD', 'REMOVED', 'ADMIN_REMOVED'])

/**
 * Schema for user registration
 */
export const registerSchema = z.object({
  studentNo: z
    .string()
    .min(1, '学号不能为空')
    .max(50, '学号不能超过50个字符')
    .regex(/^[a-zA-Z0-9]+$/, '学号只能包含字母和数字'),
  password: z
    .string()
    .min(6, '密码至少需要6个字符')
    .max(100, '密码不能超过100个字符'),
  nickname: z
    .string()
    .max(100, '昵称不能超过100个字符')
    .optional(),
})

/**
 * Schema for user login
 */
export const loginSchema = z.object({
  studentNo: z
    .string()
    .min(1, '请输入学号')
    .max(50, '学号不能超过50个字符'),
  password: z
    .string()
    .min(1, '请输入密码')
    .max(100, '密码不能超过100个字符'),
})

/**
 * Schema for posting/editing an item
 */
export const itemSchema = z.object({
  title: z
    .string()
    .min(5, '标题至少需要5个字符')
    .max(100, '标题不能超过100个字符')
    .trim(),
  description: z
    .string()
    .min(10, '描述至少需要10个字符')
    .max(2000, '描述不能超过2000个字符')
    .trim(),
  price: z
    .number()
    .refine((val) => typeof val === 'number', { message: '价格必须是数字' })
    .min(0.01, '价格不能低于0.01元')
    .max(999999.99, '价格不能高于999999.99元'),
  category: ItemCategoryEnum,
  condition: ItemConditionEnum,
  negotiable: z.boolean().default(false),
  contactPhone: z
    .string()
    .regex(/^1[3-9]\d{9}$/, '手机号格式不正确')
    .optional()
    .or(z.literal('')),
  contactWechat: z
    .string()
    .min(1, '微信号不能为空')
    .max(50, '微信号不能超过50个字符')
    .optional()
    .or(z.literal('')),
  policyAgreed: z.literal(true, {
    message: '您必须同意平台条款才能发布商品',
  }),
  images: z
    .array(
      z.object({
        url: z.string().url('图片URL格式不正确'),
        sortOrder: z.number().int().min(0),
      })
    )
    .min(1, '请至少上传一张商品图片')
    .max(9, '最多只能上传9张图片'),
})

/**
 * Schema for updating an item (all fields optional)
 */
export const updateItemSchema = z.object({
  title: z
    .string()
    .min(5, '标题至少需要5个字符')
    .max(100, '标题不能超过100个字符')
    .trim()
    .optional(),
  description: z
    .string()
    .min(10, '描述至少需要10个字符')
    .max(2000, '描述不能超过2000个字符')
    .trim()
    .optional(),
  price: z
    .number()
    .refine((val) => typeof val === 'number', { message: '价格必须是数字' })
    .min(0.01, '价格不能低于0.01元')
    .max(999999.99, '价格不能高于999999.99元')
    .optional(),
  category: ItemCategoryEnum.optional(),
  condition: ItemConditionEnum.optional(),
  negotiable: z.boolean().optional(),
  contactPhone: z
    .string()
    .regex(/^1[3-9]\d{9}$/, '手机号格式不正确')
    .optional()
    .or(z.literal('')),
  contactWechat: z
    .string()
    .min(1, '微信号不能为空')
    .max(50, '微信号不能超过50个字符')
    .optional()
    .or(z.literal('')),
  status: ItemStatusEnum.optional(),
  images: z
    .array(
      z.object({
        url: z.string().url('图片URL格式不正确'),
        sortOrder: z.number().int().min(0),
      })
    )
    .min(1, '请至少上传一张商品图片')
    .max(9, '最多只能上传9张图片')
    .optional(),
})

/**
 * Schema for marking item as sold
 */
export const markSoldSchema = z.object({
  reason: z.string().optional(),
})

/**
 * Schema for search and filter parameters
 */
export const itemQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().max(100).optional(),
  category: ItemCategoryEnum.optional(),
  sort: z.enum(['newest', 'price_asc', 'price_desc', 'views']).default('newest'),
  status: ItemStatusEnum.optional(),
  sellerId: z.string().uuid().optional(),
})

/**
 * Schema for admin actions
 */
export const adminActionSchema = z.object({
  reason: z
    .string()
    .min(1, '请提供原因')
    .max(1000, '原因不能超过1000个字符')
    .optional(),
})

/**
 * Schema for pagination parameters
 */
export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
})

/**
 * Helper function to validate request body against a schema
 */
export async function validateBody<T>(
  schema: z.ZodSchema<T>,
  body: unknown
): Promise<{ success: true; data: T } | { success: false; errors: z.ZodError }> {
  const result = await schema.safeParseAsync(body)

  if (result.success) {
    return { success: true, data: result.data }
  }

  return { success: false, errors: result.error }
}

/**
 * Helper function to validate query parameters
 */
export function validateQuery<T>(
  schema: z.ZodSchema<T>,
  searchParams: URLSearchParams
): { success: true; data: T } | { success: false; errors: z.ZodError } {
  const params: Record<string, string> = {}
  for (const [key, value] of searchParams.entries()) {
    params[key] = value
  }

  const result = schema.safeParse(params)

  if (result.success) {
    return { success: true, data: result.data }
  }

  return { success: false, errors: result.error }
}

/**
 * Error formatter for Zod errors
 */
export function formatZodError(error: z.ZodError): Record<string, string[]> {
  return error.issues.reduce((acc: Record<string, string[]>, issue) => {
    const path = issue.path.join('.') || 'general'
    if (!acc[path]) {
      acc[path] = []
    }
    acc[path].push(issue.message)
    return acc
  }, {} as Record<string, string[]>)
}
