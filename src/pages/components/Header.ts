import { expect, type Locator, type Page } from '@playwright/test';

/** Header + burger menu shared by every page behind the login. */
export class Header {
  readonly cartLink: Locator;
  readonly cartBadge: Locator;
  private readonly menuButton: Locator;
  private readonly logoutLink: Locator;
  private readonly resetAppStateLink: Locator;
  private readonly closeMenuButton: Locator;

  constructor(page: Page) {
    this.cartLink = page.getByTestId('shopping-cart-link');
    this.cartBadge = page.getByTestId('shopping-cart-badge');
    this.menuButton = page.getByRole('button', { name: 'Open Menu' });
    this.closeMenuButton = page.getByRole('button', { name: 'Close Menu' });
    this.logoutLink = page.getByTestId('logout-sidebar-link');
    this.resetAppStateLink = page.getByTestId('reset-sidebar-link');
  }

  async openCart(): Promise<void> {
    await this.cartLink.click();
  }

  async logout(): Promise<void> {
    await this.openMenu();
    await this.logoutLink.click();
  }

  async resetAppState(): Promise<void> {
    await this.openMenu();
    await this.resetAppStateLink.click();
    await this.closeMenuButton.click();
  }

  /**
   * The closed menu is parked off-screen (still "visible" to Playwright) and occasionally ignores a
   * click made during a re-render, so retry until its links have slid into the viewport.
   */
  private async openMenu(): Promise<void> {
    await expect(async () => {
      await this.menuButton.click();
      await expect(this.logoutLink).toBeInViewport({ timeout: 2_000 });
    }).toPass({ timeout: 10_000 });
  }
}
