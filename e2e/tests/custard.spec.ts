import { expect, test, type Page } from '@playwright/test';

/*
 * The custard between scenes. A test browser draws in software, which the site
 * rightly refuses, so the tests of the GPU's custard take that caveat away and
 * give the frames an even clock. The draws are counted and not carried out, as
 * software takes about a second for each, except the few a test reads back to
 * see that the custard is there. How it looks and how fast it is are not tested.
 */

const glug = (page: Page) => page.locator('canvas.tcs-glug');
const rubber = (page: Page) => page.locator('.rub');

const allowSoftwareGpu = (page: Page, frame = 16) =>
  page.addInitScript((frame) => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, options?: object) {
      return get.call(this, type, { ...options, failIfMajorPerformanceCaveat: false });
    } as typeof get;

    const next = window.requestAnimationFrame.bind(window);
    let now = 0;
    let last = -1;
    window.requestAnimationFrame = (call) =>
      next((real) => {
        if (real !== last) now += frame;
        last = real;
        call(now);
      });

    const extension = WebGL2RenderingContext.prototype.getExtension;
    WebGL2RenderingContext.prototype.getExtension = function (this: WebGL2RenderingContext, name: string) {
      // The renderer's name is how the site knows a software one.
      return name === 'WEBGL_debug_renderer_info' ? null : extension.call(this, name);
    } as typeof extension;

    const draw = WebGL2RenderingContext.prototype.drawArrays;
    WebGL2RenderingContext.prototype.drawArrays = function (this: WebGL2RenderingContext, ...args) {
      const seen = window as Seen;
      seen.draws = (seen.draws ?? 0) + 1;
      seen.blank = false;
      if (!seen.look) return;
      // Asked to look: carry this one out and read it back before it is gone.
      draw.apply(this, args);
      seen.look(this);
      seen.look = undefined;
    };

    const clear = WebGL2RenderingContext.prototype.clear;
    WebGL2RenderingContext.prototype.clear = function (this: WebGL2RenderingContext, mask) {
      (window as Seen).blank = true;
      clear.call(this, mask);
    };
  }, frame);

type Seen = Window & { draws?: number; blank?: boolean; look?: (gl: WebGL2RenderingContext) => void };

const draws = (page: Page) => page.evaluate(() => (window as Seen).draws ?? 0);

/** True when the canvas was last wiped, with nothing drawn on it since. */
const blank = (page: Page) => page.evaluate(() => (window as Seen).blank === true);

/** Carries out one draw and counts the custard's pixels over an element. */
const custardOver = (page: Page, selector: string) =>
  page.evaluate(
    (selector) =>
      new Promise<number>((done) => {
        (window as Seen).look = (gl) => {
          const canvas = gl.canvas as HTMLCanvasElement;
          const all = canvas.getBoundingClientRect();
          const one = document.querySelector(selector)!.getBoundingClientRect();
          const scale = canvas.width / all.width;
          const wide = Math.round(one.width * scale);
          const tall = Math.round(one.height * scale);
          const pixels = new Uint8Array(wide * tall * 4);
          const x = Math.round((one.left - all.left) * scale);
          const y = canvas.height - Math.round((one.bottom - all.top) * scale);
          gl.readPixels(x, y, wide, tall, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
          done(pixels.filter((value, i) => i % 4 === 3 && value > 0).length);
        };
      }),
    selector,
  );

/** True when nothing at all is drawn for half a second. */
const still = async (page: Page) => {
  const before = await draws(page);
  await page.waitForTimeout(500);
  return (await draws(page)) === before;
};

const scrollTo = (page: Page, id: string, past = 0) =>
  page.evaluate(
    ([id, past]) => {
      const top = document.getElementById(id as string)!.getBoundingClientRect().top;
      scrollBy({ top: top + (past as number) * innerHeight, behavior: 'instant' });
    },
    [id, past],
  );

test.beforeEach(async ({ page }) => {
  await page.route(/^https:\/\//, (route) => route.abort());
});

test.describe('drawn by the GPU', () => {
  test.skip(({ browserName }) => browserName !== 'chromium', 'headless Firefox may have no WebGL 2');

  test.beforeEach(async ({ page }) => {
    await allowSoftwareGpu(page);
  });

  // The second is shorter than the pinned scenes need: a small phone.
  for (const viewport of [
    { width: 390, height: 844 },
    { width: 375, height: 553 },
    { width: 320, height: 700 },
    { width: 1280, height: 800 },
  ]) {
    test(`pours over home and then each scene at ${viewport.width}x${viewport.height}`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto('/');
      await expect(page.locator('#home > canvas.tcs-glug')).toHaveCount(1);
      await expect.poll(() => draws(page)).toBeGreaterThan(20);

      for (const id of ['shows', 'music', 'gallery', 'hq', 'about']) {
        await scrollTo(page, id, -0.5);
        await expect(page.locator(`#${id} > canvas.tcs-glug`)).toHaveCount(1);
      }
      await expect(glug(page)).toHaveCount(1);
      await expect(rubber(page)).toHaveCount(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    });
  }

  // A phone on its side, and a small window just as short of room.
  for (const viewport of [
    { width: 844, height: 390 },
    { width: 900, height: 500 },
  ]) {
    test(`leaves a landed scene clear and draws again on the way back at ${viewport.width}x${viewport.height}`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto('/');
      await expect.poll(() => draws(page)).toBeGreaterThan(20);

      // Half way in it is there to be seen.
      await scrollTo(page, 'shows', -0.5);
      await expect(page.locator('#shows > canvas.tcs-glug')).toHaveCount(1);
      expect(await custardOver(page, '#shows > canvas.tcs-glug')).toBeGreaterThan(0);

      // Landed, it is all above the screen: the canvas is wiped and left alone.
      await scrollTo(page, 'shows');
      await expect.poll(() => still(page)).toBe(true);
      expect(await blank(page)).toBe(true);

      await scrollTo(page, 'shows', -0.2);
      await expect.poll(() => still(page)).toBe(false);
      expect(await custardOver(page, '#shows > canvas.tcs-glug')).toBeGreaterThan(0);
    });
  }

  test('draws nothing once scrolled past, in a hidden tab or behind a detail view', async ({ page }) => {
    await page.goto('/');
    await expect.poll(() => draws(page)).toBeGreaterThan(20);

    await scrollTo(page, 'about', 0.6);
    await expect.poll(() => still(page)).toBe(true);

    await scrollTo(page, 'shows');
    await expect.poll(() => still(page)).toBe(false);
    const hidden = (value: boolean) =>
      page.evaluate((value) => {
        Object.defineProperty(document, 'hidden', { configurable: true, get: () => value });
        document.dispatchEvent(new Event('visibilitychange'));
      }, value);
    await hidden(true);
    await expect.poll(() => still(page)).toBe(true);
    await hidden(false);
    await expect.poll(() => still(page)).toBe(false);

    await page.locator('#shows a[href="/live-shows"]').click();
    await expect(page.locator('dialog.tcs-sheet:modal')).toBeVisible();
    await expect.poll(() => still(page)).toBe(true);
    await page.keyboard.press('Escape');
    await expect.poll(() => still(page)).toBe(false);
  });

  test('a lost GPU leaves the CSS custard', async ({ page }) => {
    await page.goto('/');
    await expect.poll(() => draws(page)).toBeGreaterThan(20);
    await page.evaluate(() =>
      document
        .querySelector<HTMLCanvasElement>('canvas.tcs-glug')!
        .getContext('webgl2')!
        .getExtension('WEBGL_lose_context')!
        .loseContext(),
    );
    await expect(glug(page)).toHaveCount(0);
    await expect(rubber(page)).toHaveCount(6);
  });
});

test('a software renderer is not asked to draw, whatever the browser says', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'this browser draws in software');
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, options?: object) {
      return get.call(this, type, { ...options, failIfMajorPerformanceCaveat: false });
    } as typeof get;
  });
  await page.goto('/');
  await expect(rubber(page)).toHaveCount(6);
  await expect(glug(page)).toHaveCount(0);
});

test('hopeless frames are given up on at once', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'headless Firefox may have no WebGL 2');
  await allowSoftwareGpu(page, 500);
  await page.goto('/');
  await expect(rubber(page)).toHaveCount(6);
  expect(await draws(page)).toBeLessThan(10);
});

test('a GPU too slow even with fewer pixels leaves the CSS custard', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'headless Firefox may have no WebGL 2');
  await allowSoftwareGpu(page, 60);
  await page.goto('/');
  await expect(rubber(page)).toHaveCount(6);
  await expect(glug(page)).toHaveCount(0);
});

test('without WebGL 2 the custard is CSS and SVG, with no sideways scroll at 320px', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto('/');
  await expect(rubber(page)).toHaveCount(6);
  await expect(glug(page)).toHaveCount(0);
  await scrollTo(page, 'shows', -0.5);
  await expect(page.locator('#shows .rub-lip')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});

test('less motion asked for gives the still page', async ({ page }) => {
  await allowSoftwareGpu(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  await expect(glug(page)).toHaveCount(0);
  await expect(rubber(page)).toHaveCount(0);
});

test('no scroll-driven animation gives the still page', async ({ page }) => {
  await allowSoftwareGpu(page);
  await page.addInitScript(() => {
    CSS.supports = () => false;
  });
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  await expect(glug(page)).toHaveCount(0);
  await expect(rubber(page)).toHaveCount(0);
});

test('About is still the last scene', async ({ page }) => {
  await page.goto('/');
  expect(await page.locator('main > section').evaluateAll((all) => all.map((one) => one.id))).toEqual([
    'home',
    'shows',
    'music',
    'gallery',
    'hq',
    'about',
  ]);
});
