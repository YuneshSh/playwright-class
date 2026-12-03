import { type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class DashboardPage extends BasePage {
  readonly path = '/dashboard.html';

  readonly heading: Locator;
  readonly roleBadge: Locator;
  readonly adminPanel: Locator;
  readonly logoutButton: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { level: 1 });
    this.roleBadge = page.getByTestId('user-badge');
    this.adminPanel = page.getByRole('heading', { name: 'Admin panel' });
    this.logoutButton = page.getByRole('button', { name: 'Log out' });
  }

  async logout() {
    await this.logoutButton.click();
  }
}
