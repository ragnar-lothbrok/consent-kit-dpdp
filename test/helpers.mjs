import { chromium } from 'playwright-core';
import { readFile } from 'node:fs/promises';

export const ORIGIN = 'http://www.shop.test';
const kit = await readFile('dist/consent-kit.min.js', 'utf8');

export const CONFIG = {
  language: 'en',
  links: { rights: '/rights', complaint: '/complain', privacy: '/privacy' },
  contact: { name: 'Data desk', email: 'privacy@shop.test' },
  purposes: [
    { id: 'necessary', required: true, name: 'Running the site', description: 'Keeps your cart.', data: ['Session ID'] },
    { id: 'analytics', name: { en: 'Visit statistics', hi: 'विज़िट के आँकड़े' }, description: 'Counts visits.', data: ['Pages viewed'], cookies: ['_stat*'], storage: ['stat_id'], google: ['analytics_storage'] },
    { id: 'ads', name: 'Advertising', description: 'Measures ads.', data: ['Ad clicks'], cookies: ['_ad'], google: ['ad_storage', 'ad_user_data', 'ad_personalization'] }
  ]
};

export const SCRIPTS = `
<script type="text/plain" data-consent="analytics">window.log.push('analytics-inline')</script>
<script type="text/plain" data-consent="analytics" data-src="/analytics.js"></script>
<script type="text/plain" data-consent="analytics">window.log.push('after-external')</script>
<script type="text/plain" data-consent="ads" src="/ads.js"></script>
<script type="text/plain" data-consent="analytics ads">window.log.push('both')</script>
<iframe data-consent="ads" data-src="/embed.html" title="embed"></iframe>`;

export function html(config = CONFIG, body = SCRIPTS, head = '') {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>t</title>${head}
<script>window.log=[];window.events=[];
['change','withdraw','prompt','ready'].forEach(n=>document.addEventListener('consentkit:'+n,e=>events.push(n)));
window.consentKitConfig=${JSON.stringify(config)}</script><script src="/kit.js"></script></head>
<body><h1>Shop</h1><button id="host-button">Host</button><a href="#" data-consent-open id="footer">Privacy</a>${body}</body></html>`;
}

let browser;
export async function launch() {
  browser = await chromium.launch(process.env.CHROME_PATH
    ? { executablePath: process.env.CHROME_PATH }
    : { channel: 'chrome' });
}
export const close = () => browser.close();

// Opens a page on a made-up site. Every request is answered here, so the
// tests need no network, and every request is recorded.
export async function site(content = html(), options = {}) {
  const context = await browser.newContext({ viewport: { width: 1000, height: 800 }, ...options });
  const requests = [];
  const errors = [];
  const files = { '/': content };
  await context.route('**/*', (route) => {
    const url = new URL(route.request().url());
    requests.push(url.origin === ORIGIN ? url.pathname : url.href);
    if (url.pathname === '/kit.js') return route.fulfill({ contentType: 'text/javascript', body: kit });
    if (url.pathname.endsWith('.js')) return route.fulfill({ contentType: 'text/javascript', body: `window.log.push('${url.pathname}')` });
    if (url.pathname.startsWith('/embed')) return route.fulfill({ contentType: 'text/html', body: '<p>embed</p>' });
    return route.fulfill({ contentType: 'text/html', body: files['/'], headers: options.headers || {} });
  });
  const open = async () => {
    const page = await context.newPage();
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(ORIGIN + '/');
    await page.waitForFunction(() => window.events.includes('ready'));
    return page;
  };
  const page = await open();
  return {
    page, context, requests, errors, open,
    setContent: (c) => { files['/'] = c; },
    act: (name) => page.locator(`[data-action=${name}]`).click(),
    log: () => page.evaluate(() => window.log),
    settle: () => page.waitForTimeout(150),
    reload: async () => { await page.reload(); await page.waitForFunction(() => window.events.includes('ready')); }
  };
}
