import { expect, test, type Page } from '@playwright/test';

const nav = (page: Page) => page.getByRole('navigation', { name: 'Main navigation' });
const detail = (page: Page) => page.locator('dialog.tcs-sheet:modal');
const EP = '/music/the-custard-screams-ep';

/** The scene that fills the screen, by where it is and by what the bar says. */
const expectScene = async (page: Page, id: string) => {
  await expect
    .poll(() => page.evaluate((id) => Math.abs(Math.round(document.getElementById(id)!.getBoundingClientRect().top)), id))
    .toBeLessThanOrEqual(1);
  await expect(nav(page).locator('[aria-current]')).toHaveAttribute('href', `/#${id}`);
};

test.beforeEach(async ({ page }) => {
  // Nothing is fetched from other sites: any 1x1 SVG will do for a picture
  await page.route(/^https:\/\//, (route) =>
    route.request().resourceType() === 'image'
      ? route.fulfill({
          contentType: 'image/svg+xml',
          body: '<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/>',
        })
      : route.abort(),
  );
});

test('the bar goes to every scene without a reload, and a second tap goes back to it', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => document.documentElement.setAttribute('data-same', ''));

  for (const id of ['about', 'shows', 'gallery', 'music', 'home']) {
    await nav(page).locator(`a[href="/#${id}"]`).click();
    await expectScene(page, id);
  }
  await page.evaluate(() => scrollBy({ top: 1500, behavior: 'instant' }));
  await nav(page).locator('a[href="/#home"]').click();
  await expectScene(page, 'home');
  await expect(page.locator('html[data-same]')).toHaveCount(1);
});

test('a song opens over Music, changes in place, and Back closes it in the same spot', async ({ page }) => {
  await page.goto('/');
  await nav(page).getByRole('link', { name: 'Music' }).click();
  await expectScene(page, 'music');

  await page.locator(`#music a[href="${EP}/royal-flush"]`).click();
  await expect(detail(page)).toHaveAccessibleName('Royal Flush');
  await expect(page).toHaveURL(`${EP}/royal-flush`);

  await detail(page).getByRole('link', { name: 'Tomorrow' }).click();
  await expect(page).toHaveURL(`${EP}/tomorrow`);
  await expect(detail(page)).toHaveAccessibleName('Tomorrow');

  await page.goBack();
  await expect(detail(page)).toHaveCount(0);
  await expect(page).toHaveURL('/#music');
  await expectScene(page, 'music');
});

test('a shared detail address opens the detail, and closing it stays on the site', async ({ page }) => {
  await page.goto('/gallery/poster-2025-11-21');
  await expect(detail(page).getByRole('heading', { level: 2 })).toHaveText('Philanthropunks 2025 poster');

  await page.keyboard.press('Escape');
  await expect(detail(page)).toHaveCount(0);
  await expect(page).toHaveURL('/#gallery');
  await expectScene(page, 'gallery');
});

test('the first Escape close puts focus back on the link that opened the view', async ({ page }) => {
  await page.goto('/#music');
  const link = page.locator('#music a.tcs-film');
  await link.focus();
  await page.keyboard.press('Enter');
  await expect(detail(page)).toHaveCount(1);

  await page.keyboard.press('Escape');
  await expect(detail(page)).toHaveCount(0);
  await expect(page).toHaveURL('/#music');
  await expect(link).toBeFocused();
});

for (const [path, id] of [
  ['/about', 'about'],
  ['/gallery', 'gallery'],
  ['/music', 'music'],
  ['/#shows', 'shows'],
] as const) {
  test(`${path} starts at its scene`, async ({ page }) => {
    await page.goto(path);
    await expectScene(page, id);
  });
}

for (const path of [
  '/live-shows',
  '/press',
  '/hq',
  '/privacy-policy',
  '/music/video',
  EP,
  `${EP}/royal-flush`,
  `${EP}/would-you`,
  `${EP}/tomorrow`,
]) {
  test(`${path} opens over the site`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(detail(page)).toBeVisible();
  });
}

test('an unknown address says so and leads to the site', async ({ page }) => {
  const response = await page.goto('/nope');
  expect(response?.status()).toBe(404);
  await expect(detail(page)).toHaveAccessibleName('Page not found');
  await page.keyboard.press('Escape');
  await expectScene(page, 'home');
});

for (const viewport of [
  { width: 390, height: 844 },
  { width: 390, height: 664 },
  { width: 1280, height: 800 },
]) {
  test(`no scene hides anything behind the bar at ${viewport.width}x${viewport.height}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('/');
    const barTop = (await nav(page).boundingBox())!.y;
    for (const id of ['home', 'shows', 'music', 'gallery']) {
      await nav(page).locator(`a[href="/#${id}"]`).click();
      await expectScene(page, id);
      const bottom = () =>
        page.evaluate(
          (id) => document.querySelector(`#${id} .tcs-front`)!.lastElementChild!.getBoundingClientRect().bottom,
          id,
        );
      await expect.poll(bottom, { message: id }).toBeLessThanOrEqual(barTop);
    }
  });
}

test('with reduced motion nothing is pinned and every scene is still there', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  for (const id of ['shows', 'music', 'gallery', 'about']) {
    await nav(page).locator(`a[href="/#${id}"]`).click();
    await expectScene(page, id);
  }
  expect(await page.evaluate(() => getComputedStyle(document.querySelector('.tcs-stage')!).position)).toBe('relative');
});

test('the About intro stays clear of Band members while scrolling in', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 750 });
  await page.goto('/');
  for (const arrived of [0.65, 0.75, 0.85, 0.95]) {
    const gap = await page.evaluate(async (arrived) => {
      const about = document.getElementById('about')!;
      const top = about.getBoundingClientRect().top + scrollY;
      scrollTo({ top: top - (1 - arrived) * innerHeight, behavior: 'instant' });
      // Two frames, so the scroll-driven animations have caught up
      await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
      const box = (selector: string) => about.querySelector(selector)!.getBoundingClientRect();
      return box('h3').top - box('.tcs-lead').bottom;
    }, arrived);
    expect(gap, `${arrived * 100}% of the way in`).toBeGreaterThanOrEqual(0);
  }
});

test.describe('without a cookie choice', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test('the policy can be read first, and the choice comes back over the song', async ({ page }) => {
    await page.goto(`${EP}/would-you`);
    const banner = page.getByRole('dialog', { name: 'Cookie Consent' });
    await expect(banner).toBeVisible();

    await banner.getByRole('link', { name: 'Privacy Policy' }).click();
    await expect(detail(page)).toHaveAccessibleName('Privacy Policy');
    await expect(banner).toBeHidden();
    await page.keyboard.press('Escape');

    await banner.getByRole('button', { name: /^Reject all/ }).click();
    await expect(banner).toHaveCount(0);
    await expect(detail(page)).toHaveAccessibleName('Would You');
  });
});

test('publishes the media list as JSON other sites may read', async ({ request }) => {
  const response = await request.get('/media.json');

  expect(response.headers()['access-control-allow-origin']).toBe('*');
  const { items } = await response.json();
  expect(items.length).toBeGreaterThan(0);
  for (const item of items) expect(item.src).toMatch(/^https:\/\//);

  const page = await request.get('/gallery');
  expect(page.headers()['access-control-allow-origin']).toBeUndefined();
});

test('Latest opens the Custard HQ pop-up, which links out to it', async ({ page }) => {
  await page.goto('/');
  const card = page.getByRole('link', { name: /Custard HQ/ });
  await expect(card).not.toBeInViewport();
  await expect(nav(page).getByRole('link', { name: /HQ/ })).toHaveCount(0);
  await card.scrollIntoViewIfNeeded();
  // One item fits, so the row offers no arrows.
  await expect(page.getByRole('button', { name: 'Next: Latest' })).toHaveCount(0);
  await card.click();
  await expect(detail(page)).toHaveAccessibleName('Custard HQ');
  await expect(detail(page).getByRole('link', { name: 'Enter the factory' })).toHaveAttribute(
    'href',
    'https://hq.thecustardscreams.com',
  );
});
