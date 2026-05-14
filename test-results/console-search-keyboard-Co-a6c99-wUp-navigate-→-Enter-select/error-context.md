# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: console-search-keyboard.spec.ts >> Console Search - Keyboard Navigation >> TC-005, TC-006: Tab focus → ArrowDown/ArrowUp navigate → Enter select
- Location: e2e/console-search-keyboard.spec.ts:12:7

# Error details

```
Error: page.goto: Protocol error (Page.navigate): Cannot navigate to invalid URL
Call log:
  - navigating to "/console", waiting until "load"

```

# Test source

```ts
  1  | import { Page, Locator } from '@playwright/test';
  2  | 
  3  | export class ConsoleSearchPage {
  4  |   readonly searchInput: Locator;
  5  |   readonly searchDropdown: Locator;
  6  | 
  7  |   constructor(private page: Page) {
  8  |     this.searchInput = page.getByTestId('search-input');
  9  |     this.searchDropdown = page.getByTestId('search-dropdown');
  10 |   }
  11 | 
  12 |   async open(): Promise<void> {
> 13 |     await this.page.goto('/console');
     |                     ^ Error: page.goto: Protocol error (Page.navigate): Cannot navigate to invalid URL
  14 |   }
  15 | 
  16 |   async focusSearch(): Promise<void> {
  17 |     await this.searchInput.click();
  18 |   }
  19 | 
  20 |   async typeKeyword(keyword: string): Promise<void> {
  21 |     await this.searchInput.fill(keyword);
  22 |   }
  23 | 
  24 |   async getDropdownVisible(): Promise<boolean> {
  25 |     return this.searchDropdown.isVisible();
  26 |   }
  27 | 
  28 |   getResultItem(index: number): Locator {
  29 |     // test-id format: search-result-{matchType}-{category}-{name}
  30 |     // Since we don't know matchType/category/name upfront, use nth index
  31 |     return this.searchDropdown
  32 |       .locator('[data-testid^="search-result-"]')
  33 |       .nth(index);
  34 |   }
  35 | 
  36 |   async selectResult(index: number): Promise<void> {
  37 |     await this.getResultItem(index).click();
  38 |   }
  39 | 
  40 |   async getHistoryItem(index: number): Locator {
  41 |     // test-id format: search-history-item-{index}
  42 |     return this.page.getByTestId(`search-history-item-${index}`);
  43 |   }
  44 | 
  45 |   async isHistoryVisible(): Promise<boolean> {
  46 |     return this.searchDropdown.isVisible();
  47 |   }
  48 | 
  49 |   async closeDropdown(): Promise<void> {
  50 |     await this.page.keyboard.press('Escape');
  51 |   }
  52 | 
  53 |   async pressArrowDown(): Promise<void> {
  54 |     await this.page.keyboard.press('ArrowDown');
  55 |   }
  56 | 
  57 |   async pressArrowUp(): Promise<void> {
  58 |     await this.page.keyboard.press('ArrowUp');
  59 |   }
  60 | 
  61 |   async pressEnter(): Promise<void> {
  62 |     await this.page.keyboard.press('Enter');
  63 |   }
  64 | 
  65 |   async pressEscape(): Promise<void> {
  66 |     await this.page.keyboard.press('Escape');
  67 |   }
  68 | }
  69 | 
```