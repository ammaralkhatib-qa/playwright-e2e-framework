import { type Locator, type Page } from '@playwright/test';

export class CheckoutCompletePage {
  readonly header: Locator;
  readonly backHomeButton: Locator;

  constructor(page: Page) {
    this.header = page.getByTestId('complete-header');
    this.backHomeButton = page.getByTestId('back-to-products');
  }
}
