import { type Locator, type Page } from '@playwright/test';
import { Header } from './components/Header';
import { parseMoney } from '../utils/money';

export const sortOptions = {
  nameAsc: { value: 'az', label: 'Name (A to Z)' },
  nameDesc: { value: 'za', label: 'Name (Z to A)' },
  priceAsc: { value: 'lohi', label: 'Price (low to high)' },
  priceDesc: { value: 'hilo', label: 'Price (high to low)' },
} as const;

export type SortOption = (typeof sortOptions)[keyof typeof sortOptions];

export interface ProductCard {
  name: string;
  description: string;
  price: number;
}

export class InventoryPage {
  readonly header: Header;
  readonly title: Locator;
  readonly items: Locator;
  readonly itemNames: Locator;
  readonly itemPrices: Locator;
  readonly sortSelect: Locator;

  constructor(private readonly page: Page) {
    this.header = new Header(page);
    this.title = page.getByTestId('title');
    this.items = page.getByTestId('inventory-item');
    this.itemNames = page.getByTestId('inventory-item-name');
    this.itemPrices = page.getByTestId('inventory-item-price');
    this.sortSelect = page.getByTestId('product-sort-container');
  }

  async goto(): Promise<void> {
    await this.page.goto('/inventory.html');
  }

  item(name: string): Locator {
    return this.items.filter({
      has: this.page.getByTestId('inventory-item-name').getByText(name, { exact: true }),
    });
  }

  addToCartButton(name: string): Locator {
    return this.item(name).getByRole('button', { name: 'Add to cart' });
  }

  removeButton(name: string): Locator {
    return this.item(name).getByRole('button', { name: 'Remove' });
  }

  async addToCart(...names: string[]): Promise<void> {
    for (const name of names) {
      await this.addToCartButton(name).click();
    }
  }

  async removeFromCart(name: string): Promise<void> {
    await this.removeButton(name).click();
  }

  async sortBy(option: SortOption): Promise<void> {
    await this.sortSelect.selectOption(option.value);
  }

  async openDetails(name: string): Promise<void> {
    await this.item(name).getByTestId('inventory-item-name').click();
  }

  async getNames(): Promise<string[]> {
    return this.itemNames.allTextContents();
  }

  async getPrices(): Promise<number[]> {
    return (await this.itemPrices.allTextContents()).map(parseMoney);
  }

  async getCard(name: string): Promise<ProductCard> {
    const card = this.item(name);
    return {
      name: await card.getByTestId('inventory-item-name').innerText(),
      description: await card.getByTestId('inventory-item-desc').innerText(),
      price: parseMoney(await card.getByTestId('inventory-item-price').innerText()),
    };
  }
}
