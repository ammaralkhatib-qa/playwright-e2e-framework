import { test as base, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { env } from '../config/env';
import { DummyJsonClient } from '../api/DummyJsonClient';
import { LoginResponseSchema } from '../api/schemas';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';
import { ItemDetailsPage } from '../pages/ItemDetailsPage';
import { CartPage } from '../pages/CartPage';
import { CheckoutInfoPage } from '../pages/CheckoutInfoPage';
import { CheckoutOverviewPage } from '../pages/CheckoutOverviewPage';
import { CheckoutCompletePage } from '../pages/CheckoutCompletePage';
import { users } from '../../data/users';
import { apiUser } from '../../data/api';

/** WCAG 2.1 A/AA (the level most accessibility policies refer to) plus axe best practices. */
const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'];

interface UiFixtures {
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
  itemDetailsPage: ItemDetailsPage;
  cartPage: CartPage;
  checkoutInfoPage: CheckoutInfoPage;
  checkoutOverviewPage: CheckoutOverviewPage;
  checkoutCompletePage: CheckoutCompletePage;
  /** Inventory page with `standard_user` already signed in through the UI. */
  loggedInPage: InventoryPage;
  makeAxeBuilder: () => AxeBuilder;
}

interface ApiFixtures {
  /** Unauthenticated DummyJSON client. */
  api: DummyJsonClient;
  /** DummyJSON client carrying a bearer token for the demo user. */
  authedApi: DummyJsonClient;
}

interface WorkerFixtures {
  /** Logged in once per worker, so API tests do not hammer /auth/login. */
  accessToken: string;
}

export const test = base.extend<UiFixtures & ApiFixtures, WorkerFixtures>({
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  inventoryPage: async ({ page }, use) => use(new InventoryPage(page)),
  itemDetailsPage: async ({ page }, use) => use(new ItemDetailsPage(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
  checkoutInfoPage: async ({ page }, use) => use(new CheckoutInfoPage(page)),
  checkoutOverviewPage: async ({ page }, use) => use(new CheckoutOverviewPage(page)),
  checkoutCompletePage: async ({ page }, use) => use(new CheckoutCompletePage(page)),

  loggedInPage: async ({ page, loginPage, inventoryPage }, use) => {
    await loginPage.goto();
    await loginPage.login(users.standard.username, users.standard.password);
    await expect(page).toHaveURL(/\/inventory\.html$/);
    await use(inventoryPage);
  },

  makeAxeBuilder: async ({ page }, use) => {
    await use(() => new AxeBuilder({ page }).withTags(AXE_TAGS));
  },

  api: async ({ playwright }, use) => {
    const request = await playwright.request.newContext({ baseURL: env.apiBaseUrl });
    await use(new DummyJsonClient(request));
    await request.dispose();
  },

  authedApi: async ({ api, accessToken }, use) => {
    await use(api.withToken(accessToken));
  },

  accessToken: [
    async ({ playwright }, use) => {
      const request = await playwright.request.newContext({ baseURL: env.apiBaseUrl });
      const response = await new DummyJsonClient(request).login(apiUser);
      expect(response.status(), 'demo API login failed').toBe(200);
      const { accessToken } = LoginResponseSchema.parse(await response.json());
      await request.dispose();
      await use(accessToken);
    },
    { scope: 'worker' },
  ],
});

export { expect };
