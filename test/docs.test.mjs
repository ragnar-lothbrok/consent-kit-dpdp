// Keeps the docs pages honest: they must load cleanly, link only to files
// that exist, and name everything the code really offers.
import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import { chromium } from 'playwright-core';
import { launch, close, site } from './helpers.mjs';

const BASE = 'http://pages.test/kit/';
const TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css' };
const PAGES = ['docs/index.html', 'docs/reference.html'];
const read = (f) => readFile(f, 'utf8');
const reference = await read('docs/reference.html');
const section = (id) => reference.split(`<section id="${id}">`)[1].split('</section>')[0];
const codes = (html) => new Set([...html.matchAll(/<code>([^<]+)<\/code>/g)].map((m) => m[1].replace(/&quot;/g, '"')));

let browser;
before(async () => {
  browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' });
  await launch();
});
after(() => Promise.all([browser.close(), close()]));

describe('docs pages', { concurrency: 2 }, () => {
  for (const [name, viewport] of [['desktop', { width: 1280, height: 900 }], ['mobile', { width: 375, height: 812 }]]) {
    it(`load without console messages, outside requests or sideways scroll on ${name}`, async () => {
      const context = await browser.newContext({ viewport });
      const problems = [];
      await context.route('**/*', async (route) => {
        const url = route.request().url();
        if (!url.startsWith(BASE)) { problems.push('outside request: ' + url); return route.abort(); }
        const file = new URL(url).pathname.slice(5);
        try { return await route.fulfill({ contentType: TYPES[file.split('.').pop()], body: await readFile(file) }); }
        catch (e) { problems.push('missing: ' + file); return route.fulfill({ status: 404 }); }
      });
      for (const path of PAGES) {
        const page = await context.newPage();
        page.on('console', (m) => problems.push(m.text()));
        page.on('pageerror', (e) => problems.push(e.message));
        await page.goto(BASE + path);
        assert.equal(await page.locator('h1').count(), 1);
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), viewport.width, path);
        assert.equal(await page.locator('script').count(), 0, 'docs pages carry no scripts');
        await page.close();
      }
      assert.deepEqual(problems, []);
      await context.close();
    });
  }

  it('every local link and anchor leads somewhere', async () => {
    for (const path of PAGES) {
      const html = await read(path);
      for (const [, href] of html.matchAll(/<(?:a|link) [^>]*href="([^"]+)"/g)) {
        if (/^(https:|data:)/.test(href)) continue;
        const url = new URL(href, BASE + path);
        const file = url.pathname.slice(5).replace(/\/$/, '/index.html') || 'index.html';
        await access(file).catch(() => assert.fail(`${path} links to ${href}, which is not in the project`));
        if (url.hash) assert.ok((await read(file)).includes(`id="${url.hash.slice(1)}"`), `${path}: no ${url.hash} in ${file}`);
      }
    }
  });
});

describe('set-up guide', () => {
  it('gives the same steps, commands and addresses in the README and on the docs page', async () => {
    const readme = (await read('README.md')).split('\n## Run it locally\n')[1].split('\n## ')[0];
    const page = (await read('docs/index.html')).split('<section id="run-locally">')[1].split('</section>')[0];
    const lines = (blocks) => blocks.flatMap((b) => b.trim().split('\n'));
    const fromReadme = lines([...readme.matchAll(/```sh\n([\s\S]*?)```/g)].map((m) => m[1]));
    const fromPage = lines([...page.matchAll(/<pre><code>([\s\S]*?)<\/code><\/pre>/g)].map((m) => m[1]));
    assert.ok(fromReadme.length >= 5);
    assert.deepEqual(fromPage, fromReadme);
    // The wording around the commands must match too, so the expected output and addresses cannot drift.
    const text = (t) => t.replace(/```sh\n[\s\S]*?```|<pre>[\s\S]*?<\/pre>/g, '').replace(/<[^>]+>|`/g, '')
      .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/^\s*(\d+\.|-)\s+/gm, '')
      .split('\n').map((l) => l.trim()).filter(Boolean);
    const pageText = text(page).filter((l) => l !== 'Run it locally' && !l.startsWith('To change the code'));
    assert.deepEqual(pageText, text(readme));
    const pkg = JSON.parse(await read('package.json'));
    for (const c of fromReadme.filter((l) => l.startsWith('npm run '))) assert.ok(pkg.scripts[c.slice(8)], c);
  });
});

describe('reference matches the code', () => {
  const source = readFile('src/consent-kit.js', 'utf8');

  it('lists every config option with its default', async () => {
    const defaults = (await source).split('const DEFAULTS = {')[1].split('\n};')[0];
    const options = [...defaults.matchAll(/^\s+(\w+): (.+?),?$/gm)].map((m) => [m[1], m[2]]);
    assert.ok(options.length > 15);
    const rows = section('options');
    for (const [name, value] of [...options, ['showLanguages', null]]) {
      const row = rows.split('\n').find((r) => r.includes(`<td><code>${name}</code></td>`));
      assert.ok(row, `option ${name} is not in the reference`);
      // An empty default means "decided by mode", so it is not compared.
      if (value && /^('[^']|\d|true|false)/.test(value)) assert.ok(row.includes(`<code>${value}</code>`), `default of ${name} should be ${value}`);
    }
    const documented = [...rows.matchAll(/<tr><td><code>(\w+)<\/code>/g)].map((m) => m[1]).sort();
    assert.deepEqual(documented, [...options.map((o) => o[0]), 'showLanguages'].sort());
  });

  it('lists every method, event, record field, export field and signal', async () => {
    const s = await site();
    await s.act('acceptAll');
    const live = await s.page.evaluate(() => ({
      api: Object.keys(ConsentKit), record: Object.keys(ConsentKit.getRecord()),
      exported: Object.keys(ConsentKit.exportData()), notice: Object.keys(ConsentKit.exportData().notice),
      noticePurpose: Object.keys(ConsentKit.exportData().notice.purposes[0]), version: ConsentKit.version
    }));
    await s.context.close();
    const methods = [...section('methods').matchAll(/<tr><td><code>(\w+)/g)].map((m) => m[1]).sort();
    assert.deepEqual(methods, live.api.sort());
    const recordCodes = codes(section('record'));
    for (const f of live.record) assert.ok(recordCodes.has(f), `record field ${f}`);
    assert.deepEqual(Object.keys(JSON.parse(section('record').match(/<pre><code>([\s\S]*?)<\/code>/)[1])).sort(), live.record.sort());
    assert.ok(section('record').includes(`"kit": "${live.version}"`) && section('methods').includes(`'${live.version}'`), 'version in the examples');
    const exportCodes = codes(section('export'));
    for (const f of [...live.exported, ...live.notice.filter((k) => k !== 'purposes'), ...live.noticePurpose]) assert.ok(exportCodes.has(f), `export field ${f}`);

    const code = await source;
    const events = [...new Set([...code.matchAll(/emit\('(\w+)'/g)].map((m) => m[1]))].sort();
    assert.deepEqual([...section('events').matchAll(/<tr><td><code>(\w+)/g)].map((m) => m[1]).sort(), events);
    const actions = [...new Set([...code.matchAll(/'(accept_all|reject_all|custom|withdraw|embed)'\)/g)].map((m) => m[1]))];
    assert.equal(actions.length, 5);
    for (const a of actions) assert.ok(recordCodes.has(a), `action ${a}`);
    const signals = JSON.parse(code.match(/const GCM_KEYS = (\[.*?\]);/)[1].replace(/'/g, '"'));
    assert.deepEqual([...section('google').matchAll(/<tr><td><code>(\w+)/g)].map((m) => m[1]).sort(), [...signals, 'security_storage'].sort());
  });

  it('lists every purpose field, attribute and language key', async () => {
    const code = await source;
    const fields = new Set([...code.matchAll(/\bp\.(\w+)/g)].map((m) => m[1]));
    assert.deepEqual([...section('purposes').matchAll(/<tr><td><code>(\w+)/g)].map((m) => m[1]).sort(), [...fields].sort());
    const attrs = new Set([...code.matchAll(/'(data-[a-z-]+)'|\[(data-[a-z-]+)\]/g)].map((m) => m[1] || m[2]));
    const attrCodes = [...codes(section('attributes'))].join(' ');
    attrs.delete('data-action'); // internal, on the kit's own buttons
    assert.ok(attrs.size >= 5);
    for (const a of attrs) assert.ok(attrCodes.includes(a), `attribute ${a}`);
    const keys = Object.keys(JSON.parse(await read('locales/en.json')));
    const langCodes = codes(section('languages'));
    for (const k of keys) assert.ok(langCodes.has(k), `language key ${k}`);
  });
});
