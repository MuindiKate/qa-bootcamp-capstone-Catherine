import { type Locator, type Page } from '@playwright/test';

export class HomePage {
  readonly page: Page;
  readonly searchBox: Locator;
  readonly searchButton: Locator;
  readonly productNames: Locator;

  constructor(page: Page) {
    this.page = page;
    this.searchBox = page.getByRole('textbox', { name: 'Search' });
    this.searchButton = page.getByRole('button', { name: 'Search' });
    this.productNames = page.getByRole('heading', { level: 5 });
  }

  async goto() {
    await this.page.goto('/');
  }

  async search(text: string) {
    await this.searchBox.fill(text);
    await this.searchButton.click();
  }

  categoryCheckbox(category: string): Locator {
    return this.page.getByRole('checkbox', { name: category, exact: true });
  }

  async filterByCategory(category: string) {
    await this.categoryCheckbox(category).check();
  }
}