import { test, expect } from '../../src/fixtures';
import { products } from '../../data/products';

test.describe('Cart', () => {
  test(
    'adding a product shows the badge and toggles the button',
    { tag: '@smoke' },
    async ({ loggedInPage }) => {
      await expect(loggedInPage.header.cartBadge).toBeHidden();

      await loggedInPage.addToCart(products.backpack);

      await expect(loggedInPage.header.cartBadge).toHaveText('1');
      await expect(loggedInPage.removeButton(products.backpack)).toBeVisible();
    },
  );

  test(
    'cart lists exactly the products that were added',
    { tag: '@regression' },
    async ({ loggedInPage, cartPage }) => {
      const chosen = [products.backpack, products.boltTShirt, products.fleeceJacket];
      const expectedPrices = await Promise.all(
        chosen.map(async (name) => (await loggedInPage.getCard(name)).price),
      );

      await loggedInPage.addToCart(...chosen);
      await expect(loggedInPage.header.cartBadge).toHaveText(String(chosen.length));
      await loggedInPage.header.openCart();

      await expect(cartPage.itemNames).toHaveText(chosen);
      expect(await cartPage.getPrices()).toEqual(expectedPrices);
    },
  );

  test(
    'removing from the inventory page updates the badge',
    { tag: '@regression' },
    async ({ loggedInPage }) => {
      await loggedInPage.addToCart(products.backpack, products.bikeLight);
      await expect(loggedInPage.header.cartBadge).toHaveText('2');

      await loggedInPage.removeFromCart(products.backpack);
      await expect(loggedInPage.header.cartBadge).toHaveText('1');
      await expect(loggedInPage.addToCartButton(products.backpack)).toBeVisible();

      await loggedInPage.removeFromCart(products.bikeLight);
      await expect(loggedInPage.header.cartBadge).toBeHidden();
    },
  );

  test(
    'removing from the cart page updates list and badge',
    { tag: '@regression' },
    async ({ loggedInPage, cartPage }) => {
      await loggedInPage.addToCart(products.backpack, products.bikeLight);
      await loggedInPage.header.openCart();

      await cartPage.remove(products.backpack);

      await expect(cartPage.itemNames).toHaveText([products.bikeLight]);
      await expect(cartPage.header.cartBadge).toHaveText('1');
    },
  );

  test(
    'cart persists across page reload and navigation',
    { tag: '@regression' },
    async ({ page, loggedInPage, cartPage }) => {
      await loggedInPage.addToCart(products.backpack, products.fleeceJacket);

      await page.reload();
      await expect(loggedInPage.header.cartBadge).toHaveText('2');

      await loggedInPage.header.openCart();
      await cartPage.continueShoppingButton.click();
      await expect(loggedInPage.removeButton(products.backpack)).toBeVisible();
      await expect(loggedInPage.removeButton(products.fleeceJacket)).toBeVisible();

      await cartPage.goto();
      await expect(cartPage.itemNames).toHaveText([products.backpack, products.fleeceJacket]);
    },
  );
});
