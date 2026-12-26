import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, close, site, html, CONFIG, SCRIPTS } from './helpers.mjs';

before(launch);
after(close);

const GOOGLE = { ...CONFIG, googleConsentMode: true };
const purpose = (change) => (c) => { Object.assign(c.purposes[1], change); };
// [what changes, edit, asks with 'purposes', asks with 'version', starting config]
const CASES = [
  ['nothing', () => {}, false, false],
  ['noticeVersion', (c) => { c.noticeVersion = '2'; }, true, true],
  ['mode', (c) => { c.mode = 'gdpr'; }, true, true],
  ['a purpose added', (c) => { c.purposes.push({ id: 'chat', name: 'Chat', description: 'Chat.', data: ['Messages'] }); }, true, true],
  ['a purpose removed', (c) => { c.purposes.pop(); }, true, true],
  ['a purpose moved', (c) => { c.purposes.reverse(); }, true, true],
  ['id', purpose({ id: 'stats' }), true, true],
  ['required', purpose({ required: true }), true, true],
  ['name', purpose({ name: 'Counting' }), true, false],
  ['name in Hindi only', purpose({ name: { en: 'Visit statistics', hi: 'आँकड़े' } }), true, false],
  ['description', purpose({ description: 'Counts more.' }), true, false],
  ['data', purpose({ data: ['Pages viewed', 'Location'] }), true, false],
  ['recipients', purpose({ recipients: 'A partner' }), true, false],
  ['retention', purpose({ retention: '2 years' }), true, false],
  ['cookies', purpose({ cookies: ['_stat*', '_new'] }), false, false],
  ['storage', purpose({ storage: ['another'] }), false, false],
  ['text, contact, links, theme and languages', (c) => {
    Object.assign(c, { text: { title: 'Hi' }, contact: { email: 'new@shop.test' }, links: {}, theme: { accent: '#222222' }, languages: { ta: { name: 'தமிழ்' } } });
  }, false, false],
  ['google while the mapping is off', purpose({ google: ['analytics_storage', 'ad_storage'] }), false, false],
  ['a google signal added', purpose({ google: ['analytics_storage', 'ad_storage'] }), true, true, GOOGLE],
  ['a google signal removed', purpose({ google: [] }), true, true, GOOGLE],
  ['an unknown google signal added', purpose({ google: ['analytics_storage', 'made_up'] }), false, false, GOOGLE],
  ['google signals reordered', (c) => { c.purposes[2].google.reverse(); }, false, false, GOOGLE],
  ['googleConsentMode switched on', (c) => { c.googleConsentMode = true; }, true, true],
  ['googleConsentMode switched off', (c) => { c.googleConsentMode = false; }, true, true, GOOGLE]
];

describe('asking again', { concurrency: 4 }, () => {
  for (const [name, edit, byPurpose, byVersion, base = CONFIG] of CASES) {
    for (const [repromptOn, expected] of [['purposes', byPurpose], ['version', byVersion]]) {
      it(`${expected ? 'asks' : 'does not ask'} after a change to ${name} (${repromptOn})`, async () => {
        const start = { ...structuredClone(base), repromptOn };
        const next = structuredClone(start);
        edit(next);
        const s = await site(html(start, SCRIPTS));
        await s.act('acceptAll');
        s.setContent(html(next, SCRIPTS));
        await s.reload();
        assert.equal(await s.page.locator('dialog').count(), expected ? 1 : 0);
        const state = await s.page.evaluate(() => [ConsentKit.getRecord() !== null, ConsentKit.hasConsent('ads')]);
        if (expected) {
          await s.settle();
          assert.deepEqual(state, [false, false]);
          const ran = await s.log();
          assert.ok(!ran.includes('/ads.js') && !ran.includes('both'), 'an optional script ran');
          const calls = await s.page.evaluate(() => (window.dataLayer || []).map((a) => a[1]));
          assert.ok(!calls.includes('update'), 'a Google signal was granted under the old consent');
        } else assert.equal(state[0], true);
        await s.context.close();
      });
    }
  }

  it('keeps records made by 0.1.0 on sites without Google signals', async () => {
    const s = await site(html({ purposes: [{ id: 'a', name: 'A', description: 'B', data: ['C'] }] }, ''));
    await s.act('acceptAll');
    assert.equal(await s.page.evaluate(() => ConsentKit.getRecord().fingerprint), 'd685e3ca');
    await s.context.close();
  });
});
