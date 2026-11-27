import { test, expect } from '../../src/fixtures';
import { products } from '../../data/products';
import { users } from '../../data/users';

test.describe('Session', () => {
  test(
    'logout returns to login and blocks protected pages',
    { tag: '@smoke' },
    async ({ page, loggedInPage, loginPage }) => {
      await loggedInPage.header.logout();

      await expect(page).toHaveURL(/\/$/);
      await expect(loginPage.loginButton).toBeVisible();

      await page.goto('/cart.html');
      await expect(loginPage.errorMessage).toHaveText(
        "Epic sadface: You can only access '/cart.html' when you are logged in.",
      );
    },
  );

  test(
    'reset app state empties the cart',
    { tag: '@regression' },
    async ({ loggedInPage, cartPage }) => {
      await loggedInPage.addToCart(products.backpack, products.bikeLight);
      await expect(loggedInPage.header.cartBadge).toHaveText('2');

      await loggedInPage.header.resetAppState();

      await expect(loggedInPage.header.cartBadge).toBeHidden();
      await cartPage.goto();
      await expect(cartPage.items).toHaveCount(0);
    },
  );

  test(
    'reset app state also resets the add-to-cart buttons',
    {
      tag: '@regression',
      annotation: { type: 'known defect', description: 'docs/BUG_REPORTS.md#bug-01' },
    },
    async ({ loggedInPage }) => {
      // Known defect: the buttons keep saying "Remove" until the page is reloaded.
      // test.fail() keeps CI green while the bug exists and flags the test as soon as it is fixed.
      test.fail();
      await loggedInPage.addToCart(products.backpack);

      await loggedInPage.header.resetAppState();

      await expect(loggedInPage.header.cartBadge).toBeHidden();
      await expect(loggedInPage.addToCartButton(products.backpack)).toBeVisible({ timeout: 3_000 });
    },
  );

  test(
    'cart contents survive logout and login (stored per browser)',
    { tag: '@regression' },
    async ({ loggedInPage, loginPage }) => {
      await loggedInPage.addToCart(products.backpack);
      await loggedInPage.header.logout();

      await loginPage.login(users.standard.username, users.standard.password);

      await expect(loggedInPage.header.cartBadge).toHaveText('1');
    },
  );
});
