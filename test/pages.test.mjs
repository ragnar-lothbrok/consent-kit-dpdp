import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';

const BASE = 'http://pages.test/kit/';
const TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css' };
let browser;
before(async () => { browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' }); });
after(() => browser.close());

async function open(path, viewport) {
  const context = await browser.newContext({ viewport });
  const problems = [];
  await context.route('**/*', async (route) => {
    const url = route.request().url();
    if (!url.startsWith(BASE)) { problems.push('outside request: ' + url); return route.abort(); }
    const file = new URL(url).pathname.slice(5) || 'index.html';
    try { return await route.fulfill({ contentType: TYPES[file.split('.').pop()], body: await readFile(file) }); }
    catch (e) { problems.push('missing: ' + file); return route.fulfill({ status: 404 }); }
  });
  const page = await context.newPage();
  page.on('console', (m) => problems.push(m.text()));
  page.on('pageerror', (e) => problems.push(e.message));
  await page.goto(BASE + path);
  return { page, problems, context };
}

describe('project pages', { concurrency: 4 }, () => {
  for (const [name, viewport] of [['desktop', { width: 1280, height: 900 }], ['mobile', { width: 375, height: 812 }]]) {
    it(`load without console messages, outside requests or sideways scroll on ${name}`, async () => {
      for (const path of ['', 'demo.html']) {
        const { page, problems, context } = await open(path, viewport);
        const banner = path ? page.locator('dialog') : page.frameLocator('#preview').locator('dialog');
        await banner.waitFor();
        assert.deepEqual(problems, []);
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), viewport.width);
        await context.close();
      }
    });
  }

  it('the configurator updates the preview and code, and keeps focus while typing', async () => {
    const { page, context } = await open('', { width: 1280, height: 900 });
    const frame = page.frameLocator('#preview');
    await frame.locator('dialog').waitFor();
    await page.locator('[name=position]').selectOption('center');
    await frame.locator('dialog.center').waitFor();
    await page.locator('#t-title').click();
    await page.keyboard.type('Your data ');
    await frame.getByRole('heading', { name: 'Your data' }).waitFor();
    await page.keyboard.type('</script>');
    await frame.getByRole('heading', { name: 'Your data </script>' }).waitFor();
    assert.equal(await page.locator('#t-title').inputValue(), 'Your data </script>');
    // The copied code must work as pasted.
    const code = await page.locator('#code').textContent();
    const pasted = await context.newPage();
    await pasted.route('**/pasted', (r) => r.fulfill({ contentType: 'text/html', body: `<!doctype html><title>x</title>${code.replace('/consent-kit.min.js', '/kit/dist/consent-kit.min.js')}` }));
    await pasted.goto(BASE + 'pasted');
    await pasted.getByRole('heading', { name: 'Your data </script>' }).waitFor();
    await context.close();
  });
});
