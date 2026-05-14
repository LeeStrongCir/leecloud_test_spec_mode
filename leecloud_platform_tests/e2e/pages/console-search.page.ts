import { Page, Locator } from '@playwright/test';

export class ConsoleSearchPage {
  readonly searchInput: Locator;
  readonly searchDropdown: Locator;

  constructor(private page: Page) {
    this.searchInput = page.getByTestId('search-input');
    this.searchDropdown = page.getByTestId('search-dropdown');
  }

  async open(): Promise<void> {
    await this.page.goto('/console');
  }

  async focusSearch(): Promise<void> {
    await this.searchInput.click();
  }

  async typeKeyword(keyword: string): Promise<void> {
    await this.searchInput.fill(keyword);
  }

  async getDropdownVisible(): Promise<boolean> {
    return this.searchDropdown.isVisible();
  }

  getResultItem(index: number): Locator {
    // test-id format: search-result-{matchType}-{category}-{name}
    // Since we don't know matchType/category/name upfront, use nth index
    return this.searchDropdown
      .locator('[data-testid^="search-result-"]')
      .nth(index);
  }

  async selectResult(index: number): Promise<void> {
    await this.getResultItem(index).click();
  }

  async getHistoryItem(index: number): Locator {
    // test-id format: search-history-item-{index}
    return this.page.getByTestId(`search-history-item-${index}`);
  }

  async isHistoryVisible(): Promise<boolean> {
    return this.searchDropdown.isVisible();
  }

  async closeDropdown(): Promise<void> {
    await this.page.keyboard.press('Escape');
  }

  async pressArrowDown(): Promise<void> {
    await this.page.keyboard.press('ArrowDown');
  }

  async pressArrowUp(): Promise<void> {
    await this.page.keyboard.press('ArrowUp');
  }

  async pressEnter(): Promise<void> {
    await this.page.keyboard.press('Enter');
  }

  async pressEscape(): Promise<void> {
    await this.page.keyboard.press('Escape');
  }
}
