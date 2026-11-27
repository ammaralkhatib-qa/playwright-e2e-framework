import { test, expect } from '../../src/fixtures';
import { users, invalidLoginCases } from '../../data/users';
import { CATALOGUE_SIZE } from '../../data/products';

test.describe('Login', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test(
    'standard user signs in and sees the product catalogue',
    { tag: '@smoke' },
    async ({ page, loginPage, inventoryPage }) => {
      await loginPage.login(users.standard.username, users.standard.password);

      await expect(page).toHaveURL(/\/inventory\.html$/);
      await expect(inventoryPage.title).toHaveText('Products');
      await expect(inventoryPage.items).toHaveCount(CATALOGUE_SIZE);
    },
  );

  for (const { title, username, password, expectedError } of invalidLoginCases) {
    test(`rejects sign-in: ${title}`, { tag: '@regression' }, async ({ page, loginPage }) => {
      await loginPage.login(username, password);

      await expect(loginPage.errorMessage).toHaveText(expectedError);
      await expect(page).not.toHaveURL(/inventory/);
      await expect(loginPage.usernameInput).toHaveClass(/error/);
    });
  }

  test('error message can be dismissed', { tag: '@regression' }, async ({ loginPage }) => {
    await loginPage.login('', '');
    await expect(loginPage.errorMessage).toBeVisible();

    await loginPage.dismissErrorButton.click();

    await expect(loginPage.errorMessage).toBeHidden();
  });

  test(
    'protected page redirects an anonymous visitor to login',
    { tag: '@regression' },
    async ({ page, loginPage }) => {
      await page.goto('/inventory.html');

      await expect(page).toHaveURL(/\/$/);
      await expect(loginPage.errorMessage).toHaveText(
        "Epic sadface: You can only access '/inventory.html' when you are logged in.",
      );
    },
  );
});
