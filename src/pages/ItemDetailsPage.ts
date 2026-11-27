import { type Locator, type Page } from '@playwright/test';
import { Header } from './components/Header';
import { parseMoney } from '../utils/money';
import { type ProductCard } from './InventoryPage';

export class ItemDetailsPage {
  readonly header: Header;
  readonly name: Locator;
  readonly description: Locator;
  readonly price: Locator;
  readonly addToCartButton: Locator;
  readonly removeButton: Locator;
  readonly backButton: Locator;

  constructor(page: Page) {
    this.header = new Header(page);
    this.name = page.getByTestId('inventory-item-name');
    this.description = page.getByTestId('inventory-item-desc');
    this.price = page.getByTestId('inventory-item-price');
    this.addToCartButton = page.getByTestId('add-to-cart');
    this.removeButton = page.getByTestId('remove');
    this.backButton = page.getByTestId('back-to-products');
  }

  async getCard(): Promise<ProductCard> {
    return {
      name: await this.name.innerText(),
      description: await this.description.innerText(),
      price: parseMoney(await this.price.innerText()),
    };
  }
}
