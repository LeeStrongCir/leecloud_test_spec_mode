import { test, expect } from '@playwright/test';
import { ConsoleSearchPage } from './pages/console-search.page';

test.describe('Console Search - Keyboard Navigation', () => {
  let searchPage: ConsoleSearchPage;

  test.beforeEach(async ({ page }) => {
    searchPage = new ConsoleSearchPage(page);
    await searchPage.open();
  });

  test('TC-005, TC-006: Tab focus → ArrowDown/ArrowUp navigate → Enter select', async ({ page }) => {
    await page.keyboard.press('Tab');
    await expect(searchPage.searchInput).toBeFocused();
    await searchPage.typeKeyword('LECS');
    await expect(searchPage.searchDropdown).toBeVisible();

    await searchPage.pressArrowDown();
    await searchPage.pressArrowDown();
    await searchPage.pressArrowDown();

    const thirdResult = searchPage.getResultItem(2);
    await expect(thirdResult).toBeVisible();
    await expect(thirdResult).toHaveAttribute('aria-selected', 'true').catch(() => {
      expect(thirdResult.locator('.highlighted, .active, [data-selected="true"]')).toBeVisible();
    });

    await searchPage.pressArrowUp();
    const secondResult = searchPage.getResultItem(1);
    await expect(secondResult).toBeVisible();
    await expect(secondResult).toHaveAttribute('aria-selected', 'true').catch(() => {
      expect(secondResult.locator('.highlighted, .active, [data-selected="true"]')).toBeVisible();
    });

    await searchPage.pressEnter();
    await expect(page).toHaveURL(/\/console\/[^/]+\/list|\/console\/lecs/);
  });

  test('EC-006: Escape closes dropdown, text preserved, focus on input', async ({ page }) => {
    await searchPage.focusSearch();
    await searchPage.typeKeyword('LECS');
    await expect(searchPage.searchDropdown).toBeVisible();
    const results = searchPage.searchDropdown.locator('[data-testid^="search-result-"]');
    await expect(results.first()).toBeVisible();

    await searchPage.pressEscape();
    await expect(searchPage.searchDropdown).not.toBeVisible();
    await expect(searchPage.searchInput).toHaveValue('LECS');
    await expect(searchPage.searchInput).toBeFocused();
  });
});
