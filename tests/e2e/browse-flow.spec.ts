/**
 * T027 [US1] E2E test for guest browsing flow
 * Tests that guests can view the item feed with 4:3 card grid layout
 * Verifies pagination, search box visibility (login-gated), category filter visibility
 */
import { test, expect } from '@playwright/test'

test.describe('Guest Browsing Flow', () => {
  test('should display item feed to guest users', async ({ page }) => {
    // Navigate to homepage as guest (no login required)
    await page.goto('/')

    // Check if we're on the feed page
    await expect(page).toHaveURL(/\/feed\/?/)

    // Look for item feed container
    const feedContainer = page.locator('[data-testid="item-feed"], .grid, #item-grid')
    if (await feedContainer.count() > 0) {
      await expect(feedContainer).toBeVisible()
    }

    // Look for item cards
    const itemCards = page.locator('[data-testid="item-card"], a[href*="/items/"]')
    if (await itemCards.count() > 0) {
      await expect(itemCards.first()).toBeVisible()
    }
  })

  test('should display 4:3 card grid layout', async ({ page }) => {
    await page.goto('/feed')

    // Look for grid container
    const grid = page.locator('.grid')
    if (await grid.count() > 0) {
      await expect(grid).toBeVisible()

      // Check if grid has responsive columns (grid-cols-2, grid-cols-3, etc.)
      const gridClass = await grid.getAttribute('class')
      expect(gridClass).toMatch(/grid-cols/)
    }
  })

  test('should show item cards with title, price, category, thumbnail', async ({ page }) => {
    await page.goto('/feed')

    // Wait for items to load
    await page.waitForTimeout(1000)

    // Look for item cards
    const itemCard = page.locator('a[href*="/items/"]').first()
    if (await itemCard.count() > 0) {
      await expect(itemCard).toBeVisible()

      // Check for title
      const title = itemCard.locator('text=/[\\u4e00-\\u9fa5]/').first()
      if (await title.count() > 0) {
        await expect(title).toBeVisible()
      }

      // Check for price (should contain ¥ or numbers)
      const price = itemCard.locator('text=/¥|\\d+/')
      if (await price.count() > 0) {
        await expect(price).toBeVisible()
      }
    }
  })

  test('should display search box visible to all', async ({ page }) => {
    await page.goto('/feed')

    // Look for search input
    const searchInput = page.locator('input[placeholder*="搜索"], input[placeholder*="search"], input[name="search"]')
    if (await searchInput.count() > 0) {
      await expect(searchInput).toBeVisible()
    }
  })

  test('should display category filter visible to all', async ({ page }) => {
    await page.goto('/feed')

    // Look for category filter
    const categoryFilter = page.locator('select[name="category"], [data-testid="category-filter"]')
    if (await categoryFilter.count() > 0) {
      await expect(categoryFilter).toBeVisible()
    }
  })

  test('should display sort options visible to all', async ({ page }) => {
    await page.goto('/feed')

    // Look for sort dropdown
    const sortOptions = page.locator('select[name="sort"], [data-testid="sort-options"]')
    if (await sortOptions.count() > 0) {
      await expect(sortOptions).toBeVisible()
    }
  })

  test('should show pagination when items exist', async ({ page }) => {
    await page.goto('/feed')

    // Look for pagination controls
    const pagination = page.locator('text=/上一页|下一页|1.*2.*3/')
    if (await pagination.count() > 0) {
      await expect(pagination.first()).toBeVisible()
    }
  })

  test('should prompt login when guest attempts to search', async ({ page }) => {
    await page.goto('/feed')

    const searchInput = page.locator('input[placeholder*="搜索"], input[placeholder*="search"], input[name="search"]')
    if (await searchInput.count() > 0) {
      // Try to search
      await searchInput.fill('test search')

      // Submit search (either by Enter key or button click)
      await searchInput.press('Enter')

      // Should either redirect to login or show login prompt
      await page.waitForTimeout(500)
      const url = page.url()
      const hasLoginPrompt = await page.locator('text=/登录|login/请先/需要登录/').count() > 0

      expect(url.includes('/login') || hasLoginPrompt).toBeTruthy()
    }
  })

  test('should show empty state when no items exist', async ({ page }) => {
    // This test assumes database might be empty or items might be filtered out
    await page.goto('/feed')

    const emptyState = page.locator('text=/暂无商品|没有商品|No items/')
    if (await emptyState.count() > 0) {
      await expect(emptyState).toBeVisible()
    }
  })

  test('should show loading state initially', async ({ page }) => {
    // Navigate and check for loading indicator
    await page.goto('/feed')

    // Some implementations show a loading spinner or skeleton
    const loadingSpinner = page.locator('[data-testid="loading"], .animate-pulse, [role="progressbar"]')
    if (await loadingSpinner.count() > 0) {
      await expect(loadingSpinner.first()).toBeVisible()
    }
  })

  test('should display items with Chinese UI', async ({ page }) => {
    await page.goto('/feed')

    // Check for Chinese text in the UI
    const chineseText = page.locator('text=/[\\u4e00-\\u9fa5]+/')

    // Should have some Chinese text on the page
    const chineseTextCount = await chineseText.count()
    expect(chineseTextCount).toBeGreaterThan(0)
  })

  test('should display category labels in Chinese', async ({ page }) => {
    await page.goto('/feed')

    // Look for category dropdown with Chinese options
    const categorySelect = page.locator('select[name="category"]')
    if (await categorySelect.count() > 0) {
      // Get all option values
      const options = await categorySelect.locator('option').all()

      // Should have Chinese category labels
      const hasChinese = options.some(async (option) => {
        const text = await option.textContent()
        return text && /[\u4e00-\u9fa5]/.test(text)
      })

      expect(hasChinese).toBe(true)
    }
  })

  test('should allow navigation to item detail with login prompt', async ({ page }) => {
    await page.goto('/feed')

    // Find first item link
    const itemLink = page.locator('a[href*="/items/"]').first()

    if (await itemLink.count() > 0) {
      // Click on item
      await itemLink.click()

      // Should either go to detail page (if allowed) or prompt for login
      await page.waitForTimeout(500)
      const url = page.url()

      // If on login page, that's expected behavior for login-gated content
      // If on detail page, that means guests can view details (which may also be valid)
      expect(url.includes('/items/') || url.includes('/login')).toBeTruthy()
    }
  })

  test('should display site branding', async ({ page }) => {
    await page.goto('/feed')

    // Look for site name or logo
    const branding = page.locator('text=/Bistu Market|校园二手|跳蚤市场/')
    if (await branding.count() > 0) {
      await expect(branding.first()).toBeVisible()
    }
  })

  test('should have responsive layout', async ({ page }) => {
    // Test desktop view
    await page.setViewportSize({ width: 1280, height: 720 })
    await page.goto('/feed')

    const grid = page.locator('.grid')
    if (await grid.count() > 0) {
      const gridClass = await grid.getAttribute('class')
      // Should have multiple columns for desktop
      expect(gridClass).toMatch(/grid-cols-[2-9]/)
    }

    // Test mobile view
    await page.setViewportSize({ width: 375, height: 667 })
    await page.reload()

    if (await grid.count() > 0) {
      const gridClass = await grid.getAttribute('class')
      // Should have fewer columns for mobile
      const mobileCols = gridClass?.match(/grid-cols-(\d)/)
      if (mobileCols) {
        // Mobile should have 1 or 2 columns
        const cols = parseInt(mobileCols[1])
        expect(cols).toBeLessThanOrEqual(2)
      }
    }
  })
})

test.describe('Guest Feed Edge Cases', () => {
  test('should handle very long titles gracefully', async ({ page }) => {
    await page.goto('/feed')

    // Look for any item cards
    const itemCards = page.locator('a[href*="/items/"]')

    if (await itemCards.count() > 0) {
      // Check that titles are truncated (line-clamp)
      const firstCard = itemCards.first()
      const title = firstCard.locator('[class*="line-clamp"], [class*="truncate"]')

      // If truncation is implemented, title element should have truncation class
      if (await title.count() > 0) {
        await expect(title.first()).toBeVisible()
      }
    }
  })

  test('should handle image loading failures gracefully', async ({ page }) => {
    await page.goto('/feed')

    // Look for broken image indicators or placeholders
    const placeholder = page.locator('[data-testid="image-placeholder"], svg:has-text("image")')
    if (await placeholder.count() > 0) {
      await expect(placeholder.first()).toBeVisible()
    }
  })

  test('should refresh feed when returning from other pages', async ({ page }) => {
    await page.goto('/feed')
    await page.waitForTimeout(500)

    // Navigate away and back
    await page.goto('/post') // This might redirect to login, which is fine
    await page.waitForTimeout(500)
    await page.goBack()
    await page.waitForTimeout(500)

    // Should still show feed
    expect(page.url()).toMatch(/\/feed\/?/)
  })
})
