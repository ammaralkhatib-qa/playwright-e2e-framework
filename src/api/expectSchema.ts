import { expect, type APIResponse } from '@playwright/test';
import { z } from 'zod';

/**
 * Asserts the HTTP status, validates the JSON body against a zod schema and returns the typed body.
 * On mismatch the assertion message lists every failing field, which makes CI failures readable.
 */
export async function expectSchema<T extends z.ZodType>(
  response: APIResponse,
  status: number,
  schema: T,
): Promise<z.infer<T>> {
  expect(response.status(), `unexpected status for ${response.url()}`).toBe(status);
  const result = schema.safeParse(await response.json());
  expect(result.success, result.error ? z.prettifyError(result.error) : undefined).toBe(true);
  return result.data as z.infer<T>;
}
