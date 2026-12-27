import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, close, site, html, CONFIG } from './helpers.mjs';

const { deepEqual, equal, ok } = assert;
const ON = { ...CONFIG, placeholders: true };
const FRAME = '<iframe data-consent="ads" data-src="/embed.html" title="Product video" width="400" height="225"></iframe>';
const BOX = '[data-consent-placeholder]';
// Tall enough that the banner at the bottom does not cover the embed.
const TALL = { viewport: { width: 1000, height: 1700 } };
const embedLoads = (s) => s.requests.filter((r) => r.startsWith('/embed')).length;

before(launch);
after(close);

describe('placeholders for blocked embeds', { concurrency: 4 }, () => {
  it('are off unless the config asks for them', async () => {
    const s = await site(html(CONFIG, FRAME));
    await s.settle();
    equal(await s.page.locator(BOX).count(), 0);
    equal(await s.page.locator('iframe').getAttribute('hidden'), null);
    await s.context.close();
  });

  it('stand in for the blocked iframe, name the purpose and load nothing', async () => {
    const s = await site(html(ON, FRAME));
    await s.settle();
    const box = s.page.locator(BOX);
    equal(await box.count(), 1);
    ok(await box.isVisible());
    ok(await s.page.locator('iframe').isHidden());
    const tree = await box.ariaSnapshot();
    ok(tree.includes('group "Product video"'), tree);
    ok(tree.includes('It stays off until you allow: Advertising.'), tree);
    ok(tree.includes('button "Allow and show"'), tree);
    const size = await box.boundingBox();
    ok(size.width <= 400 && size.height >= 225, JSON.stringify(size));
    equal(embedLoads(s), 0);
    equal(await s.page.evaluate(() => localStorage.length), 0);
    equal(await s.page.locator('iframe').getAttribute('src'), null);
    deepEqual(s.errors, []);
    await s.context.close();
  });

  it('"Allow and show" allows only that purpose, loads the embed and records it', async () => {
    const body = FRAME + '<script type="text/plain" data-consent="analytics">log.push("analytics")</script><script type="text/plain" data-consent="ads">log.push("ads")</script>';
    const s = await site(html(ON, body), TALL);
    await s.page.locator(BOX).getByRole('button', { name: 'Allow and show' }).click();
    await s.page.frameLocator('iframe').locator('body').waitFor();
    await s.settle();
    equal(await s.page.locator(BOX).count(), 0);
    ok(await s.page.locator('iframe').isVisible());
    equal(await s.page.locator('iframe').getAttribute('data-consent-hidden'), null);
    equal(embedLoads(s), 1);
    deepEqual(await s.log(), ['ads']);
    const record = await s.page.evaluate(() => ConsentKit.getRecord());
    equal(record.action, 'embed');
    deepEqual(record.purposes, { necessary: true, analytics: false, ads: true });
    ok((await s.page.evaluate(() => events)).includes('change'));
    equal(await s.page.locator('dialog').count(), 0); // a choice was made, so the banner goes
    equal(await s.page.evaluate(() => document.activeElement.tagName), 'IFRAME');
    await s.reload();
    await s.page.frameLocator('iframe').locator('body').waitFor();
    equal(await s.page.locator(BOX).count(), 0);
    await s.context.close();
  });

  it('keeps the other purposes as they were', async () => {
    const s = await site(html(ON, FRAME));
    await s.page.getByLabel('Visit statistics').check();
    await s.act('save');
    await s.page.locator(BOX).getByRole('button').click();
    deepEqual(await s.page.evaluate(() => ConsentKit.getRecord().purposes), { necessary: true, analytics: true, ads: true });
    await s.context.close();
  });

  it('stay after Reject all, go after Accept all, and come back on withdrawal', async () => {
    const s = await site(html({ ...ON, reload: 'never' }, FRAME));
    await s.act('rejectAll');
    await s.settle();
    equal(await s.page.locator(BOX).count(), 1);
    equal(embedLoads(s), 0);
    await s.page.evaluate(() => ConsentKit.acceptAll());
    await s.page.frameLocator('iframe').locator('body').waitFor();
    equal(await s.page.locator(BOX).count(), 0);
    await s.page.evaluate(() => ConsentKit.withdraw('ads'));
    equal(await s.page.locator(BOX).count(), 1);
    equal(await s.page.locator('iframe').getAttribute('src'), null);
    ok(await s.page.locator('iframe').isHidden());
    await s.context.close();
  });

  it('work with the keyboard', async () => {
    const s = await site(html(ON, FRAME));
    await s.act('rejectAll');
    await s.page.locator('#footer').focus();
    await s.page.keyboard.press('Tab');
    equal(await s.page.evaluate(() => document.activeElement.shadowRoot.activeElement.dataset.action), 'embedAllow');
    await s.page.keyboard.press('Enter');
    await s.page.frameLocator('iframe').locator('body').waitFor();
    await s.context.close();
  });

  it('an embed with two purposes names and allows both; an unknown purpose gets no box', async () => {
    const body = '<iframe id="two" data-consent="analytics ads" data-src="/embed-two"></iframe><iframe data-consent="typo" data-src="/embed-typo"></iframe>';
    const s = await site(html(ON, body), TALL);
    equal(await s.page.locator(BOX).count(), 1);
    ok((await s.page.locator(BOX).ariaSnapshot()).includes('Visit statistics, Advertising.'));
    await s.page.locator(BOX).getByRole('button').click();
    await s.page.frameLocator('#two').locator('body').waitFor();
    deepEqual(await s.page.evaluate(() => ConsentKit.getRecord().purposes), { necessary: true, analytics: true, ads: true });
    deepEqual(s.requests.filter((r) => r.startsWith('/embed')), ['/embed-two']);
    await s.context.close();
  });

  it('names only the purposes that are still off', async () => {
    const s = await site(html(ON, '<iframe data-consent="analytics ads" data-src="/embed.html"></iframe>'));
    await s.page.getByLabel('Visit statistics').check();
    await s.act('save');
    ok((await s.page.locator(BOX).ariaSnapshot()).includes('until you allow: Advertising.'));
    await s.context.close();
  });

  it('follow the language, in the banner picker and through setLanguage', async () => {
    const s = await site(html(ON, '<iframe data-consent="analytics" data-src="/embed.html"></iframe>'));
    await s.page.locator('dialog select').selectOption('hi');
    ok(await s.page.locator(BOX).getByRole('button', { name: 'अनुमति दें और दिखाएँ' }).isVisible());
    ok((await s.page.locator(BOX).ariaSnapshot()).includes('बंद रहेगी: विज़िट के आँकड़े।'));
    equal(await s.page.locator(BOX).count(), 1);
    await s.page.evaluate(() => ConsentKit.setLanguage('en'));
    ok(await s.page.locator(BOX).getByRole('button', { name: 'Allow and show' }).isVisible());
    await s.context.close();
  });

  it('cover iframes added later and leave with iframes that are removed', async () => {
    const s = await site(html(ON, ''));
    await s.act('rejectAll');
    await s.page.evaluate(() => { document.body.insertAdjacentHTML('beforeend', '<div id="wrap"><iframe data-consent="ads" data-src="/embed.html"></iframe></div>'); });
    await s.page.locator(BOX).waitFor();
    await s.page.evaluate(() => document.querySelector('iframe').remove());
    await s.page.locator(BOX).waitFor({ state: 'detached', timeout: 3000 });
    equal(embedLoads(s), 0);
    await s.context.close();
  });

  it('leave an iframe the page had hidden itself hidden', async () => {
    const s = await site(html(ON, '<iframe hidden data-consent="ads" data-src="/embed.html"></iframe>'));
    await s.act('acceptAll');
    await s.settle();
    equal(await s.page.locator(BOX).count(), 0);
    equal(await s.page.locator('iframe').getAttribute('hidden'), '');
    await s.context.close();
  });

  it('are removed by destroy(), which also shows the iframe again', async () => {
    const s = await site(html(ON, FRAME));
    await s.page.evaluate(() => ConsentKit.destroy());
    equal(await s.page.locator(BOX).count(), 0);
    equal(await s.page.locator('iframe').getAttribute('hidden'), null);
    equal(embedLoads(s), 0);
    await s.context.close();
  });

  it('follow a choice made in another tab', async () => {
    const s = await site(html(ON, FRAME), TALL);
    const other = await s.open();
    await other.locator(BOX).waitFor();
    await s.page.locator(BOX).getByRole('button').click();
    await other.locator(BOX).waitFor({ state: 'detached', timeout: 3000 });
    await other.frameLocator('iframe').locator('body').waitFor();
    await s.context.close();
  });

  it('work under a strict content security policy', async () => {
    const page = html(ON, FRAME).replace(/<script>/g, '<script nonce="abc">');
    const s = await site(page, { headers: { 'content-security-policy': "default-src 'self'; script-src 'self' 'nonce-abc'; style-src 'self'" } });
    const look = await s.page.locator(BOX).evaluate((n) => { const p = n.shadowRoot.querySelector('.embed'); const c = getComputedStyle(p); return [c.display, c.borderTopStyle, getComputedStyle(n).display]; });
    deepEqual(look, ['flex', 'solid', 'block']);
    deepEqual(s.errors, []);
    await s.context.close();
  });

  it('treat the iframe title and purpose names as text', async () => {
    const c = structuredClone(ON);
    c.purposes[2].name = '<img src=x onerror="log.push(1)">';
    const s = await site(html(c, '<iframe data-consent="ads" data-src="/embed.html" title="&lt;img src=x onerror=&quot;log.push(2)&quot;&gt;"></iframe>'));
    await s.settle();
    equal(await s.page.locator(BOX + ' img').count(), 0);
    deepEqual(await s.log(), []);
    await s.context.close();
  });
});
