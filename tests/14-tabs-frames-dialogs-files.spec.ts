import { test, expect } from '@playwright/test';
import path from 'path';
import fs from 'fs';

/**
 * ============================================================================
 *  14 - MULTIPLE TABS, IFRAMES, DIALOGS, DOWNLOADS, UPLOADS
 * ============================================================================
 * The pattern for anything triggered by an action (new tab, download,
 * file chooser, dialog...) is the same:
 *
 *    const eventPromise = page.waitForEvent('xyz');   // 1. start waiting
 *    await locator.click();                             // 2. trigger it
 *    const thing = await eventPromise;                  // 3. get the result
 *
 * Starting to wait BEFORE the click avoids missing a fast event (race condition).
 * ============================================================================
 */

test.beforeEach(async ({ page }) => {
  await page.goto('/widgets.html');
});

test.describe('Tabs / popups', () => {
  test('handle a link that opens a new tab', async ({ page, context }) => {
    const newTabPromise = context.waitForEvent('page'); // or page.waitForEvent('popup')
    await page.getByRole('link', { name: 'Open help center' }).click();
    const newTab = await newTabPromise;

    await newTab.waitForLoadState();
    await expect(newTab).toHaveTitle('Help Center | Demo Store');
    await expect(newTab.getByRole('heading')).toHaveText('Help Center');

    expect(context.pages()).toHaveLength(2);
    await newTab.close();
    await page.bringToFront(); // continue on the original tab
    await expect(page).toHaveTitle(/Widgets/);
  });
});

test.describe('iframes', () => {
  test('interact with elements inside an iframe via frameLocator', async ({ page }) => {
    // frameLocator() = a locator scope INSIDE the iframe document.
    const frame = page.frameLocator('iframe[title="Newsletter"]');
    await frame.getByLabel('Email').fill('me@example.com');
    await frame.getByRole('button', { name: 'Subscribe' }).click();
    await expect(frame.getByRole('status')).toHaveText('Subscribed me@example.com');
  });

  test('alternative: locator.contentFrame() and page.frame()', async ({ page }) => {
    const frame = page.getByTitle('Newsletter').contentFrame();
    await expect(frame.getByRole('button', { name: 'Subscribe' })).toBeVisible();

    // page.frame() returns a Frame object by name or URL
    const byUrl = page.frame({ url: /frame\.html/ });
    expect(byUrl).not.toBeNull();
  });
});

test.describe('Dialogs (alert / confirm / prompt)', () => {
  // By default Playwright AUTO-DISMISSES dialogs. To accept them or read
  // their message, register a handler BEFORE the action that opens them.

  test('alert: read the message and accept', async ({ page }) => {
    page.once('dialog', async (dialog) => {
      expect(dialog.type()).toBe('alert');
      expect(dialog.message()).toBe('Hello from alert');
      await dialog.accept();
    });
    await page.getByRole('button', { name: 'Show alert' }).click();
    await expect(page.getByRole('status').first()).toHaveText('Alert closed');
  });

  test('confirm: accept', async ({ page }) => {
    page.once('dialog', (dialog) => dialog.accept());
    await page.getByRole('button', { name: 'Delete account' }).click();
    await expect(page.locator('#dialog-result')).toHaveText('Account deleted');
  });

  test('confirm: dismiss (also the default with no handler)', async ({ page }) => {
    await page.getByRole('button', { name: 'Delete account' }).click();
    await expect(page.locator('#dialog-result')).toHaveText('Cancelled');
  });

  test('prompt: type an answer', async ({ page }) => {
    page.once('dialog', async (dialog) => {
      expect(dialog.defaultValue()).toBe('guest');
      await dialog.accept('Shalika');
    });
    await page.getByRole('button', { name: 'Rename' }).click();
    await expect(page.locator('#dialog-result')).toHaveText('Renamed to Shalika');
  });
});

test.describe('Files', () => {
  test('download a file and check its content', async ({ page }, testInfo) => {
    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('link', { name: 'Download report' }).click();
    const download = await downloadPromise;

    expect(download.suggestedFilename()).toBe('report.csv');
    const savePath = testInfo.outputPath(download.suggestedFilename());
    await download.saveAs(savePath);
    expect(fs.readFileSync(savePath, 'utf-8')).toContain('Backpack');
  });

  test('upload with setInputFiles', async ({ page }) => {
    await page.getByLabel('Upload avatar').setInputFiles(path.join(__dirname, '../data/avatar.txt'));
    await expect(page.locator('#upload-result')).toHaveText('Uploaded: avatar.txt');
  });

  test('upload in-memory files (no file on disk)', async ({ page }) => {
    await page.getByLabel('Upload avatar').setInputFiles([
      { name: 'a.txt', mimeType: 'text/plain', buffer: Buffer.from('A') },
      { name: 'b.txt', mimeType: 'text/plain', buffer: Buffer.from('B') },
    ]);
    await expect(page.locator('#upload-result')).toHaveText('Uploaded: a.txt, b.txt');
  });

  test('upload via the file chooser event (for custom upload buttons)', async ({ page }) => {
    const chooserPromise = page.waitForEvent('filechooser');
    await page.getByLabel('Upload avatar').click();
    const chooser = await chooserPromise;
    expect(chooser.isMultiple()).toBe(true);
    await chooser.setFiles(path.join(__dirname, '../data/avatar.txt'));
    await expect(page.locator('#upload-result')).toHaveText('Uploaded: avatar.txt');
  });
});

test('run JavaScript in the page with evaluate()', async ({ page }) => {
  // Useful to read state that is not visible, or to set things up quickly.
  const title = await page.evaluate(() => document.title);
  expect(title).toBe('Widgets | Demo Store');

  // Pass arguments from Node into the browser:
  const sum = await page.evaluate(([a, b]) => a + b, [2, 3]);
  expect(sum).toBe(5);
});
