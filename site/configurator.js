const $ = (id) => document.getElementById(id);
const form = $('form');
const GOOGLE = ['analytics_storage', 'ad_storage', 'ad_user_data', 'ad_personalization', 'functionality_storage', 'personalization_storage'];
let lang = 'en';
let timer;

const model = {
  mode: 'dpdp', layout: 'full', language: 'auto', noticeVersion: '1', position: 'bottom',
  accent: '#0b5d4b', background: '#ffffff', text: '#1a1a1a',
  contactName: 'Privacy desk', contactEmail: 'privacy@example.com', rights: '/data-rights', complaint: '/complaints', privacy: '/privacy',
  expiresDays: 365, reload: 'ask', reopenButton: true, googleConsentMode: false, placeholders: false,
  title: { en: '', hi: '' }, intro: { en: '', hi: '' },
  purposes: [
    {
      id: 'necessary', required: true, name: { en: 'Running this site', hi: 'साइट चलाना' },
      description: { en: 'Keeps you signed in and remembers your cart.', hi: 'आपको साइन इन रखता है और आपका कार्ट याद रखता है।' },
      data: { en: 'Session ID, cart contents', hi: 'सत्र आईडी, कार्ट की सामग्री' }, recipients: { en: '', hi: '' }, retention: { en: 'Until you close the browser', hi: 'ब्राउज़र बंद करने तक' }, cookies: '', google: []
    },
    {
      id: 'analytics', required: false, name: { en: 'Visit statistics', hi: 'विज़िट के आँकड़े' },
      description: { en: 'Shows us which pages are used, so we can improve them.', hi: 'हमें बताता है कि कौन से पेज देखे जाते हैं, ताकि हम उन्हें बेहतर बना सकें।' },
      data: { en: 'Pages viewed, device type, approximate location', hi: 'देखे गए पेज, डिवाइस का प्रकार, अनुमानित स्थान' }, recipients: { en: 'Our analytics provider', hi: 'हमारा एनालिटिक्स प्रदाता' }, retention: { en: '14 months', hi: '14 महीने' }, cookies: '_ga*', google: ['analytics_storage']
    },
    {
      id: 'ads', required: false, name: { en: 'Advertising', hi: 'विज्ञापन' },
      description: { en: 'Measures our ads and shows you ads based on your visits.', hi: 'हमारे विज्ञापनों को मापता है और आपकी विज़िट के आधार पर विज्ञापन दिखाता है।' },
      data: { en: 'Pages viewed, ad clicks, advertising ID', hi: 'देखे गए पेज, विज्ञापन क्लिक, विज्ञापन आईडी' }, recipients: { en: 'Our advertising partners', hi: 'हमारे विज्ञापन भागीदार' }, retention: { en: '90 days', hi: '90 दिन' }, cookies: '_gcl*, _fbp', google: ['ad_storage', 'ad_user_data', 'ad_personalization']
    }
  ]
};

const words = (s) => s.split(',').map((x) => x.trim()).filter(Boolean);
const both = (v, f = (x) => x) => {
  const out = {};
  for (const k of ['en', 'hi']) if (v[k].trim()) out[k] = f(v[k].trim());
  return Object.keys(out).length ? out : undefined;
};
const clean = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== '' && v !== false && !(Array.isArray(v) && !v.length)));

function config() {
  const m = model;
  const introKey = m.mode === 'gdpr' ? 'introGdpr' : 'intro';
  const text = clean({ title: both(m.title), [introKey]: both(m.intro) });
  return {
    mode: m.mode, noticeVersion: m.noticeVersion || '1', language: m.language, position: m.position, layout: m.layout,
    expiresDays: Math.max(0, Number(m.expiresDays) || 0), reload: m.reload, reopenButton: m.reopenButton, googleConsentMode: m.googleConsentMode, ...(m.placeholders ? { placeholders: true } : {}),
    theme: { accent: m.accent, background: m.background, text: m.text },
    contact: clean({ name: m.contactName, email: m.contactEmail }),
    links: clean({ rights: m.rights, complaint: m.complaint, privacy: m.privacy }),
    ...(Object.keys(text).length ? { text } : {}),
    purposes: m.purposes.map((p) => clean({
      id: p.id, required: p.required, name: both(p.name), description: both(p.description), data: both(p.data, words),
      recipients: both(p.recipients), retention: both(p.retention), cookies: words(p.cookies), google: m.googleConsentMode ? p.google : []
    }))
  };
}

function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a, b) {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

function el(tag, props = {}, ...kids) {
  const n = Object.assign(document.createElement(tag), props);
  n.append(...kids);
  return n;
}

function drawPurposes() {
  const box = $('purposes');
  box.replaceChildren(...model.purposes.map((p, i) => {
    const field = (label, get, set, area) => {
      const input = el(area ? 'textarea' : 'input', { value: get() });
      input.addEventListener('input', () => { set(input.value); update(); });
      return el('label', { className: 'f' }, el('span', {}, label), input);
    };
    const local = (label, key, area) => field(label, () => p[key][lang], (v) => { p[key][lang] = v; }, area);
    const tick = (label, on, set) => {
      const input = el('input', { type: 'checkbox', checked: on });
      input.addEventListener('change', () => { set(input.checked); update(); });
      return el('label', { className: 'tick' }, input, label);
    };
    const remove = el('button', { type: 'button' }, 'Remove');
    remove.setAttribute('aria-label', `Remove ${p.name.en || p.id}`);
    remove.onclick = () => { model.purposes.splice(i, 1); drawPurposes(); update(); $('add').focus(); };
    const group = el('div', { className: 'purpose' },
      el('div', { className: 'grid' },
        field('ID used in script tags', () => p.id, (v) => { p.id = v.trim(); }),
        local('Name', 'name')),
      el('div', { className: 'grid' }, local('What it is for', 'description', true), local('Personal data, separated by commas', 'data', true)),
      el('div', { className: 'grid' }, local('Shared with', 'recipients'), local('Kept for', 'retention'),
        field('Cookies to clear, separated by commas', () => p.cookies, (v) => { p.cookies = v; })),
      ...(model.googleConsentMode ? [el('div', { className: 'grid' }, ...GOOGLE.map((g) => tick(g, p.google.includes(g), (on) => {
        p.google = on ? [...p.google, g] : p.google.filter((x) => x !== g);
      })))] : []),
      el('div', { className: 'bar' }, tick('Needed for the site to work, always on', p.required, (v) => { p.required = v; }), remove));
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', p.name.en || p.id);
    return group;
  }));
}

function drawText() {
  for (const k of ['title', 'intro']) { $('t-' + k).value = model[k][lang]; $('t-' + k).lang = lang; }
}

function send(reset) {
  $('preview').contentWindow.postMessage({ config: config(), reset }, location.origin);
}

function update() {
  const c = config();
  const json = JSON.stringify(c, null, 2).replace(/</g, '\\u003c');
  $('code').textContent = `<script>\nwindow.consentKitConfig = ${json};\n</script>\n<script src="/consent-kit.min.js"></script>`;
  const first = c.purposes.find((p) => !p.required) || { id: 'analytics' };
  $('tags').textContent = `<!-- A script file -->\n<script type="text/plain" data-consent="${first.id}" data-src="https://example.com/tag.js"></script>\n\n<!-- Inline code -->\n<script type="text/plain" data-consent="${first.id}">\n  // your code\n</script>\n\n<!-- An embed -->\n<iframe data-consent="${first.id}" data-src="https://example.com/embed" title="Video"></iframe>\n\n<!-- A footer link that opens the settings -->\n<a href="#" data-consent-open>Privacy choices</a>`;
  const missing = ConsentKit.check(c);
  const button = Math.max(contrast(model.accent, '#ffffff'), contrast(model.accent, '#000000'));
  if (contrast(model.text, model.background) < 4.5) missing.push('Text and background colours are too close. Aim for a contrast of 4.5 to 1.');
  if (button < 4.5 || contrast(model.accent, model.background) < 3) missing.push('The buttons do not stand out enough from the background.');
  if (c.purposes.some((p) => p.name && p.name.en && !p.name.hi)) missing.push('Some purposes have no Hindi text.');
  $('checkbox-out').replaceChildren(missing.length
    ? el('ul', { id: 'checks' }, ...missing.map((m) => el('li', {}, m)))
    : el('p', { className: 'ok' }, 'Every field this tool checks is filled in. Whether the content is right is for you to judge.'));
  clearTimeout(timer);
  timer = setTimeout(() => send(true), 200);
}

for (const input of form.elements) {
  if (!input.name) continue;
  if (input.type === 'checkbox') input.checked = model[input.name];
  else input.value = model[input.name];
  input.addEventListener('input', () => {
    model[input.name] = input.type === 'checkbox' ? input.checked : input.value;
    if (input.name === 'googleConsentMode') drawPurposes();
    if (input.name === 'mode') form.elements.layout.value = model.layout = input.value === 'gdpr' ? 'compact' : 'full';
    update();
  });
}
for (const k of ['title', 'intro']) $('t-' + k).addEventListener('input', (e) => { model[k][lang] = e.target.value; update(); });
$('textlang').onchange = (e) => { lang = e.target.value; drawText(); drawPurposes(); };
$('add').onclick = () => {
  let n = model.purposes.length + 1;
  while (model.purposes.some((p) => p.id === 'purpose-' + n)) n++;
  const blank = () => ({ en: '', hi: '' });
  model.purposes.push({ id: 'purpose-' + n, required: false, name: { en: 'New purpose', hi: '' }, description: blank(), data: blank(), recipients: blank(), retention: blank(), cookies: '', google: [] });
  drawPurposes(); update();
  $('purposes').lastElementChild.querySelector('input').focus();
};
function width(phone) {
  document.querySelector('.stage').classList.toggle('phone', phone);
  $('phone').setAttribute('aria-pressed', phone);
  $('wide').setAttribute('aria-pressed', !phone);
}
$('phone').onclick = () => width(true);
$('wide').onclick = () => width(false);
$('again').onclick = () => send(true);
document.querySelectorAll('[data-copy]').forEach((b) => {
  b.onclick = async () => {
    try { await navigator.clipboard.writeText($(b.dataset.copy).textContent); $('copied').textContent = 'Copied.'; }
    catch (e) { getSelection().selectAllChildren($(b.dataset.copy)); $('copied').textContent = 'Could not copy. The text is selected, so you can copy it yourself.'; }
  };
});
addEventListener('message', (e) => { if (e.origin === location.origin && e.data === 'preview-ready') send(true); });

drawText();
drawPurposes();
update();
