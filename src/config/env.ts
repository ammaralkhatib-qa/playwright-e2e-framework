/**
 * Single source of truth for environment-specific settings.
 * Override any value with an environment variable, e.g. `BASE_URL=https://staging.example.com npm test`.
 */
export const env = {
  uiBaseUrl: process.env.BASE_URL ?? 'https://www.saucedemo.com',
  apiBaseUrl: process.env.API_BASE_URL ?? 'https://dummyjson.com',
} as const;
