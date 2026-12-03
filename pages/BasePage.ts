import { type Page } from '@playwright/test';

/**
 * Base class for every page object.
 * Shared behaviour (navigation, common header elements) lives here so each
 * page object only describes what is unique to its page.
 */
export abstract class BasePage {
  /** Relative URL of the page; combined with `baseURL` from the config. */
  abstract readonly path: string;

  constructor(protected readonly page: Page) {}

  async goto() {
    await this.page.goto(this.path);
  }

  async title() {
    return this.page.title();
  }
}
