import { type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class TodoPage extends BasePage {
  readonly path = '/todos.html';

  readonly newTodoInput: Locator;
  readonly items: Locator;
  readonly counter: Locator;
  readonly clearCompletedButton: Locator;

  constructor(page: Page) {
    super(page);
    this.newTodoInput = page.getByPlaceholder('What needs to be done?');
    this.items = page.getByTestId('todo-item');
    this.counter = page.getByTestId('todo-count');
    this.clearCompletedButton = page.getByRole('button', { name: 'Clear completed' });
  }

  /** Returns `this` so calls can be chained if you like a fluent style. */
  async addTodos(...titles: string[]) {
    for (const title of titles) {
      await this.newTodoInput.fill(title);
      await this.newTodoInput.press('Enter');
    }
    return this;
  }

  /** A locator for one todo row, found by its text. Still lazy! */
  item(title: string): Locator {
    return this.items.filter({ hasText: title });
  }

  async toggle(title: string) {
    await this.item(title).getByRole('checkbox').check();
  }

  async remove(title: string) {
    await this.item(title).getByRole('button', { name: /delete/i }).click();
  }

  async filterBy(name: 'All' | 'Active' | 'Completed') {
    await this.page.getByRole('link', { name, exact: true }).click();
  }
}
