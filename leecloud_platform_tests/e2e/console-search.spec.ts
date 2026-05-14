import { test, expect } from '@playwright/test';
import { ConsoleSearchPage } from './pages/console-search.page';

test.describe('Console Search - Core Search Flow', () => {
  let searchPage: ConsoleSearchPage;

  test.beforeEach(async ({ page }) => {
    searchPage = new ConsoleSearchPage(page);
    await searchPage.open();
  });

  test('TC-001: Basic keyword search - type LECS and navigate to result', async ({ page }) => {
    await searchPage.focusSearch();
    await searchPage.typeKeyword('LECS');
    await expect(searchPage.searchDropdown).toBeVisible();
    const firstResult = searchPage.getResultItem(0);
    await expect(firstResult).toBeVisible();
    await expect(firstResult).toContainText('LECS主机');
    await searchPage.selectResult(0);
    await expect(page).toHaveURL(/\/console\/lecs-hosts\/list/);
    await expect(page.locator('body')).toBeVisible();
  });

  test('TC-002, TC-004: Exact match - type full name and verify badge', async ({ page }) => {
    await searchPage.focusSearch();
    await searchPage.typeKeyword('LECS主机');
    await expect(searchPage.searchDropdown).toBeVisible();
    const firstResult = searchPage.getResultItem(0);
    await expect(firstResult).toBeVisible();
    const exactBadge = firstResult.locator('[data-testid="match-badge-exact"]');
    await expect(exactBadge).toBeVisible();
    await expect(exactBadge).toContainText('精确匹配');
    await searchPage.selectResult(0);
    await expect(page).toHaveURL(/\/console\/lecs-hosts\/list/);
  });

  test('TC-003: Fuzzy match - type related keyword and verify LECS主机', async ({ page }) => {
    await searchPage.focusSearch();
    await searchPage.typeKeyword('云服务器');
    await expect(searchPage.searchDropdown).toBeVisible();
    const results = searchPage.searchDropdown.locator('[data-testid^="search-result-"]');
    await expect(results.first()).toBeVisible();
    const lecsResult = results.filter({ hasText: 'LECS主机' }).first();
    await expect(lecsResult).toBeVisible();
    const fuzzyBadge = lecsResult.locator('[data-testid="match-badge-fuzzy"]');
    await expect(fuzzyBadge).toBeVisible();
    await expect(fuzzyBadge).toContainText('模糊匹配');
  });

  test.describe('Search History', () => {
    test('TC-020: Search history items shown after performing searches', async ({ page }) => {
      await searchPage.focusSearch();
      await searchPage.typeKeyword('LECS');
      await searchPage.selectResult(0);
      await page.waitForURL(/\/console\/lecs-hosts\/list/);
      await searchPage.open();
      await searchPage.focusSearch();
      await expect(searchPage.searchDropdown).toBeVisible();
      const historyItem = searchPage.getHistoryItem(0);
      await expect(historyItem).toBeVisible();
    });

    test('TC-022: Click history item triggers search', async ({ page }) => {
      await searchPage.focusSearch();
      await searchPage.typeKeyword('LECS');
      await searchPage.selectResult(0);
      await page.waitForURL(/\/console\/lecs-hosts\/list/);
      await searchPage.open();
      await searchPage.focusSearch();
      await expect(searchPage.searchDropdown).toBeVisible();
      const historyItem = searchPage.getHistoryItem(0);
      await expect(historyItem).toBeVisible();
      await historyItem.click();
      await expect(page).toHaveURL(/\/console\/lecs-hosts\/list/);
    });
  });
});
