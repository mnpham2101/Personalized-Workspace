import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

const TARGETS = [
  { id: 'calendar', name: 'Open the calendar', dialog: 'Calendar' },
  { id: 'notebook', name: 'Open the notebook', dialog: 'Notebook' },
  { id: 'tablet', name: 'Open the tablet', dialog: 'Tablet' },
  { id: 'monitor', name: 'Open the monitor', dialog: 'Monitor' },
] as const;

const shot = (page: Page, name: string) => page.screenshot({ path: `test-results/screens/${name}.png` });

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('img', { name: /warm wooden desk/i })).toBeVisible();
  await page.waitForFunction(() => document.fonts.status === 'loaded');
});

test('desk scene fills the viewport without scrollbars', async ({ page }) => {
  const overflow = await page.evaluate(() => ({
    x: document.documentElement.scrollWidth > window.innerWidth,
    y: document.documentElement.scrollHeight > window.innerHeight,
  }));
  expect(overflow).toEqual({ x: false, y: false });
  await shot(page, '00-desk');
});

test('hotspots line up with the desk objects', async ({ page }) => {
  await page.addStyleTag({ content: 'main button[aria-label^="Open"]{outline:3px dashed #0f0 !important}' });
  await shot(page, '01-hotspots');
});

test('cursor is a little hand: open hand on the desk, pointing hand on hotspots', async ({ page }) => {
  const htmlCursor = await page.evaluate(() => getComputedStyle(document.documentElement).cursor);
  expect(htmlCursor).toMatch(/^url\("data:image\/svg\+xml.*\) 14 14, grab$/);
  const hotspotCursor = await page
    .getByRole('button', { name: 'Open the monitor' })
    .evaluate((el) => getComputedStyle(el).cursor);
  expect(hotspotCursor).toMatch(/^url\("data:image\/svg\+xml.*\) 13 2, pointer$/);
});

for (const target of TARGETS) {
  test(`${target.id}: zooms in, shows the tool, and returns to the desk`, async ({ page }) => {
    const main = page.locator('main');
    await page.getByRole('button', { name: target.name }).click();
    await page.waitForTimeout(450);
    await shot(page, `${target.id}-1-during`);
    await page.waitForTimeout(700);
    await shot(page, `${target.id}-2-during`);

    const dialog = page.getByRole('dialog', { name: target.dialog });
    await expect(dialog).toBeVisible({ timeout: 5000 });
    await expect(main).toHaveAttribute('data-zoom-phase', 'open');
    await page.waitForTimeout(400);
    await shot(page, `${target.id}-3-open`);

    await page.getByRole('button', { name: 'Back to desk' }).click();
    await page.waitForTimeout(600);
    await shot(page, `${target.id}-4-closing`);
    await expect(dialog).toBeHidden();
    await expect(main).toHaveAttribute('data-zoom-phase', 'idle', { timeout: 5000 });
    await expect(page.getByRole('button', { name: target.name })).toBeFocused();
  });
}

test('Escape closes an open tool', async ({ page }) => {
  await page.getByRole('button', { name: 'Open the tablet' }).click();
  await expect(page.getByRole('dialog', { name: 'Tablet' })).toBeVisible({ timeout: 5000 });
  await page.keyboard.press('Escape');
  await expect(page.locator('main')).toHaveAttribute('data-zoom-phase', 'idle', { timeout: 5000 });
});

test('keyboard: Tab to a hotspot and Enter opens it', async ({ page }) => {
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog')).toBeVisible({ timeout: 5000 });
});
