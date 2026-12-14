import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';

const browser = await chromium.launch({channel: 'chrome', headless: true});
try {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('response', r => { if (r.status() >= 400) errors.push(r.url()); });
  for (const width of [1280, 390, 320, 768]) {
    await page.setViewportSize({width, height: width > 900 ? 1024 : 844});
    await page.goto(process.env.PREVIEW_URL || 'http://127.0.0.1:4321/');
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
    if (process.env.SCREENSHOTS) await page.screenshot({path: '.cache/page' + width + '.png'});
    await page.locator('header a[href="/archive/"]').click();
    const search = page.locator('input');
    await search.fill('mx-12');
    assert.equal(await page.locator('.row:visible').count(), 1);
    await page.locator('.row:visible').click();
    await page.waitForLoadState('load');
    assert.equal(await page.locator('article img').count(), 7);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
    await page.locator('header a[href="/about/"]').click();
    await page.locator('h1').waitFor();
    assert.match(await page.title(), /About/);
    console.log('Passed at', width, 'px');
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
