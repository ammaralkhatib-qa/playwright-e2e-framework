import { test, expect } from '../../src/fixtures';
import { expectSchema } from '../../src/api/expectSchema';
import {
  DeletedProductSchema,
  ErrorResponseSchema,
  ProductListSchema,
  ProductSchema,
  UpdatedProductSchema,
} from '../../src/api/schemas';
import { newProduct, NON_EXISTENT_PRODUCT_ID } from '../../data/api';
import { z } from 'zod';

/**
 * DummyJSON simulates writes: responses look real, but nothing is persisted.
 * These tests assert the contract of each response and document the simulation explicitly.
 */
test.describe('Products API - write (simulated)', () => {
  const productId = 1;

  test(
    'add returns 201 echoing the product with a fresh id',
    { tag: '@smoke' },
    async ({ api }) => {
      const { total } = await expectSchema(
        await api.listProducts({ limit: 1 }),
        200,
        ProductListSchema,
      );

      const response = await api.addProduct(newProduct);

      const created = await expectSchema(
        response,
        201,
        z.object({
          id: z.number().int().positive(),
          title: z.literal(newProduct.title),
          description: z.literal(newProduct.description),
          price: z.literal(newProduct.price),
          category: z.literal(newProduct.category),
        }),
      );
      expect(created.id, 'new id must not collide with an existing product').toBeGreaterThan(total);
    },
  );

  test('update changes only the sent fields', { tag: '@regression' }, async ({ api }) => {
    const original = await expectSchema(await api.getProduct(productId), 200, ProductSchema);
    const newTitle = `${original.title} (updated)`;

    const response = await api.updateProduct(productId, { title: newTitle });

    const { title, ...untouched } = await expectSchema(response, 200, UpdatedProductSchema);
    expect(title).toBe(newTitle);
    expect(original, 'fields that were not sent must keep their values').toMatchObject(untouched);
  });

  test('delete marks the product as deleted', { tag: '@regression' }, async ({ api }) => {
    const response = await api.deleteProduct(productId);

    const deleted = await expectSchema(response, 200, DeletedProductSchema);
    expect(deleted.id).toBe(productId);
  });

  test('writes are not persisted (simulated API)', { tag: '@regression' }, async ({ api }) => {
    const before = await expectSchema(await api.getProduct(productId), 200, ProductSchema);

    await api.updateProduct(productId, { title: 'Temporary title' });
    await api.deleteProduct(productId);

    const after = await expectSchema(await api.getProduct(productId), 200, ProductSchema);
    expect(after).toEqual(before);
  });

  test('update of an unknown id returns 404', { tag: '@regression' }, async ({ api }) => {
    const response = await api.updateProduct(NON_EXISTENT_PRODUCT_ID, { title: 'x' });

    await expectSchema(response, 404, ErrorResponseSchema);
  });

  test('delete of an unknown id returns 404', { tag: '@regression' }, async ({ api }) => {
    const response = await api.deleteProduct(NON_EXISTENT_PRODUCT_ID);

    await expectSchema(response, 404, ErrorResponseSchema);
  });
});
