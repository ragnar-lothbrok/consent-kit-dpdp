import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { launch, close, site, html, CONFIG, SCRIPTS } from './helpers.mjs';

const { deepEqual, equal, ok } = assert;
const clone = (v) => JSON.parse(JSON.stringify(v));
const RAN_ALL = ['analytics-inline', '/analytics.js', 'after-external', '/ads.js', 'both'];
const third = (s) => s.requests.filter((r) => /analytics|ads|embed/.test(r));

before(launch);
after(close);

describe('consent-kit', { concurrency: 4 }, () => {
  it('runs and requests nothing before a choice', async () => {
    const s = await site();
    await s.settle();
    deepEqual(await s.log(), []);
    deepEqual(third(s), []);
    equal(await s.page.evaluate(() => localStorage.length), 0);
    deepEqual([...new Set(s.requests)].filter((r) => r !== '/favicon.ico').sort(), ['/', '/kit.js']);
    deepEqual(s.errors, []);
    await s.context.close();
  });

  it('runs nothing after rejection, including after a reload', async () => {
    const s = await site();
    await s.act('rejectAll');
    await s.settle();
    deepEqual(await s.log(), []);
    await s.reload();
    await s.settle();
    deepEqual(await s.log(), []);
    deepEqual(third(s), []);
    equal(await s.page.locator('dialog').count(), 0);
    await s.context.close();
  });

  it('runs everything once and in page order after acceptance', async () => {
    const s = await site();
    await s.act('acceptAll');
    await s.page.waitForFunction(() => window.log.includes('both'));
    deepEqual(await s.log(), RAN_ALL);
    ok(s.requests.includes('/embed.html'));
    await s.reload();
    await s.page.waitForFunction(() => window.log.includes('both'));
    deepEqual(await s.log(), RAN_ALL);
    deepEqual(s.errors, []);
    await s.context.close();
  });

  it('runs only the purposes that were ticked', async () => {
    const s = await site();
    await s.page.getByLabel('Visit statistics').check();
    await s.act('save');
    await s.page.waitForFunction(() => window.log.includes('after-external'));
    await s.settle();
    deepEqual(await s.log(), RAN_ALL.slice(0, 3));
    ok(!s.requests.includes('/ads.js') && !s.requests.includes('/embed.html'));
    await s.context.close();
  });

  it('leaves optional purposes unticked and gives accept and reject the same look', async () => {
    const s = await site();
    deepEqual(await s.page.locator('dialog input').evaluateAll((n) => n.map((x) => [x.checked, x.disabled])),
      [[true, true], [false, false], [false, false]]);
    const look = (a) => s.page.locator(`[data-action=${a}]`).evaluate((n) => {
      const c = getComputedStyle(n); const b = n.getBoundingClientRect();
      return [c.backgroundColor, c.color, c.fontSize, c.fontWeight, c.borderColor, Math.round(b.width), Math.round(b.height)];
    });
    deepEqual(await look('acceptAll'), await look('rejectAll'));
    await s.context.close();
  });

  it('withdraws, clears listed cookies and storage, and offers a reload', async () => {
    const s = await site();
    await s.act('acceptAll');
    await s.page.waitForFunction(() => window.log.includes('both'));
    await s.page.evaluate(() => {
      document.cookie = '_stat_1=a; path=/'; document.cookie = '_stat_2=b; path=/; domain=shop.test';
      document.cookie = '_ad=c; path=/'; document.cookie = 'cart=keep; path=/';
      localStorage.setItem('stat_id', '1'); localStorage.setItem('other', '1');
    });
    await s.page.getByRole('button', { name: 'Privacy choices' }).click();
    await s.act('withdrawAll');
    equal(await s.page.evaluate(() => document.cookie), 'cart=keep');
    deepEqual(await s.page.evaluate(() => [localStorage.getItem('stat_id'), localStorage.getItem('other')]), [null, '1']);
    equal(await s.page.locator('iframe').getAttribute('src'), null);
    ok((await s.page.evaluate(() => events)).includes('withdraw'));
    deepEqual(await s.page.evaluate(() => ConsentKit.getRecord().withdrawn), ['analytics', 'ads']);
    await Promise.all([s.page.waitForEvent('load'), s.act('reloadNow')]);
    await s.settle();
    deepEqual(await s.log(), []);
    equal(await s.page.locator('dialog').count(), 0);
    await s.context.close();
  });

  it('withdraws one purpose and keeps the other', async () => {
    const s = await site();
    await s.act('acceptAll');
    await s.page.waitForFunction(() => window.log.includes('both'));
    await s.page.evaluate(() => ConsentKit.withdraw('ads'));
    await s.reload();
    await s.page.waitForFunction(() => window.log.includes('after-external'));
    await s.settle();
    deepEqual(await s.log(), RAN_ALL.slice(0, 3));
    await s.context.close();
  });

  it('stops scripts still waiting in line when consent is withdrawn', async () => {
    const s = await site(html({ ...CONFIG, reload: 'never' }, `
      <script type="text/plain" data-consent="analytics" data-src="/slow.js"></script>
      <script type="text/plain" data-consent="analytics">log.push('late')</script>`));
    let release;
    const gate = new Promise((r) => { release = r; });
    await s.context.route('**/slow.js', async (r) => { await gate; await r.fulfill({ contentType: 'text/javascript', body: 'log.push("slow")' }); });
    await s.act('acceptAll');
    await s.page.evaluate(() => ConsentKit.withdraw());
    release();
    await s.page.waitForFunction(() => window.log.includes('slow'));
    await s.settle();
    deepEqual(await s.log(), ['slow']);
    await s.context.close();
  });

  it('asks again and blocks again when a purpose changes, and keeps the history', async () => {
    const s = await site();
    await s.act('acceptAll');
    await s.page.waitForFunction(() => window.log.includes('both'));
    const old = await s.page.evaluate(() => ConsentKit.getRecord());
    const next = clone(CONFIG);
    next.purposes[1].data.push('Approximate location');
    s.setContent(html(next));
    s.requests.length = 0;
    await s.reload();
    await s.settle();
    deepEqual(await s.log(), []);
    deepEqual(third(s), []);
    equal(await s.page.locator('dialog.bottom').count(), 1);
    deepEqual(await s.page.locator('dialog input:not(:disabled)').evaluateAll((n) => n.map((x) => x.checked)), [false, false]);
    await s.act('rejectAll');
    const now = await s.page.evaluate(() => ConsentKit.getRecord());
    equal(now.history[0].id, old.id);
    ok(now.fingerprint !== old.fingerprint);
    await s.context.close();
  });

  it('asks again for a new notice version, an expired record or a damaged record', async () => {
    const s = await site();
    const asks = () => s.page.locator('dialog.bottom').count();
    await s.act('acceptAll');
    s.setContent(html({ ...CONFIG, noticeVersion: '2' }));
    await s.reload();
    equal(await asks(), 1);
    await s.act('acceptAll');
    await s.reload();
    equal(await asks(), 0);
    await s.page.evaluate(() => {
      const r = JSON.parse(localStorage['consent-kit']); r.timestamp = '2020-01-01T00:00:00Z'; localStorage['consent-kit'] = JSON.stringify(r);
    });
    await s.reload();
    equal(await asks(), 1);
    for (const bad of ['{oops', 'null', '[]', '{"purposes":{"ads":true}}']) {
      await s.page.evaluate((b) => { localStorage['consent-kit'] = b; }, bad);
      await s.reload();
      await s.settle();
      equal(await asks(), 1, bad);
      deepEqual(await s.log(), [], bad);
    }
    await s.context.close();
  });

  it('with repromptOn "version", ignores wording but not a new purpose', async () => {
    const base = { ...clone(CONFIG), repromptOn: 'version' };
    const s = await site(html(base));
    await s.act('acceptAll');
    const wording = clone(base); wording.purposes[1].description = 'Counts visits to pages.';
    s.setContent(html(wording));
    await s.reload();
    equal(await s.page.locator('dialog').count(), 0);
    wording.purposes.push({ id: 'chat', name: 'Chat', description: 'Support chat.', data: ['Messages'] });
    s.setContent(html(wording));
    await s.reload();
    equal(await s.page.locator('dialog').count(), 1);
    await s.context.close();
  });

  it('blocks scripts added later until their purpose is allowed', async () => {
    const s = await site(html(CONFIG, ''));
    const add = (id) => s.page.evaluate((p) => {
      const n = document.createElement('script'); n.type = 'text/plain'; n.dataset.consent = p; n.text = `log.push('late-${p}')`;
      document.body.append(n);
    }, id);
    await add('analytics');
    await s.settle();
    deepEqual(await s.log(), []);
    await s.act('acceptAll');
    await s.page.waitForFunction(() => log.length === 1);
    await add('ads');
    await s.page.waitForFunction(() => log.length === 2);
    await add('typo');
    await s.settle();
    deepEqual(await s.log(), ['late-analytics', 'late-ads']);
    await s.context.close();
  });

  it('follows a withdrawal made in another tab', async () => {
    const s = await site();
    await s.act('acceptAll');
    const other = await s.open();
    await other.waitForFunction(() => window.log.includes('both'));
    await s.page.evaluate(() => ConsentKit.withdraw());
    await other.waitForFunction(() => !ConsentKit.hasConsent('ads'));
    await other.locator('[data-action=reloadNow]').waitFor();
    await s.context.close();
  });

  it('exports the record with the notice text', async () => {
    const s = await site();
    await s.act('acceptAll');
    await s.page.locator('#footer').click();
    const [file] = await Promise.all([s.page.waitForEvent('download'), s.act('download')]);
    const data = JSON.parse(await readFile(await file.path(), 'utf8'));
    equal(data.record.action, 'accept_all');
    deepEqual(data.record.purposes, { necessary: true, analytics: true, ads: true });
    equal(data.record.fingerprint, data.notice.fingerprint);
    equal(data.notice.purposes[1].data, 'Pages viewed');
    ok(!Number.isNaN(Date.parse(data.record.timestamp)));
    await s.context.close();
  });

  it('sends Google consent defaults first and updates after', async () => {
    const s = await site(html({ ...CONFIG, googleConsentMode: true }));
    const calls = () => s.page.evaluate(() => dataLayer.map((a) => [...a]));
    let c = await calls();
    equal(c.length, 1);
    deepEqual(c[0].slice(0, 2), ['consent', 'default']);
    ok(['ad_storage', 'ad_user_data', 'ad_personalization', 'analytics_storage'].every((k) => c[0][2][k] === 'denied'));
    await s.page.getByLabel('Visit statistics').check();
    await s.act('save');
    c = await calls();
    equal(c[1][1], 'update');
    equal(c[1][2].analytics_storage, 'granted');
    equal(c[1][2].ad_storage, 'denied');
    await s.reload();
    deepEqual((await calls()).map((x) => x[1]), ['default', 'update']);
    await s.context.close();
  });

  it('can be used with a keyboard and returns focus', async () => {
    const s = await site();
    const { page } = s;
    const active = () => page.evaluate(() => {
      const a = document.activeElement; const n = a.shadowRoot ? a.shadowRoot.activeElement : a;
      return n && (n.dataset.action || n.id || n.tagName);
    });
    equal(await active(), 'BODY'); // the first prompt does not take focus
    await page.keyboard.press('Tab'); // language picker comes first in the page
    equal(await active(), 'SELECT');
    await page.locator('[data-action=rejectAll]').focus();
    await page.keyboard.press('Enter');
    equal(await page.locator('dialog').count(), 0);
    await page.locator('#footer').focus();
    await page.keyboard.press('Enter');
    equal(await active(), 'ck-title');
    for (let i = 0; i < 14; i++) { // focus stays out of the page behind
      await page.keyboard.press('Tab');
      ok(!['host-button', 'footer'].includes(await active()));
    }
    await page.keyboard.press('Escape');
    await page.locator('dialog').waitFor({ state: 'detached', timeout: 3000 });
    equal(await active(), 'footer');
    await s.context.close();
  });

  it('gives every control a name and links each purpose to its details', async () => {
    const s = await site();
    const tree = await s.page.locator('dialog').ariaSnapshot();
    ok(/dialog "Your privacy choices"/.test(tree), tree);
    for (const name of ['Accept all', 'Reject all', 'Save my choices']) ok(tree.includes(`button "${name}"`), name);
    ok(tree.includes('checkbox "Visit statistics"'));
    const box = s.page.getByLabel('Advertising');
    ok((await box.evaluate((n) => n.getRootNode().getElementById(n.getAttribute('aria-describedby')).textContent)).includes('Ad clicks'));
    await s.context.close();
  });

  it('does not animate when reduced motion is requested', async () => {
    const anim = (s) => s.page.locator('dialog').evaluate((n) => getComputedStyle(n).animationName);
    const [a, b] = await Promise.all([site(html(), { reducedMotion: 'reduce' }), site()]);
    equal(await anim(a), 'none');
    equal(await anim(b), 'ck');
    await Promise.all([a.context.close(), b.context.close()]);
  });

  it('switches to Hindi, keeps ticks, and records the language', async () => {
    const s = await site();
    await s.page.getByLabel('Advertising').check();
    await s.page.locator('dialog select').selectOption('hi');
    equal(await s.page.locator('dialog h2').textContent(), 'आपकी गोपनीयता के विकल्प');
    ok((await s.page.locator('dialog').textContent()).includes('विज़िट के आँकड़े'));
    equal(await s.page.locator('.root').getAttribute('lang'), 'hi');
    ok(await s.page.getByLabel('Advertising').isChecked());
    await s.act('save');
    equal(await s.page.evaluate(() => ConsentKit.getRecord().language), 'hi');
    await s.context.close();
  });

  it('accepts another language from the config', async () => {
    const s = await site(html({ ...CONFIG, language: 'ur', languages: { ur: { name: 'اردو', dir: 'rtl', title: 'آپ کے انتخاب' } } }));
    equal(await s.page.locator('dialog h2').textContent(), 'آپ کے انتخاب');
    equal(await s.page.locator('.root').getAttribute('dir'), 'rtl');
    equal(await s.page.locator('[data-action=acceptAll]').textContent(), 'Accept all'); // falls back to English
    await s.context.close();
  });

  it('GDPR mode starts short, opens to purposes, and names the right authority', async () => {
    const s = await site(html({ ...CONFIG, mode: 'gdpr' }));
    equal(await s.page.locator('dialog input').count(), 0);
    ok(await s.page.locator('[data-action=rejectAll]').isVisible());
    ok((await s.page.locator('dialog').textContent()).includes('data protection authority'));
    await s.act('choose');
    equal(await s.page.locator('dialog input').count(), 3);
    await s.act('save');
    await s.settle();
    deepEqual(await s.log(), []);
    await s.context.close();
  });

  it('works under a strict content security policy with nonces', async () => {
    const page = html(CONFIG, '<script nonce="abc" type="text/plain" data-consent="ads">log.push("nonce")</script>')
      .replace(/<script>/g, '<script nonce="abc">');
    const s = await site(page, { headers: { 'content-security-policy': "default-src 'self'; script-src 'self' 'nonce-abc'; style-src 'self'" } });
    equal(await s.page.locator('dialog').evaluate((n) => getComputedStyle(n).position), 'fixed');
    await s.act('acceptAll');
    await s.page.waitForFunction(() => log.length === 1);
    deepEqual(s.errors, []);
    await s.context.close();
  });

  it('treats config text as text and drops script links', async () => {
    const c = clone(CONFIG);
    c.purposes[1].name = '<img src=x onerror="log.push(1)">';
    c.links.privacy = 'javascript:log.push(2)';
    const s = await site(html(c));
    await s.settle();
    equal(await s.page.locator('dialog img').count(), 0);
    equal(await s.page.locator('dialog a[href^="javascript"]').count(), 0);
    deepEqual(await s.log(), []);
    await s.context.close();
  });

  it('still applies a choice when storage is not available', async () => {
    const head = '<script>Storage.prototype.setItem=()=>{throw new Error("full")}</script>';
    const s = await site(html(CONFIG, SCRIPTS, head));
    await s.act('acceptAll');
    await s.page.waitForFunction(() => window.log.includes('both'));
    await s.context.close();
  });

  it('fits a small phone screen with the buttons in view', async () => {
    const s = await site(html(), { viewport: { width: 320, height: 568 }, reducedMotion: 'reduce' });
    for (const a of ['acceptAll', 'rejectAll', 'save']) {
      const b = await s.page.locator(`[data-action=${a}]`).boundingBox();
      ok(b.x >= 0 && b.x + b.width <= 320 && b.y + b.height <= 568 && b.height >= 44, a);
    }
    equal(await s.page.evaluate(() => document.documentElement.scrollWidth), 320);
    await s.context.close();
  });

  it('withdraws in two clicks: open the settings, then Withdraw all', async () => {
    const s = await site();
    await s.act('acceptAll');
    await s.page.getByRole('button', { name: 'Privacy choices' }).click();
    await s.act('withdrawAll');
    equal(await s.page.evaluate(() => ConsentKit.hasConsent('analytics')), false);
    equal(await s.page.evaluate(() => ConsentKit.getRecord().action), 'withdraw');
    await s.context.close();
  });

  it('check() reports what a notice is missing', async () => {
    const s = await site();
    const out = await s.page.evaluate((c) => [ConsentKit.check(c), ConsentKit.check({ purposes: [{ id: 'a b' }, { id: 'x', description: { en: '' }, data: [] }] })], CONFIG);
    deepEqual(out[0], []);
    equal(out[1].length, 8);
    await s.context.close();
  });
});

describe('locales', () => {
  it('Hindi has every English key and is marked as not reviewed', async () => {
    const [en, hi] = await Promise.all(['en', 'hi'].map(async (c) => JSON.parse(await readFile(`locales/${c}.json`, 'utf8'))));
    deepEqual(Object.keys(hi).sort(), Object.keys(en).sort());
    equal(hi.reviewed, false);
    ok(Object.values(hi).every((v) => v !== ''));
    ok(hi.withdrawInfo.includes('{reopen}'));
  });
});
