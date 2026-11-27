import { test, expect } from '../../src/fixtures';
import { sortOptions } from '../../src/pages/InventoryPage';
import { products, CATALOGUE_SIZE } from '../../data/products';

const byName = (a: string, b: string) => a.localeCompare(b);
const byNumber = (a: number, b: number) => a - b;

test.describe('Inventory', () => {
  test(
    'lists every product with a name, price and add-to-cart button',
    { tag: '@smoke' },
    async ({ loggedInPage }) => {
      await expect(loggedInPage.items).toHaveCount(CATALOGUE_SIZE);
      for (const item of await loggedInPage.items.all()) {
        await expect(item.getByTestId('inventory-item-name')).not.toBeEmpty();
        await expect(item.getByTestId('inventory-item-price')).toHaveText(/^\$\d+\.\d{2}$/);
        await expect(item.getByRole('button', { name: 'Add to cart' })).toBeVisible();
      }
    },
  );

  test('defaults to sorting by name A to Z', { tag: '@regression' }, async ({ loggedInPage }) => {
    await expect(loggedInPage.sortSelect).toHaveValue(sortOptions.nameAsc.value);
    const names = await loggedInPage.getNames();
    expect(names).toEqual([...names].sort(byName));
  });

  test.describe('sorting', () => {
    test('by name Z to A', { tag: '@regression' }, async ({ loggedInPage }) => {
      await loggedInPage.sortBy(sortOptions.nameDesc);
      const names = await loggedInPage.getNames();
      expect(names).toEqual([...names].sort(byName).reverse());
    });

    test('by name A to Z after another sort', { tag: '@regression' }, async ({ loggedInPage }) => {
      await loggedInPage.sortBy(sortOptions.priceDesc);
      await loggedInPage.sortBy(sortOptions.nameAsc);
      const names = await loggedInPage.getNames();
      expect(names).toEqual([...names].sort(byName));
    });

    test('by price low to high', { tag: '@regression' }, async ({ loggedInPage }) => {
      await loggedInPage.sortBy(sortOptions.priceAsc);
      const prices = await loggedInPage.getPrices();
      expect(prices).toEqual([...prices].sort(byNumber));
    });

    test('by price high to low', { tag: '@regression' }, async ({ loggedInPage }) => {
      await loggedInPage.sortBy(sortOptions.priceDesc);
      const prices = await loggedInPage.getPrices();
      expect(prices).toEqual([...prices].sort(byNumber).reverse());
    });
  });

  test(
    'item details page matches the catalogue card',
    { tag: '@regression' },
    async ({ page, loggedInPage, itemDetailsPage }) => {
      const card = await loggedInPage.getCard(products.fleeceJacket);

      await loggedInPage.openDetails(products.fleeceJacket);

      await expect(page).toHaveURL(/\/inventory-item\.html\?id=\d+$/);
      expect(await itemDetailsPage.getCard()).toEqual(card);

      await itemDetailsPage.backButton.click();
      await expect(loggedInPage.items).toHaveCount(CATALOGUE_SIZE);
    },
  );

  test(
    'adding to cart from the details page updates the badge',
    { tag: '@regression' },
    async ({ loggedInPage, itemDetailsPage }) => {
      await loggedInPage.openDetails(products.bikeLight);

      await itemDetailsPage.addToCartButton.click();

      await expect(itemDetailsPage.header.cartBadge).toHaveText('1');
      await expect(itemDetailsPage.removeButton).toBeVisible();
    },
  );
});
