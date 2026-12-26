import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('goal-tracker-mode', 'demo');
    localStorage.setItem('goal-tracker-locale', 'en');
    localStorage.setItem(
      'goal-tracker-demo-state',
      JSON.stringify({
        goals: [
          {
            id: 'one',
            title: 'Trip',
            description: 'Summer beach',
            currency: 'USD',
            targetAmount: 100,
            createdAt: '2026-01-01T00:00:00.000Z',
          },
          {
            id: 'two',
            title: 'House',
            targetAmount: 100,
            createdAt: '2026-01-01T00:00:00.000Z',
          },
        ],
        transactions: [],
      })
    );
  });
});

test('keeps goal filters when opening a goal and returning', async ({
  page,
}) => {
  await page.goto('/app?currency=USD');
  await page.getByRole('searchbox', { name: 'Search goals' }).fill('beach');
  await expect(page.getByRole('link', { name: /Trip/ })).toBeVisible();
  await expect(page.getByRole('link', { name: /House/ })).toHaveCount(0);
  await page.getByRole('link', { name: /Trip/ }).click();
  await page.getByRole('link', { name: 'Goals', exact: true }).click();
  await expect(
    page.getByRole('searchbox', { name: 'Search goals' })
  ).toHaveValue('beach');
  await expect(page.getByRole('button', { name: 'Remove USD' })).toBeVisible();
  await page.getByRole('button', { name: 'Filters' }).click();
  await expect(page.getByRole('combobox', { name: 'Currency' })).toHaveValue(
    'USD'
  );
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth)
  ).toBeLessThanOrEqual(page.viewportSize()!.width);
});

test('keyboard disclosure keeps focus and skips collapsed fields', async ({
  page,
}) => {
  await page.goto('/app');
  const toggle = page.getByRole('button', { name: 'Filters' });
  const search = page.getByRole('searchbox');
  await search.focus();
  await page.keyboard.press('Tab');
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await page.keyboard.press('Enter');
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('combobox', { name: 'Status' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('combobox', { name: 'Currency' })).toBeFocused();
  await page.keyboard.press('End');
  await expect(page.getByRole('status')).toHaveText('Goals found — 1');
  await page.keyboard.press('Escape');
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Remove USD' })).toBeFocused();
  await page.keyboard.press('Space');
  await expect(toggle).toBeFocused();
  await expect(page.getByRole('link', { name: /House/ })).toBeVisible();
  await expect(page).toHaveURL(/\/app$/);
});

test('removing a choice preserves the other selections and the search', async ({
  page,
}, testInfo) => {
  await page.goto('/app?search=e');
  const toggle = page.getByRole('button', { name: 'Filters' });
  const touch = testInfo.project.use.hasTouch;
  const activate = (button: typeof toggle) =>
    touch ? button.tap() : button.click();
  await page.evaluate(() => document.fonts.ready);
  const anchor = await toggle.boundingBox();
  await activate(toggle);
  await page.getByRole('combobox', { name: 'Currency' }).selectOption('USD');
  await page.getByRole('combobox', { name: 'Sort by' }).selectOption('name');
  await expect(page.getByRole('link', { name: /House/ })).toHaveCount(0);
  expect(await toggle.boundingBox()).toEqual(anchor);
  await activate(toggle);
  await activate(page.getByRole('button', { name: 'Remove USD' }));
  await expect(page.getByRole('link', { name: /House/ })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Remove Name' })).toBeVisible();
  await expect(page).toHaveURL(/\/app\?search=e&sort=name$/);
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
});

test('reverses an opening transition and respects reduced motion', async ({
  page,
}) => {
  await page.goto('/app');
  const bar = page.getByRole('group', { name: 'Filters' });
  const toggle = bar.getByRole('button', { name: 'Filters' });
  const panel = bar.locator(
    `[id="${await toggle.getAttribute('aria-controls')}"]`
  );
  await expect(panel).toHaveCSS('height', '0px');
  await toggle.focus();
  await page.keyboard.press('Space');
  await expect(panel).not.toHaveCSS('height', '0px');
  await page.keyboard.press('Space');
  await expect(panel).toHaveCSS('height', '0px');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.keyboard.press('Space');
  await expect(panel).toHaveCSS('transition-duration', '0s');
  await expect(bar.getByRole('combobox')).toHaveCount(4);
  await bar.getByRole('combobox', { name: 'Currency' }).selectOption('RUB');
  await expect(bar.getByRole('button', { name: 'Remove RUB' })).toBeVisible();
  expect(
    await bar.evaluate((el) => el.getAnimations({ subtree: true }).length)
  ).toBe(0);
  await toggle.click();
  await expect(panel).toHaveCSS('height', '0px');
});

test('keeps the filtered empty result after deleting the only match', async ({
  page,
}) => {
  const url = '/app?search=beach&currency=USD&sort=name';
  await page.goto(url);
  await page.getByRole('link', { name: /Trip/ }).click();
  const remove = page.getByRole('button', { name: 'Delete', exact: true });
  await remove.click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('button', { name: 'Cancel' }).click();
  await expect(page.getByRole('heading', { name: 'Trip' })).toBeVisible();
  await remove.click();
  await dialog.getByRole('button', { name: 'Delete' }).click();
  await expect(page).toHaveURL(url);
  await expect(page.getByRole('searchbox')).toHaveValue('beach');
  await page.getByRole('button', { name: /Reset/i }).click();
  await expect(page.getByRole('link', { name: /House/ })).toBeVisible();
});
