/**
 * T067 [US3] Unit test for policy agreement validation
 */
import { describe, it, expect } from 'vitest'

// Item validation constants
const ITEM_TITLE_MIN_LENGTH = 5
const ITEM_TITLE_MAX_LENGTH = 100
const ITEM_DESCRIPTION_MIN_LENGTH = 10
const ITEM_DESCRIPTION_MAX_LENGTH = 2000
const ITEM_MIN_PRICE = 0.01
const ITEM_MAX_PRICE = 999999.99

/**
 * Validate title
 */
export function validateTitle(title: string): { valid: boolean; error?: string } {
  if (!title || title.trim().length === 0) {
    return { valid: false, error: '标题不能为空' }
  }
  if (title.length < ITEM_TITLE_MIN_LENGTH) {
    return { valid: false, error: `标题至少需要${ITEM_TITLE_MIN_LENGTH}个字符` }
  }
  if (title.length > ITEM_TITLE_MAX_LENGTH) {
    return { valid: false, error: `标题不能超过${ITEM_TITLE_MAX_LENGTH}个字符` }
  }
  return { valid: true }
}

/**
 * Validate description
 */
export function validateDescription(description: string): { valid: boolean; error?: string } {
  if (!description || description.trim().length === 0) {
    return { valid: false, error: '描述不能为空' }
  }
  if (description.length < ITEM_DESCRIPTION_MIN_LENGTH) {
    return { valid: false, error: `描述至少需要${ITEM_DESCRIPTION_MIN_LENGTH}个字符` }
  }
  if (description.length > ITEM_DESCRIPTION_MAX_LENGTH) {
    return { valid: false, error: `描述不能超过${ITEM_DESCRIPTION_MAX_LENGTH}个字符` }
  }
  return { valid: true }
}

/**
 * Validate price
 */
export function validatePrice(price: number): { valid: boolean; error?: string } {
  if (isNaN(price)) {
    return { valid: false, error: '价格必须是数字' }
  }
  if (price < ITEM_MIN_PRICE) {
    return { valid: false, error: `价格不能低于${ITEM_MIN_PRICE}` }
  }
  if (price > ITEM_MAX_PRICE) {
    return { valid: false, error: `价格不能高于${ITEM_MAX_PRICE}` }
  }
  return { valid: true }
}

/**
 * Validate contact method (at least one required)
 */
export function validateContactMethod(phone?: string, wechat?: string): { valid: boolean; error?: string } {
  const hasPhone = phone && phone.trim().length > 0
  const hasWechat = wechat && wechat.trim().length > 0

  if (!hasPhone && !hasWechat) {
    return { valid: false, error: '请至少填写一种联系方式（手机号或微信号）' }
  }

  // Validate phone format if provided
  if (hasPhone) {
    const phoneRegex = /^1[3-9]\d{9}$/
    if (!phoneRegex.test(phone.trim())) {
      return { valid: false, error: '手机号格式不正确' }
    }
  }

  return { valid: true }
}

/**
 * Validate category
 */
export function validateCategory(category: string): { valid: boolean; error?: string } {
  const validCategories = [
    'TEXTBOOKS',
    'DIGITAL',
    'DAILY',
    'CLOTHING',
    'ELECTRONICS',
    'SPORTS',
    'HOBBY',
    'OTHER',
  ]

  if (!category) {
    return { valid: false, error: '请选择商品分类' }
  }

  if (!validCategories.includes(category)) {
    return { valid: false, error: '无效的商品分类' }
  }

  return { valid: true }
}

/**
 * Validate condition
 */
export function validateCondition(condition: string): { valid: boolean; error?: string } {
  const validConditions = ['NEW', 'LIKE_NEW', 'GOOD', 'FAIR']

  if (!condition) {
    return { valid: false, error: '请选择商品成色' }
  }

  if (!validConditions.includes(condition)) {
    return { valid: false, error: '无效的商品成色' }
  }

  return { valid: true }
}

/**
 * Validate policy agreement
 */
export function validatePolicyAgreed(policyAgreed: boolean): { valid: boolean; error?: string } {
  if (policyAgreed !== true) {
    return { valid: false, error: '您必须同意平台条款才能发布商品' }
  }
  return { valid: true }
}

/**
 * Validate image URLs
 */
export function validateImageUrls(imageUrls: string[]): { valid: boolean; error?: string } {
  if (!imageUrls || imageUrls.length === 0) {
    return { valid: false, error: '请至少上传一张商品图片' }
  }

  if (imageUrls.length > 9) {
    return { valid: false, error: '最多只能上传9张图片' }
  }

  // Validate each URL format
  for (const url of imageUrls) {
    if (!url || typeof url !== 'string' || url.trim().length === 0) {
      return { valid: false, error: '图片地址无效' }
    }

    // Check if URL looks like an image URL
    if (!url.match(/\.(jpg|jpeg|png|webp)$/i)) {
      return { valid: false, error: '图片格式不支持，仅支持 jpg、jpeg、png、webp' }
    }
  }

  return { valid: true }
}

describe('Policy Agreement Validation Unit Tests', () => {
  describe('validatePolicyAgreed', () => {
    it('should pass when policy is agreed', () => {
      expect(validatePolicyAgreed(true)).toEqual({ valid: true })
    })

    it('should fail when policy is not agreed (false)', () => {
      const result = validatePolicyAgreed(false)
      expect(result.valid).toBe(false)
      expect(result.error).toContain('必须同意')
    })

    it('should fail when policy is undefined', () => {
      const result = validatePolicyAgreed(undefined as any)
      expect(result.valid).toBe(false)
      expect(result.error).toContain('必须同意')
    })

    it('should fail when policy is null', () => {
      const result = validatePolicyAgreed(null as any)
      expect(result.valid).toBe(false)
      expect(result.error).toContain('必须同意')
    })
  })

  describe('validateTitle', () => {
    it('should pass valid title', () => {
      expect(validateTitle('Valid item title')).toEqual({ valid: true })
    })

    it('should fail empty title', () => {
      const result = validateTitle('')
      expect(result.valid).toBe(false)
      expect(result.error).toContain('不能为空')
    })

    it('should fail title with only whitespace', () => {
      const result = validateTitle('   ')
      expect(result.valid).toBe(false)
      expect(result.error).toContain('不能为空')
    })

    it('should fail title shorter than min length', () => {
      const result = validateTitle('短')
      expect(result.valid).toBe(false)
      expect(result.error).toContain('至少需要5个字符')
    })

    it('should fail title longer than max length', () => {
      const longTitle = 'a'.repeat(101)
      const result = validateTitle(longTitle)
      expect(result.valid).toBe(false)
      expect(result.error).toContain('不能超过')
    })
  })

  describe('validateDescription', () => {
    it('should pass valid description', () => {
      expect(validateDescription('This is a valid description for the item')).toEqual({ valid: true })
    })

    it('should fail empty description', () => {
      const result = validateDescription('')
      expect(result.valid).toBe(false)
      expect(result.error).toContain('不能为空')
    })

    it('should fail description shorter than min length', () => {
      const result = validateDescription('短描述')
      expect(result.valid).toBe(false)
      expect(result.error).toContain('至少需要')
    })

    it('should fail description longer than max length', () => {
      const longDesc = 'a'.repeat(2001)
      const result = validateDescription(longDesc)
      expect(result.valid).toBe(false)
      expect(result.error).toContain('不能超过')
    })
  })

  describe('validatePrice', () => {
    it('should pass valid price', () => {
      expect(validatePrice(100)).toEqual({ valid: true })
      expect(validatePrice(0.01)).toEqual({ valid: true })
      expect(validatePrice(999999.99)).toEqual({ valid: true })
    })

    it('should fail NaN price', () => {
      const result = validatePrice(NaN)
      expect(result.valid).toBe(false)
      expect(result.error).toContain('必须是数字')
    })

    it('should fail negative price', () => {
      const result = validatePrice(-10)
      expect(result.valid).toBe(false)
      expect(result.error).toContain('不能低于')
    })

    it('should fail zero price', () => {
      const result = validatePrice(0)
      expect(result.valid).toBe(false)
      expect(result.error).toContain('不能低于')
    })

    it('should fail price above maximum', () => {
      const result = validatePrice(1000000)
      expect(result.valid).toBe(false)
      expect(result.error).toContain('不能高于')
    })
  })

  describe('validateContactMethod', () => {
    it('should pass with valid phone only', () => {
      expect(validateContactMethod('13800138000')).toEqual({ valid: true })
    })

    it('should pass with valid wechat only', () => {
      expect(validateContactMethod(undefined, 'wechat_id_123')).toEqual({ valid: true })
    })

    it('should pass with both phone and wechat', () => {
      expect(validateContactMethod('13800138000', 'wechat_id')).toEqual({ valid: true })
    })

    it('should fail when neither contact provided', () => {
      const result = validateContactMethod()
      expect(result.valid).toBe(false)
      expect(result.error).toContain('至少填写一种联系方式')
    })

    it('should fail with empty strings', () => {
      const result = validateContactMethod('', '')
      expect(result.valid).toBe(false)
      expect(result.error).toContain('至少填写一种联系方式')
    })

    it('should fail invalid phone format', () => {
      const result = validateContactMethod('123')
      expect(result.valid).toBe(false)
      expect(result.error).toContain('手机号格式不正确')
    })

    it('should fail phone starting with invalid digit', () => {
      const result = validateContactMethod('23800138000')
      expect(result.valid).toBe(false)
      expect(result.error).toContain('手机号格式不正确')
    })

    it('should fail phone too short', () => {
      const result = validateContactMethod('1380013800')
      expect(result.valid).toBe(false)
      expect(result.error).toContain('手机号格式不正确')
    })

    it('should fail phone too long', () => {
      const result = validateContactMethod('138001380001')
      expect(result.valid).toBe(false)
      expect(result.error).toContain('手机号格式不正确')
    })
  })

  describe('validateCategory', () => {
    it('should pass all valid categories', () => {
      const validCategories = ['TEXTBOOKS', 'DIGITAL', 'DAILY', 'CLOTHING', 'ELECTRONICS', 'SPORTS', 'HOBBY', 'OTHER']
      validCategories.forEach(cat => {
        expect(validateCategory(cat)).toEqual({ valid: true })
      })
    })

    it('should fail empty category', () => {
      const result = validateCategory('')
      expect(result.valid).toBe(false)
      expect(result.error).toContain('请选择商品分类')
    })

    it('should fail invalid category', () => {
      const result = validateCategory('INVALID')
      expect(result.valid).toBe(false)
      expect(result.error).toContain('无效的商品分类')
    })
  })

  describe('validateCondition', () => {
    it('should pass all valid conditions', () => {
      const validConditions = ['NEW', 'LIKE_NEW', 'GOOD', 'FAIR']
      validConditions.forEach(cond => {
        expect(validateCondition(cond)).toEqual({ valid: true })
      })
    })

    it('should fail empty condition', () => {
      const result = validateCondition('')
      expect(result.valid).toBe(false)
      expect(result.error).toContain('请选择商品成色')
    })

    it('should fail invalid condition', () => {
      const result = validateCondition('POOR')
      expect(result.valid).toBe(false)
      expect(result.error).toContain('无效的商品成色')
    })
  })

  describe('validateImageUrls', () => {
    it('should pass valid image URLs', () => {
      const urls = ['https://example.com/image1.jpg', 'https://example.com/image2.png']
      expect(validateImageUrls(urls)).toEqual({ valid: true })
    })

    it('should fail empty array', () => {
      const result = validateImageUrls([])
      expect(result.valid).toBe(false)
      expect(result.error).toContain('至少上传一张')
    })

    it('should fail when more than 9 images', () => {
      const urls = Array(10).fill('https://example.com/image.jpg')
      const result = validateImageUrls(urls)
      expect(result.valid).toBe(false)
      expect(result.error).toContain('最多只能上传9张')
    })

    it('should fail invalid URL format', () => {
      const urls = ['not-a-url']
      const result = validateImageUrls(urls)
      expect(result.valid).toBe(false)
      expect(result.error).toContain('图片格式不支持')
    })

    it('should fail unsupported image format', () => {
      const urls = ['https://example.com/image.gif']
      const result = validateImageUrls(urls)
      expect(result.valid).toBe(false)
      expect(result.error).toContain('图片格式不支持')
    })

    it('should fail empty URL string', () => {
      const urls = ['']
      const result = validateImageUrls(urls)
      expect(result.valid).toBe(false)
    })
  })

  describe('Complete Item Validation', () => {
    interface ItemInput {
      title: string
      description: string
      price: number
      category: string
      condition: string
      contactPhone?: string
      contactWechat?: string
      policyAgreed: boolean
      imageUrls: string[]
    }

    function validateCompleteItem(input: ItemInput): { valid: boolean; errors: string[] } {
      const errors: string[] = []

      const titleResult = validateTitle(input.title)
      if (!titleResult.valid) errors.push(titleResult.error!)

      const descResult = validateDescription(input.description)
      if (!descResult.valid) errors.push(descResult.error!)

      const priceResult = validatePrice(input.price)
      if (!priceResult.valid) errors.push(priceResult.error!)

      const categoryResult = validateCategory(input.category)
      if (!categoryResult.valid) errors.push(categoryResult.error!)

      const conditionResult = validateCondition(input.condition)
      if (!conditionResult.valid) errors.push(conditionResult.error!)

      const contactResult = validateContactMethod(input.contactPhone, input.contactWechat)
      if (!contactResult.valid) errors.push(contactResult.error!)

      const policyResult = validatePolicyAgreed(input.policyAgreed)
      if (!policyResult.valid) errors.push(policyResult.error!)

      const imagesResult = validateImageUrls(input.imageUrls)
      if (!imagesResult.valid) errors.push(imagesResult.error!)

      return {
        valid: errors.length === 0,
        errors,
      }
    }

    it('should pass valid complete item', () => {
      const validItem: ItemInput = {
        title: 'Valid item title',
        description: 'This is a valid description with enough characters',
        price: 100,
        category: 'TEXTBOOKS',
        condition: 'NEW',
        contactPhone: '13800138000',
        policyAgreed: true,
        imageUrls: ['https://example.com/image.jpg'],
      }

      expect(validateCompleteItem(validItem)).toEqual({ valid: true, errors: [] })
    })

    it('should fail invalid complete item with multiple errors', () => {
      const invalidItem: ItemInput = {
        title: '短',
        description: '短',
        price: -10,
        category: '',
        condition: '',
        policyAgreed: false,
        imageUrls: [],
      }

      const result = validateCompleteItem(invalidItem)
      expect(result.valid).toBe(false)
      expect(result.errors.length).toBeGreaterThan(0)
      expect(result.errors.length).toBe(8) // All 8 validations should fail (title, description, price, category, condition, contact, policy, images)
    })
  })
})
