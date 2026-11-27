/** A small, stable subset of the Sauce Demo catalogue used by cart and checkout tests. */
export const products = {
  backpack: 'Sauce Labs Backpack',
  bikeLight: 'Sauce Labs Bike Light',
  boltTShirt: 'Sauce Labs Bolt T-Shirt',
  fleeceJacket: 'Sauce Labs Fleece Jacket',
} as const;

export type ProductName = (typeof products)[keyof typeof products];

export const CATALOGUE_SIZE = 6;
