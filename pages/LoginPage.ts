import { type Locator, type Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * Page Object Model (POM) for /login.html
 *
 * Rules of thumb that interviewers like to hear:
 *  1. Locators are defined ONCE, as readonly properties, in the constructor.
 *     Locators are lazy, so creating them does not touch the page.
 *  2. Methods describe USER INTENT (login), not low-level steps (click button).
 *  3. Keep most assertions in the TEST. Page objects may expose small helper
 *     assertions (like expectError) when they are reused in many tests.
 *  4. Page objects never create the browser/page themselves: the `page`
 *     fixture is passed in, so Playwright still manages isolation.
 */
export class LoginPage extends BasePage {
  readonly path = '/login.html';

  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly errorMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.usernameInput = page.getByLabel('Username');
    this.passwordInput = page.getByLabel('Password');
    this.loginButton = page.getByRole('button', { name: 'Log in' });
    this.errorMessage = page.getByTestId('login-error');
  }

  async login(username: string, password: string) {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }

  async expectError(text: string | RegExp) {
    await expect(this.errorMessage).toHaveText(text);
  }
}
