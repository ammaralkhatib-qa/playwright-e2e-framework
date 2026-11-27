import { test, expect } from '../../src/fixtures';
import { expectSchema } from '../../src/api/expectSchema';
import {
  ErrorResponseSchema,
  ProductListSchema,
  ProductSchema,
  SelectedProductListSchema,
} from '../../src/api/schemas';
import { NON_EXISTENT_PRODUCT_ID } from '../../data/api';

test.describe('Products API - read', () => {
  test(
    'list returns the first page with the default page size',
    { tag: '@smoke' },
    async ({ api }) => {
      const body = await expectSchema(await api.listProducts(), 200, ProductListSchema);

      expect(body.skip).toBe(0);
      expect(body.limit).toBe(30);
      expect(body.products).toHaveLength(30);
      expect(body.total).toBeGreaterThan(body.products.length);
    },
  );

  test(
    'pagination returns consecutive, non-overlapping pages',
    { tag: '@regression' },
    async ({ api }) => {
      const pageSize = 10;
      const first = await expectSchema(
        await api.listProducts({ limit: pageSize, skip: 0 }),
        200,
        ProductListSchema,
      );
      const second = await expectSchema(
        await api.listProducts({ limit: pageSize, skip: pageSize }),
        200,
        ProductListSchema,
      );

      const firstIds = first.products.map((p) => p.id);
      const secondIds = second.products.map((p) => p.id);
      expect(firstIds).toHaveLength(pageSize);
      expect(secondIds).toHaveLength(pageSize);
      expect(secondIds.filter((id) => firstIds.includes(id))).toEqual([]);
      expect(second.skip).toBe(pageSize);
      expect(second.total).toBe(first.total);
    },
  );

  test(
    'skip beyond the last page returns an empty list',
    { tag: '@regression' },
    async ({ api }) => {
      const { total } = await expectSchema(
        await api.listProducts({ limit: 1 }),
        200,
        ProductListSchema,
      );

      const body = await expectSchema(
        await api.listProducts({ skip: total }),
        200,
        ProductListSchema,
      );
      expect(body.products).toEqual([]);
    },
  );

  test('select returns only the requested fields', { tag: '@regression' }, async ({ api }) => {
    const response = await api.listProducts({ limit: 5, select: ['title', 'price'] });

    const body = await expectSchema(response, 200, SelectedProductListSchema);
    expect(body.products).toHaveLength(5);
  });

  test(
    'sortBy=price&order=asc returns ascending prices',
    { tag: '@regression' },
    async ({ api }) => {
      const response = await api.listProducts({ limit: 50, sortBy: 'price', order: 'asc' });

      const prices = (await expectSchema(response, 200, ProductListSchema)).products.map(
        (p) => p.price,
      );
      expect(prices).toEqual([...prices].sort((a, b) => a - b));
    },
  );

  test('search returns only products matching the term', { tag: '@smoke' }, async ({ api }) => {
    const term = 'phone';

    const body = await expectSchema(await api.searchProducts(term), 200, ProductListSchema);

    expect(body.total).toBeGreaterThan(0);
    for (const product of body.products) {
      const searchable = `${product.title} ${product.description}`.toLowerCase();
      expect(searchable, `product ${product.id} does not match "${term}"`).toContain(term);
    }
  });

  test('search with no match returns an empty result', { tag: '@regression' }, async ({ api }) => {
    const body = await expectSchema(
      await api.searchProducts('zzzz-no-such-product'),
      200,
      ProductListSchema,
    );

    expect(body.total).toBe(0);
    expect(body.products).toEqual([]);
  });

  test('get by id returns a single valid product', { tag: '@regression' }, async ({ api }) => {
    const product = await expectSchema(await api.getProduct(1), 200, ProductSchema);

    expect(product.id).toBe(1);
  });

  test('get by unknown id returns 404 with a message', { tag: '@regression' }, async ({ api }) => {
    const response = await api.getProduct(NON_EXISTENT_PRODUCT_ID);

    const body = await expectSchema(response, 404, ErrorResponseSchema);
    expect(body.message).toBe(`Product with id '${NON_EXISTENT_PRODUCT_ID}' not found`);
  });
});
