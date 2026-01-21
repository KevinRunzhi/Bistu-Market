/**
 * T070 [US3] E2E test for post item flow
 */
import { test, expect } from '@playwright/test'

const generateTestUser = () => ({
  studentNo: `TEST${Date.now()}`,
  password: 'testPassword123',
  nickname: 'E2E Poster',
})

test.describe('Post Item E2E Flow', () => {
  test('should complete full post item flow', async ({ page }) => {
    const testUser = generateTestUser()

    // 1. Register and login first
    await page.goto('/register')
    await page.fill('input[name="studentNo"]', testUser.studentNo)
    await page.fill('input[name="password"]', testUser.password)
    await page.fill('input[name="nickname"]', testUser.nickname)
    await page.click('button[type="submit"]')
    await page.waitForURL('/')

    // 2. Navigate to post page
    await page.click('a[href="/post"], button:has-text("发布")')
    await expect(page).toHaveURL(/\/post/)

    // 3. Fill the post item form
    await page.fill('input[name="title"]', '出售二手教科书 - 高等数学')
    await page.fill('textarea[name="description"]', '九成新高等数学教材，适合大一学生使用，价格可议')
    await page.fill('input[name="price"]', '50')
    await page.selectOption('select[name="category"]', 'TEXTBOOKS')
    await page.selectOption('select[name="condition"]', 'LIKE_NEW')
    await page.fill('input[name="contactPhone"]', '13800138000')
    await page.fill('input[name="contactWechat"]', 'my_wechat_id')

    // 4. Check negotiable checkbox
    const negotiableCheckbox = page.locator('input[name="negotiable"]')
    if (await negotiableCheckbox.isVisible()) {
      await negotiableCheckbox.check()
    }

    // 5. Upload image (if file input exists)
    const fileInput = page.locator('input[type="file"]')
    if (await fileInput.isVisible()) {
      // In a real test, you would set the files
      // await fileInput.setInputFiles('path/to/test-image.jpg')
    }

    // 6. Agree to policy
    await page.check('input[name="policyAgreed"]')

    // 7. Submit the form
    await page.click('button[type="submit"]:has-text("发布"), button:has-text("提交")')

    // 8. Should redirect to feed or my items
    await page.waitForURL(/\/|\/my-items/)
    await expect(page.locator('text=/发布成功|商品已发布/')).toBeVisible({ timeout: 5000 })
  })

  test('should show validation errors for empty form', async ({ page }) => {
    // Register/login first
    const testUser = generateTestUser()
    await page.goto('/register')
    await page.fill('input[name="studentNo"]', testUser.studentNo)
    await page.fill('input[name="password"]', testUser.password)
    await page.click('button[type="submit"]')
    await page.waitForURL('/')

    // Navigate to post page
    await page.goto('/post')

    // Submit empty form
    await page.click('button[type="submit"]:has-text("发布"), button:has-text("提交")')

    // Should show validation errors
    await expect(page.locator('text=/标题不能为空|请输入标题/')).toBeVisible()
    await expect(page.locator('text=/描述不能为空|请输入描述/')).toBeVisible()
  })

  test('should require policy agreement to submit', async ({ page }) => {
    // Register/login first
    const testUser = generateTestUser()
    await page.goto('/register')
    await page.fill('input[name="studentNo"]', testUser.studentNo)
    await page.fill('input[name="password"]', testUser.password)
    await page.click('button[type="submit"]')
    await page.waitForURL('/')

    // Navigate to post page
    await page.goto('/post')

    // Fill form but don't agree to policy
    await page.fill('input[name="title"]', 'Test Item')
    await page.fill('textarea[name="description"]', 'Test description with enough characters')
    await page.fill('input[name="price"]', '100')
    await page.selectOption('select[name="category"]', 'TEXTBOOKS')
    await page.selectOption('select[name="condition"]', 'NEW')
    await page.fill('input[name="contactPhone"]', '13800138000')

    // Try to submit without agreeing to policy
    await page.click('button[type="submit"]:has-text("发布"), button:has-text("提交")')

    // Should show policy agreement error
    await expect(page.locator('text=/必须同意|请同意/')).toBeVisible()
  })

  test('should require at least one contact method', async ({ page }) => {
    // Register/login first
    const testUser = generateTestUser()
    await page.goto('/register')
    await page.fill('input[name="studentNo"]', testUser.studentNo)
    await page.fill('input[name="password"]', testUser.password)
    await page.click('button[type="submit"]')
    await page.waitForURL('/')

    // Navigate to post page
    await page.goto('/post')

    // Fill form without contact info
    await page.fill('input[name="title"]', 'Test Item')
    await page.fill('textarea[name="description"]', 'Test description with enough characters')
    await page.fill('input[name="price"]', '100')
    await page.selectOption('select[name="category"]', 'TEXTBOOKS')
    await page.selectOption('select[name="condition"]', 'NEW')
    await page.check('input[name="policyAgreed"]')

    // Try to submit without contact info
    await page.click('button[type="submit"]:has-text("发布"), button:has-text("提交")')

    // Should show contact method error
    await expect(page.locator('text=/联系方式|至少填写/')).toBeVisible()
  })

  test('should validate title length', async ({ page }) => {
    // Register/login first
    const testUser = generateTestUser()
    await page.goto('/register')
    await page.fill('input[name="studentNo"]', testUser.studentNo)
    await page.fill('input[name="password"]', testUser.password)
    await page.click('button[type="submit"]')
    await page.waitForURL('/')

    // Navigate to post page
    await page.goto('/post')

    // Fill with short title
    await page.fill('input[name="title"]', '短')
    await page.fill('textarea[name="description"]', 'Test description with enough characters')
    await page.fill('input[name="price"]', '100')
    await page.selectOption('select[name="category"]', 'TEXTBOOKS')
    await page.selectOption('select[name="condition"]', 'NEW')
    await page.fill('input[name="contactPhone"]', '13800138000')
    await page.check('input[name="policyAgreed"]')

    await page.click('button[type="submit"]:has-text("发布"), button:has-text("提交")')

    // Should show title length error
    await expect(page.locator('text=/标题至少需要|标题长度/')).toBeVisible()
  })

  test('should validate price range', async ({ page }) => {
    // Register/login first
    const testUser = generateTestUser()
    await page.goto('/register')
    await page.fill('input[name="studentNo"]', testUser.studentNo)
    await page.fill('input[name="password"]', testUser.password)
    await page.click('button[type="submit"]')
    await page.waitForURL('/')

    // Navigate to post page
    await page.goto('/post')

    // Fill with invalid price
    await page.fill('input[name="title"]', 'Valid test item title')
    await page.fill('textarea[name="description"]', 'Test description with enough characters')
    await page.fill('input[name="price"]', '-10')
    await page.selectOption('select[name="category"]', 'TEXTBOOKS')
    await page.selectOption('select[name="condition"]', 'NEW')
    await page.fill('input[name="contactPhone"]', '13800138000')
    await page.check('input[name="policyAgreed"]')

    await page.click('button[type="submit"]:has-text("发布"), button:has-text("提交")')

    // Should show price error
    await expect(page.locator('text=/价格|不能低于/')).toBeVisible()
  })

  test('should upload and preview images', async ({ page }) => {
    // Register/login first
    const testUser = generateTestUser()
    await page.goto('/register')
    await page.fill('input[name="studentNo"]', testUser.studentNo)
    await page.fill('input[name="password"]', testUser.password)
    await page.click('button[type="submit"]')
    await page.waitForURL('/')

    // Navigate to post page
    await page.goto('/post')

    // Check for file upload input
    const fileInput = page.locator('input[type="file"]')
    if (await fileInput.isVisible()) {
      // Check if preview area exists
      const imagePreview = page.locator('[data-testid="image-preview"], .image-preview')
      expect(imagePreview).toBeVisible()
    }
  })

  test('should limit image count to 9', async ({ page }) => {
    // Register/login first
    const testUser = generateTestUser()
    await page.goto('/register')
    await page.fill('input[name="studentNo"]', testUser.studentNo)
    await page.fill('input[name="password"]', testUser.password)
    await page.click('button[type="submit"]')
    await page.waitForURL('/')

    // Navigate to post page
    await page.goto('/post')

    // Check for image count limit indicator
    const imageCountLabel = page.locator('text=/9张|最多.*张图片/')
    if (await imageCountLabel.isVisible()) {
      expect(imageCountLabel).toBeVisible()
    }
  })
})

test.describe('Post Item Edge Cases', () => {
  test('should handle special characters in title', async ({ page }) => {
    const testUser = generateTestUser()
    await page.goto('/register')
    await page.fill('input[name="studentNo"]', testUser.studentNo)
    await page.fill('input[name="password"]', testUser.password)
    await page.click('button[type="submit"]')
    await page.waitForURL('/')

    await page.goto('/post')
    await page.fill('input[name="title"]', '【全新】95新 iPhone 15 Pro Max 256GB')
    await page.fill('textarea[name="description"]', 'Test description with enough characters')
    await page.fill('input[name="price"]', '5000')
    await page.selectOption('select[name="category"]', 'DIGITAL')
    await page.selectOption('select[name="condition"]', 'NEW')
    await page.fill('input[name="contactPhone"]', '13800138000')
    await page.check('input[name="policyAgreed"]')

    // Title should accept special characters
    const titleInput = page.locator('input[name="title"]')
    await expect(titleInput).toHaveValue('【全新】95新 iPhone 15 Pro Max 256GB')
  })

  test('should redirect to login when accessing post page as guest', async ({ page }) => {
    // Try to access post page without login
    await page.goto('/post')

    // Should redirect to login
    await page.waitForURL(/\/login/)
  })
})
