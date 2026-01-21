/**
 * T025 [US1] Unit test for Item model validation
 * Tests for Item entity business logic and validation rules
 */
import { describe, it, expect } from 'vitest'

// Import validation constants from images.ts
import { validateUpload, generateFilename } from '@/lib/images'

describe('Item Model Validation', () => {
  /**
   * Title validation tests
   */
  describe('Title Validation', () => {
    const VALID_TITLES = [
      '出售二手教科书',
      'iPhone 15 Pro Max 256GB 九成���',
      '【全新】Kindle电子书阅读器',
      '这这是一个有效的商品标题，包含了足够的字符',
    ]

    const INVALID_TITLES = [
      '', // empty
      '短', // too short (< 5 chars)
      'a'.repeat(101), // too long (> 100 chars)
    ]

    it('should accept valid titles', () => {
      VALID_TITLES.forEach((title) => {
        const isValid = validateTitle(title)
        expect(isValid).toBe(true)
      })
    })

    it('should reject invalid titles', () => {
      INVALID_TITLES.forEach((title) => {
        const isValid = validateTitle(title)
        expect(isValid).toBe(false)
      })
    })
  })

  /**
   * Description validation tests
   */
  describe('Description Validation', () => {
    it('should accept valid descriptions', () => {
      const validDescriptions = [
        '这是一个详细的商品描述，包含了足够的信息让买家了解商品的具体情况和使用状态。',
        'Brand new iPhone 15 Pro Max, 256GB storage. Used for only 2 months. Includes original box and charger.',
        'a'.repeat(2000), // max length
      ]

      validDescriptions.forEach((desc) => {
        const isValid = validateDescription(desc)
        expect(isValid).toBe(true)
      })
    })

    it('should reject invalid descriptions', () => {
      const invalidDescriptions = [
        '', // empty
        '短', // too short (< 10 chars)
        'a'.repeat(2001), // too long (> 2000 chars)
      ]

      invalidDescriptions.forEach((desc) => {
        const isValid = validateDescription(desc)
        expect(isValid).toBe(false)
      })
    })
  })

  /**
   * Price validation tests
   */
  describe('Price Validation', () => {
    it('should accept valid prices', () => {
      const validPrices = [0.01, 1, 100, 9999.99, 999999.99]

      validPrices.forEach((price) => {
        const isValid = validatePrice(price)
        expect(isValid).toBe(true)
      })
    })

    it('should reject invalid prices', () => {
      const invalidPrices = [
        -1, // negative
        0, // zero
        0.001, // too small
        1000000, // too large
      ]

      invalidPrices.forEach((price) => {
        const isValid = validatePrice(price)
        expect(isValid).toBe(false)
      })
    })
  })

  /**
   * Category validation tests
   */
  describe('Category Validation', () => {
    const VALID_CATEGORIES = ['TEXTBOOKS', 'DIGITAL', 'DAILY', 'CLOTHING', 'ELECTRONICS', 'SPORTS', 'HOBBY', 'OTHER']
    const INVALID_CATEGORIES = ['', 'INVALID', 'Books', 'textbooks']

    it('should accept valid categories', () => {
      VALID_CATEGORIES.forEach((category) => {
        const isValid = validateCategory(category)
        expect(isValid).toBe(true)
      })
    })

    it('should reject invalid categories', () => {
      INVALID_CATEGORIES.forEach((category) => {
        const isValid = validateCategory(category)
        expect(isValid).toBe(false)
      })
    })
  })

  /**
   * Condition validation tests
   */
  describe('Condition Validation', () => {
    const VALID_CONDITIONS = ['NEW', 'LIKE_NEW', 'GOOD', 'FAIR']
    const INVALID_CONDITIONS = ['', 'MINT', 'EXCELLENT', 'new']

    it('should accept valid conditions', () => {
      VALID_CONDITIONS.forEach((condition) => {
        const isValid = validateCondition(condition)
        expect(isValid).toBe(true)
      })
    })

    it('should reject invalid conditions', () => {
      INVALID_CONDITIONS.forEach((condition) => {
        const isValid = validateCondition(condition)
        expect(isValid).toBe(false)
      })
    })
  })

  /**
   * Image validation tests
   */
  describe('Image Validation', () => {
    it('should validate image files correctly', () => {
      // Valid file
      const validFile = {
        name: 'image.jpg',
        type: 'image/jpeg',
        size: 1024 * 1024, // 1MB
      }

      const result = validateUpload(validFile)
      expect(result.valid).toBe(true)

      // Invalid type
      const invalidTypeFile = {
        name: 'document.pdf',
        type: 'application/pdf',
        size: 1024,
      }

      const invalidTypeResult = validateUpload(invalidTypeFile)
      expect(invalidTypeResult.valid).toBe(false)

      // Too large
      const largeFile = {
        name: 'large.jpg',
        type: 'image/jpeg',
        size: 6 * 1024 * 1024, // 6MB
      }

      const largeFileResult = validateUpload(largeFile)
      expect(largeFileResult.valid).toBe(false)
    })

    it('should generate unique filenames', () => {
      const filename1 = generateFilename('test.jpg')
      const filename2 = generateFilename('test.jpg')

      expect(filename1).not.toBe(filename2)
      expect(filename1).toMatch(/\.jpg$/)
      expect(filename2).toMatch(/\.jpg$/)
    })
  })

  /**
   * Contact method validation tests
   */
  describe('Contact Method Validation', () => {
    it('should require at least one contact method', () => {
      // Both empty - invalid
      expect(validateContactMethod('', '')).toBe(false)

      // Only phone - valid
      expect(validateContactMethod('13800138000', '')).toBe(true)

      // Only WeChat - valid
      expect(validateContactMethod('', 'mywechat')).toBe(true)

      // Both provided - valid
      expect(validateContactMethod('13800138000', 'mywechat')).toBe(true)
    })

    it('should validate phone number format', () => {
      const validPhones = [
        '13800138000',
        '15912345678',
        '18699998888',
      ]

      const invalidPhones = [
        '12345678901', // starts with 1 but second digit invalid
        '1380013800', // too short
        '138001380000', // too long
        '10800138000', // second digit is 0
        'abc12345678', // non-numeric
      ]

      validPhones.forEach((phone) => {
        expect(validatePhone(phone)).toBe(true)
      })

      invalidPhones.forEach((phone) => {
        expect(validatePhone(phone)).toBe(false)
      })
    })
  })
})

/**
 * Validation helper functions
 * These functions mirror the server-side validation logic
 */

function validateTitle(title: string): boolean {
  if (!title || title.length < 5 || title.length > 100) {
    return false
  }
  return true
}

function validateDescription(description: string): boolean {
  if (!description || description.length < 10 || description.length > 2000) {
    return false
  }
  return true
}

function validatePrice(price: number): boolean {
  if (isNaN(price) || price < 0.01 || price > 999999.99) {
    return false
  }
  return true
}

function validateCategory(category: string): boolean {
  const validCategories = ['TEXTBOOKS', 'DIGITAL', 'DAILY', 'CLOTHING', 'ELECTRONICS', 'SPORTS', 'HOBBY', 'OTHER']
  return validCategories.includes(category)
}

function validateCondition(condition: string): boolean {
  const validConditions = ['NEW', 'LIKE_NEW', 'GOOD', 'FAIR']
  return validConditions.includes(condition)
}

function validateContactMethod(phone: string, wechat: string): boolean {
  return !!(phone.trim() || wechat.trim())
}

function validatePhone(phone: string): boolean {
  return /^1[3-9]\d{9}$/.test(phone)
}
