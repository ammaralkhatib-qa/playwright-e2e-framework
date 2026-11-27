/** Public demo account documented by DummyJSON (https://dummyjson.com/docs/auth). */
export const apiUser = {
  username: 'emilys',
  password: 'emilyspass',
} as const;

export const newProduct = {
  title: 'QA Automation Mug',
  description: 'Created by the Playwright API suite.',
  price: 12.5,
  category: 'kitchen-accessories',
} as const;

export const NON_EXISTENT_PRODUCT_ID = 99_999;
