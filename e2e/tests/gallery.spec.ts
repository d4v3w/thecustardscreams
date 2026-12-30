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

  for (const viewport of [
    { width: 390, height: 844 },
    { width: 360, height: 740 },
  ]) {
    test(`leaves nothing behind the bar at ${viewport.width}x${viewport.height}`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto('/gallery');
      const bar = page.getByRole('navigation', { name: 'Main navigation' });
      const barTop = (await bar.boundingBox())!.y;
      const bottomOf = (selector: string) =>
        page.evaluate(
          (selector) =>
            Math.max(
              ...[...document.querySelectorAll(selector)].map((el) => el.getBoundingClientRect().bottom),
            ),
          selector,
        );

      // The first screen rests clear of the bar: heading, picture, caption and dots.
      await expect(page.getByRole('tablist', { name: 'Carousel pagination' })).toBeVisible();
      await expect.poll(() => bottomOf('main *')).toBeLessThanOrEqual(barTop);

      // Every control Tab reaches is scrolled clear of the bar.
      let reached = 0;
      for (let i = 0; i < 20; i++) {
        await page.keyboard.press('Tab');
        const focused = page.locator('main :focus, footer :focus');
        if ((await focused.count()) === 0) continue;
        reached++;
        const name = await focused.evaluate((el) => el.getAttribute('aria-label') ?? el.textContent);
        await expect
          .poll(() => focused.evaluate((el) => el.getBoundingClientRect().bottom), { message: name ?? '' })
          .toBeLessThanOrEqual(barTop);
      }
      expect(reached).toBeGreaterThan(3);

      // And at the end of the page, so is everything else.
      await page.evaluate(() =>
        document.body.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }),
      );
      await expect.poll(() => bottomOf('main *, footer')).toBeLessThanOrEqual(barTop + 1);
    });
  }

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
