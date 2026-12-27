import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { launch, close, site } from './helpers.mjs';

const readme = await readFile('README.md', 'utf8');
const pkg = JSON.parse(await readFile('package.json', 'utf8'));
const blocks = (lang) => [...readme.matchAll(new RegExp('```' + lang + '\\n([\\s\\S]*?)```', 'g'))].map((m) => m[1]);
const page = (head, body = '') => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>t</title>
<script>window.log=[];window.events=[];window.details={};['prompt','ready','open','change','withdraw'].forEach(n=>document.addEventListener('consentkit:'+n,e=>{events.push(n);details[n]=e.detail}));</script>
${head.replace('/consent-kit.min.js', '/kit.js')}</head><body>${body}</body></html>`;

before(launch);
after(close);

describe('README examples', { concurrency: 4 }, () => {
  const [head, body] = blocks('html');

  it('the quick start blocks, then runs the script, the inline code and the video', async () => {
    const s = await site(page(head, body));
    const said = [];
    s.page.on('console', (m) => said.push(m.text()));
    const outside = () => s.requests.filter((r) => r.startsWith('https://example.com'));
    await s.settle();
    assert.deepEqual(outside(), []);
    assert.deepEqual(await s.page.evaluate(() => ConsentKit.check(consentKitConfig)), []);
    await s.act('acceptAll');
    await s.page.frameLocator('iframe[title=Video]').locator('body').waitFor();
    await s.settle();
    assert.deepEqual(outside().sort(), ['https://example.com/embed', 'https://example.com/tag.js']);
    assert.deepEqual(await s.log(), ['/tag.js']);
    assert.deepEqual(said, ['Analytics is allowed']);
    assert.deepEqual(s.errors, []);
    await s.context.close();
  });

  it('the placeholder example shows a box, and the button loads the video', async () => {
    const withOption = head.replace('window.consentKitConfig = {', 'window.consentKitConfig = {\n  placeholders: true,');
    assert.notEqual(withOption, head);
    const s = await site(page(withOption, blocks('html')[2]), { viewport: { width: 1000, height: 1700 } });
    const box = s.page.locator('[data-consent-placeholder]');
    assert.ok((await box.ariaSnapshot()).includes('group "Product video"'));
    assert.ok((await box.textContent()) === '', 'the text lives in the shadow root');
    assert.deepEqual(s.requests.filter((r) => r.startsWith('https://example.com')), []);
    await box.getByRole('button', { name: 'Allow and show' }).click();
    await s.page.frameLocator('iframe[title="Product video"]').locator('body').waitFor();
    assert.equal(await s.page.evaluate(() => ConsentKit.getRecord().action), 'embed');
    assert.deepEqual(await s.page.evaluate(() => ConsentKit.getRecord().purposes), { necessary: true, analytics: false, video: true });
    await s.context.close();
  });

  it('the Google example sends exactly the three ad signals', async () => {
    const example = blocks('js').find((b) => b.includes('googleConsentMode'));
    const s = await site(page(`<script>${example}</script><script src="/consent-kit.min.js"></script>`));
    await s.act('acceptAll');
    const calls = await s.page.evaluate(() => dataLayer.map((a) => a[2]));
    assert.equal(calls[0].security_storage, 'granted');
    const listed = [...readme.matchAll(/^\| `(\w+_(?:storage|data|personalization))` \|/gm)].map((m) => m[1]).sort();
    assert.deepEqual(Object.keys(calls[1]).sort(), listed);
    assert.deepEqual(Object.keys(calls[1]).filter((k) => calls[1][k] === 'granted').sort(), ['ad_personalization', 'ad_storage', 'ad_user_data']);
    await s.context.close();
  });

  it('documents every public member, and each event carries what the table says', async () => {
    const s = await site(page(head));
    for (const name of await s.page.evaluate(() => Object.keys(ConsentKit))) assert.ok(readme.includes('ConsentKit.' + name), name);
    assert.equal(await s.page.evaluate(() => ConsentKit.version), pkg.version);
    assert.deepEqual(await s.page.evaluate(() => events), ['prompt', 'ready']);
    await s.act('acceptAll');
    await s.page.evaluate(() => { ConsentKit.open(); ConsentKit.withdraw('video'); });
    assert.deepEqual(await s.page.evaluate(() => events), ['prompt', 'ready', 'change', 'open', 'change', 'withdraw']);
    const keys = await s.page.evaluate(() => Object.fromEntries(Object.entries(details).map(([k, v]) => [k, v && Object.keys(v).sort()])));
    const full = ['purposes', 'record', 'withdrawn'];
    assert.deepEqual(keys, { prompt: null, ready: ['purposes', 'record'], open: null, change: full, withdraw: full });
    assert.deepEqual(await s.page.evaluate(() => details.withdraw.withdrawn), ['video']);
    await s.context.close();
  });

  it('destroy() removes the interface, keeps the record and leaves scripts blocked', async () => {
    const s = await site(page(head));
    await s.act('acceptAll');
    await s.page.evaluate(() => {
      ConsentKit.destroy();
      const n = document.createElement('script'); n.type = 'text/plain'; n.dataset.consent = 'analytics'; n.text = "log.push('late')";
      document.body.append(n);
    });
    await s.settle();
    assert.equal(await s.page.locator('#consent-kit-root').count(), 0);
    assert.deepEqual(await s.log(), []);
    await s.page.evaluate(() => ConsentKit.init(consentKitConfig));
    await s.page.waitForFunction(() => log.includes('late'));
    assert.equal(await s.page.locator('dialog').count(), 0);
    await s.context.close();
  });

  it('the theme defaults are the ones in the table', async () => {
    const s = await site(page(head));
    const row = readme.match(/^\| `theme` .*$/m)[0];
    const value = (n) => s.page.locator('.root').evaluate((e, k) => e.style.getPropertyValue('--ck-' + k), n);
    const table = Object.fromEntries([...row.matchAll(/`(accent|background|text|radius)` `'?([#\w]+)'?`/g)].map((m) => [m[1], m[2]]));
    assert.deepEqual(table, { accent: await value('accent'), background: await value('bg'), text: await value('text'), radius: (await value('radius')).replace('px', '') });
    await s.context.close();
  });
});
