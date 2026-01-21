/**
 * T045 [US2] E2E test for register → login → view details flow
 */
import { test, expect } from '@playwright/test'

const generateTestUser = () => ({
  studentNo: `TEST${Date.now()}`,
  password: 'testPassword123',
  nickname: 'E2E Test User',
})

test.describe('Auth Flow E2E', () => {
  test('should complete full register → login → view item flow', async ({ page }) => {
    const testUser = generateTestUser()

    // 1. Navigate to register page
    await page.goto('/register')
    await expect(page).toHaveTitle(/注册/)

    // 2. Fill registration form
    await page.fill('input[name="studentNo"]', testUser.studentNo)
    await page.fill('input[name="password"]', testUser.password)
    await page.fill('input[name="nickname"]', testUser.nickname)

    // 3. Submit registration
    await page.click('button[type="submit"]')

    // 4. Should redirect to home/feed after registration
    await page.waitForURL('/')
    await expect(page.locator('text=/登录成功|注册成功/')).toBeVisible({ timeout: 5000 })

    // 5. Verify user is logged in (check for logout button or user info)
    await expect(page.locator('button:has-text("退出"), button[aria-label="logout"], button[aria-label="Logout"]')).toBeVisible()

    // 6. Logout
    await page.click('button:has-text("退出")')

    // 7. Navigate to login page
    await page.goto('/login')
    await expect(page).toHaveTitle(/登录/)

    // 8. Fill login form
    await page.fill('input[name="studentNo"]', testUser.studentNo)
    await page.fill('input[name="password"]', testUser.password)

    // 9. Submit login
    await page.click('button[type="submit"]')

    // 10. Should redirect to home/feed after login
    await page.waitForURL('/')
    await expect(page.locator('text=/登录成功/')).toBeVisible({ timeout: 5000 })

    // 11. Navigate to item list/feed
    await expect(page.locator('[data-testid="item-card"], .item-card, a[href*="/items/"]').first()).toBeVisible()

    // 12. Click on an item to view details (or create a test item first)
    const itemLink = page.locator('a[href*="/items/"]').first()
    if (await itemLink.isVisible()) {
      await itemLink.click()

      // 13. Should be on item detail page
      await expect(page.locator('h1, .item-title')).toBeVisible()

      // 14. Click "Show Contact Info" button
      const contactButton = page.locator('button:has-text("查看联系方式"), button:has-text("联系卖家")')
      if (await contactButton.isVisible()) {
        await contactButton.click()

        // 15. Contact modal should appear with safety disclaimer
        await expect(page.locator('[data-testid="contact-modal"], .modal, dialog')).toBeVisible()
        await expect(page.locator('text=/安全|注意|线下交易/')).toBeVisible()
      }
    }
  })

  test('should show validation errors on registration', async ({ page }) => {
    await page.goto('/register')

    // Submit empty form
    await page.click('button[type="submit"]')

    // Should show validation errors
    await expect(page.locator('text=/学号不能为空|请输入学号/')).toBeVisible()
    await expect(page.locator('text=/密码至少需要8个字符|密码长度/')).toBeVisible()
  })

  test('should show error on short password', async ({ page }) => {
    await page.goto('/register')

    await page.fill('input[name="studentNo"]', `TEST${Date.now()}`)
    await page.fill('input[name="password"]', 'short')
    await page.click('button[type="submit"]')

    await expect(page.locator('text=/密码至少需要8个字符/')).toBeVisible()
  })

  test('should show error on login with wrong credentials', async ({ page }) => {
    await page.goto('/login')

    await page.fill('input[name="studentNo"]', 'wrongStudent')
    await page.fill('input[name="password"]', 'wrongPassword')
    await page.click('button[type="submit"]')

    await expect(page.locator('text=/学号或密码错误/')).toBeVisible()
  })

  test('should show error on login with empty fields', async ({ page }) => {
    await page.goto('/login')

    await page.click('button[type="submit"]')

    await expect(page.locator('text=/请输入学号/')).toBeVisible()
    await expect(page.locator('text=/请输入密码/')).toBeVisible()
  })

  test('should redirect guest to login when trying to access item details', async ({ page }) => {
    // Try to access item details without authentication
    await page.goto('/items/some-item-id')

    // Should redirect to login page
    await page.waitForURL(/\/login/)
    await expect(page).toHaveURL(/\/login/)
  })

  test('should persist login session across page navigations', async ({ page }) => {
    const testUser = generateTestUser()

    // Register and login
    await page.goto('/register')
    await page.fill('input[name="studentNo"]', testUser.studentNo)
    await page.fill('input[name="password"]', testUser.password)
    await page.fill('input[name="nickname"]', testUser.nickname)
    await page.click('button[type="submit"]')

    // Wait for redirect after registration
    await page.waitForURL('/')

    // Navigate to different pages
    await page.goto('/items/test-item')
    await page.goBack()
    await page.goForward()

    // User should still be logged in
    await expect(page.locator('button:has-text("退出")')).toBeVisible()
  })

  test('should logout successfully', async ({ page }) => {
    const testUser = generateTestUser()

    // Register first
    await page.goto('/register')
    await page.fill('input[name="studentNo"]', testUser.studentNo)
    await page.fill('input[name="password"]', testUser.password)
    await page.fill('input[name="nickname"]', testUser.nickname)
    await page.click('button[type="submit"]')

    // Wait for redirect
    await page.waitForURL('/')

    // Logout
    await page.click('button:has-text("退出")')

    // Should be redirected to home/login
    await page.waitForURL(/\/|\/login/)

    // Try to access protected route - should redirect to login
    await page.goto('/items/some-item-id')
    await page.waitForURL(/\/login/)
  })

  test('should handle login with trimmed whitespace', async ({ page }) => {
    const testUser = generateTestUser()

    // Register first
    await page.goto('/register')
    await page.fill('input[name="studentNo"]', testUser.studentNo)
    await page.fill('input[name="password"]', testUser.password)
    await page.click('button[type="submit"]')
    await page.waitForURL('/')

    // Logout
    await page.click('button:has-text("退出")')

    // Login with whitespace in student number
    await page.goto('/login')
    await page.fill('input[name="studentNo"]', `  ${testUser.studentNo}  `)
    await page.fill('input[name="password"]', testUser.password)
    await page.click('button[type="submit"]')

    // Should login successfully
    await page.waitForURL('/')
    await expect(page.locator('text=/登录成功/')).toBeVisible()
  })

  test('should display Chinese error messages', async ({ page }) => {
    await page.goto('/login')

    await page.fill('input[name="studentNo"]', 'wrong')
    await page.fill('input[name="password"]', 'wrong')
    await page.click('button[type="submit"]')

    // Error message should be in Chinese
    await expect(page.locator('text=/学号或密码错误/')).toBeVisible()
  })

  test('should allow registration without nickname', async ({ page }) => {
    const testUser = {
      ...generateTestUser(),
      nickname: '',
    }

    await page.goto('/register')
    await page.fill('input[name="studentNo"]', testUser.studentNo)
    await page.fill('input[name="password"]', testUser.password)
    // Leave nickname empty

    await page.click('button[type="submit"]')

    // Should register successfully
    await page.waitForURL('/')
    await expect(page.locator('text=/注册成功/')).toBeVisible()
  })
})

test.describe('Auth Edge Cases E2E', () => {
  test('should handle concurrent login attempts', async ({ context }) => {
    const testUser = generateTestUser()

    // Create two pages
    const page1 = await context.newPage()
    const page2 = await context.newPage()

    // Both pages navigate to login
    await page1.goto('/login')
    await page2.goto('/login')

    // Both login with same credentials
    await page1.fill('input[name="studentNo"]', testUser.studentNo)
    await page1.fill('input[name="password"]', testUser.password)
    await page1.click('button[type="submit"]')

    await page2.fill('input[name="studentNo"]', testUser.studentNo)
    await page2.fill('input[name="password"]', testUser.password)
    await page2.click('button[type="submit"]')

    // Both should succeed
    await page1.waitForURL('/')
    await page2.waitForURL('/')

    await expect(page1.locator('button:has-text("退出")')).toBeVisible()
    await expect(page2.locator('button:has-text("退出")')).toBeVisible()

    await page1.close()
    await page2.close()
  })

  test('should handle browser back button after logout', async ({ page }) => {
    const testUser = generateTestUser()

    // Register
    await page.goto('/register')
    await page.fill('input[name="studentNo"]', testUser.studentNo)
    await page.fill('input[name="password"]', testUser.password)
    await page.click('button[type="submit"]')
    await page.waitForURL('/')

    // Logout
    await page.click('button:has-text("退出")')

    // Go back
    await page.goBack()

    // Should redirect to login or show not logged in state
    await page.waitForURL(/\/login/, { timeout: 5000 })
  })
})
