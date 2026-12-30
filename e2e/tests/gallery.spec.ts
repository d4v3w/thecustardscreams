import { expect, test } from '@playwright/test';

test.describe('Gallery', () => {
  test.beforeEach(async ({ page }) => {
    // No image is downloaded or kept in the repository: any 1x1 SVG will do
    await page.route('**/*.ufs.sh/**', (route) =>
      route.fulfill({
        contentType: 'image/svg+xml',
        body: '<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/>',
      }),
    );
  });

  test('is reached from the navigation and lists media newest first', async ({ page }) => {
    await page.goto('/about');
    await page.getByRole('link', { name: 'Gallery page' }).click();

    await expect(page).toHaveURL('/gallery');
    await expect(page.getByRole('link', { name: 'Gallery page' })).toHaveAttribute('aria-current', 'page');
    const captions = page.getByRole('region', { name: 'Media gallery' }).locator('figcaption');
    await expect(captions).toHaveText([/21 November 2025$/, /31 May 2025$/, 'Band logo']);
  });

  test('opens and closes an image from the keyboard at phone width', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto('/gallery');
    const thumbnail = page.getByRole('button', { name: /^View full size:/ }).first();
    await expect(thumbnail.locator('img')).toHaveAttribute('loading', 'lazy');

    await thumbnail.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('dialog')).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toBeHidden();
    await expect(thumbnail).toBeFocused();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test('publishes the list as JSON other sites may read', async ({ request }) => {
    const response = await request.get('/media.json');

    expect(response.headers()['access-control-allow-origin']).toBe('*');
    const { items } = await response.json();
    expect(items.length).toBeGreaterThan(0);
    for (const item of items) expect(item.src).toMatch(/^https:\/\//);

    const page = await request.get('/gallery');
    expect(page.headers()['access-control-allow-origin']).toBeUndefined();
  });
});
