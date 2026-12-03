import { type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class ShopPage extends BasePage {
  readonly path = '/shop.html';

  readonly status: Locator;
  readonly productCards: Locator;
  readonly cartCount: Locator;

  constructor(page: Page) {
    super(page);
    this.status = page.getByRole('status');
    this.productCards = page.getByTestId('product-card');
    this.cartCount = page.getByTestId('cart-count');
  }

  product(name: string): Locator {
    return this.productCards.filter({ has: this.page.getByRole('heading', { name }) });
  }

  async addToCart(name: string) {
    await this.product(name).getByRole('button', { name: 'Add to cart' }).click();
  }
}
