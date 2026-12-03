import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import usersJson from '../data/users.json';

type LoginCase = { username: string; password: string; expected?: string; error?: string };
const users: LoginCase[] = usersJson;

/**
 * ============================================================================
 *  11 - DATA-DRIVEN (PARAMETERIZED) TESTS
 * ============================================================================
 * Playwright has no special "@DataProvider" API: you simply generate tests
 * with a normal loop. Each iteration creates a separate test that runs, retries
 * and reports independently. RULE: every generated title must be UNIQUE.
 *
 * Data sources shown here:
 *   1. inline array
 *   2. JSON file  (data/users.json)
 *   3. CSV file   (data/products.csv)
 *   4. environment variables
 *   5. parameterized PROJECTS (same tests, different option values) - see
 *      fixtures/index.ts `username` option and playwright.config.ts
 * ============================================================================
 */

// 1) Inline data -------------------------------------------------------------
const todoTitles = ['Buy milk', 'Learn Playwright', 'Ünïcödé ✓', '   trimmed   '];

for (const title of todoTitles) {
  test(`adds todo "${title}"`, async ({ page }) => {
    await page.goto('/todos.html');
    await page.getByPlaceholder('What needs to be done?').fill(title);
    await page.keyboard.press('Enter');
    await expect(page.getByTestId('todo-item')).toContainText(title.trim());
  });
}

// 2) JSON file ---------------------------------------------------------------
test.describe('login matrix from users.json', () => {
  for (const [i, user] of users.entries()) {
    test(`#${i + 1} login "${user.username || '<empty>'}" / "${user.password || '<empty>'}"`, async ({ page }) => {
      await page.goto('/login.html');
      await page.getByLabel('Username').fill(user.username);
      await page.getByLabel('Password').fill(user.password);
      await page.getByRole('button', { name: 'Log in' }).click();

      if (user.expected) {
        await expect(page.getByRole('heading', { level: 1 })).toHaveText(user.expected);
      } else {
        await expect(page.getByTestId('login-error')).toHaveText(user.error!);
      }
    });
  }
});

// 3) CSV file (tiny parser; use a library like `csv-parse` in real projects) --
const csv = fs.readFileSync(path.join(__dirname, '../data/products.csv'), 'utf-8').trim().split('\n');
const [header, ...rows] = csv;
const columns = header.split(',');
const products = rows.map((row) => Object.fromEntries(row.split(',').map((v, i) => [columns[i], v])));

test.describe('product catalogue from products.csv', () => {
  for (const p of products) {
    test(`${p.name} shows ${p.price} and "${p.buttonText}"`, async ({ page }) => {
      await page.goto('/shop.html');
      const card = page.getByTestId('product-card').filter({ hasText: p.name });
      await expect(card.locator('.price')).toHaveText(p.price);
      await expect(card.getByRole('button')).toHaveText(p.buttonText);
    });
  }
});

// 4) Environment variables -----------------------------------------------------
// e.g. BASE_URL=https://staging.example.com npx playwright test
// The config reads process.env.BASE_URL. You can also load a .env file with
// the `dotenv` package at the top of playwright.config.ts.
test('environment-specific value', async ({ baseURL }) => {
  expect(baseURL).toBe(process.env.BASE_URL || `http://localhost:${process.env.PORT || 3000}`);
});
