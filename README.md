# consent-kit-dpdp

A consent banner you host yourself, written with India's Digital Personal Data Protection (DPDP) Act in mind. It also has a GDPR-style mode.

It is one script and a config object. It has no dependencies, needs no server and makes no requests of its own. The minified file is 22 KB, or 9 KB gzipped.

**[Set up your banner](https://ragnar-lothbrok.github.io/consent-kit-dpdp/)** · **[Try the demo](https://ragnar-lothbrok.github.io/consent-kit-dpdp/demo.html)**

> **This is not legal advice.** Adding this script does not make a site meet the DPDP Act or the GDPR. It handles one part, asking for consent in the browser and acting on the answer. Read [what it does not cover](#what-it-does-not-cover) and ask a lawyer about your own case.

## What it does

- Blocks scripts and embeds until the visitor allows their purpose. Everything optional starts off.
- Shows each purpose with its own tick box and the personal data it uses.
- Gives Accept all and Reject all the same size, colour and position.
- Keeps a "Privacy choices" button on the page, so withdrawing takes two clicks.
- Saves a consent record in the browser, and asks again when your purposes change.
- Lets the visitor download that record, with the notice text, as JSON.
- Has English and Hindi text, and takes other languages from the config. **The Hindi was not written by a native speaker and needs a review before you rely on it.**
- Works with a keyboard and screen readers, and respects reduced motion.
- Can send Google Consent Mode v2 signals, if you turn that on.

## Quick start

1. Copy [`dist/consent-kit.min.js`](dist/consent-kit.min.js) to your site.
2. Put this in `<head>`, before any other script. The [configurator](https://ragnar-lothbrok.github.io/consent-kit-dpdp/) can write it for you.

```html
<script>
window.consentKitConfig = {
  contact: { name: 'Privacy desk', email: 'privacy@example.com' },
  links: { rights: '/data-rights', complaint: '/complaints', privacy: '/privacy' },
  purposes: [
    { id: 'necessary', required: true, name: 'Running this site',
      description: 'Keeps you signed in and remembers your cart.',
      data: ['Session ID', 'Cart contents'] },
    { id: 'analytics', name: { en: 'Visit statistics', hi: 'विज़िट के आँकड़े' },
      description: { en: 'Shows us which pages are used.', hi: 'हमें बताता है कि कौन से पेज देखे जाते हैं।' },
      data: { en: ['Pages viewed', 'Device type'], hi: ['देखे गए पेज', 'डिवाइस का प्रकार'] },
      cookies: ['_ga*'] }
  ]
};
</script>
<script src="/consent-kit.min.js"></script>
```

3. Change every script that needs consent. Set `type="text/plain"`, add the purpose, and rename `src` to `data-src`:

```html
<script type="text/plain" data-consent="analytics" data-src="https://example.com/tag.js"></script>

<script type="text/plain" data-consent="analytics">
  startCounting();
</script>

<iframe data-consent="video" data-src="https://example.com/embed" title="Video"></iframe>
```

4. Open your site in a private window with the network panel open. Check that nothing optional loads before you accept or after you reject.

**The kit can only block what you mark.** A script left as it was will run as before. So will a script added by a tag manager, unless you block the tag manager itself.

## Marking scripts

| Attribute | Meaning |
| --- | --- |
| `data-consent="a"` | Runs when purpose `a` is allowed. With several, as in `"a b"`, all must be allowed. |
| `data-src` | Address to load. Plain `src` also works on `type="text/plain"` scripts, but not on iframes and images. |
| `data-type="module"` | The type to use when the script runs. |
| `async` | Do not wait for this file before running the next script. |
| `data-consent-open` | Put this on any link or button to open the settings. |

Scripts run one at a time in page order. Tags added to the page later are picked up too. An unknown purpose stays blocked and logs a warning. Scripts that use `document.write` will not work, because the page has already loaded by then.

## Configuration

| Option | Default | Notes |
| --- | --- | --- |
| `mode` | `'dpdp'` | `'gdpr'` changes the introduction and complaint text, and uses the short first screen. |
| `purposes` | `[]` | See below. |
| `noticeVersion` | `'1'` | Change it to ask everyone again. |
| `repromptOn` | `'purposes'` | Any edit to a purpose asks again. With `'version'`, only a new `noticeVersion`, mode or list of purposes does. Use that for spelling fixes. |
| `expiresDays` | `365` | Ask again after this many days. `0` means never. Neither law sets this number, so choose your own. |
| `language` | `'auto'` | `'auto'` follows `<html lang>`. Otherwise a code such as `'hi'`. |
| `languages` | `{}` | More languages. See [Adding a language](#adding-a-language). |
| `showLanguages` | all | Codes to offer, for example `['en']` to hide Hindi. |
| `layout` | by mode | `'full'` lists all purposes at once. `'compact'` puts them one click away. |
| `position` | `'bottom'` | Or `'bottom-left'`, `'bottom-right'`, `'center'`. The centred one blocks the page. |
| `theme` | | `accent`, `accentText`, `background`, `text`, `radius`. Use hex colours. |
| `reopenButton` | `true` | If you set `false`, add your own `data-consent-open` link. |
| `reopenPosition` | `'left'` | Or `'right'`. |
| `reload` | `'ask'` | After withdrawal: offer a reload, reload at once (`'auto'`), or `'never'`. |
| `contact` | | `name` and `email` of the person who answers questions. |
| `links` | | `rights`, `complaint` and `privacy` pages. |
| `text` | | Replace any built-in text, using the keys in [`locales/en.json`](locales/en.json). |
| `googleConsentMode` | `false` | See below. |
| `storageKey` | `'consent-kit'` | Local storage key. |

Each purpose takes `id`, `name`, `description` and `data`, plus these optional fields: `required`, `recipients`, `retention`, `cookies`, `storage` and `google`. Text can be a string, or an object with one entry per language.

`cookies` and `storage` list the first-party names to delete while a purpose is off. End a name with `*` to match a prefix. Take care with broad patterns, since anything that matches is deleted.

Mark a purpose `required` only if the site cannot work without it. The visitor cannot turn it off, so it is not based on consent and you need another legal ground for it.

## API

```js
ConsentKit.open();                    // show the settings
ConsentKit.hasConsent('analytics');   // true or false
ConsentKit.withdraw();                // or withdraw(['ads'])
ConsentKit.acceptAll();               // call only from the visitor's own action
ConsentKit.rejectAll();
ConsentKit.getRecord();               // the saved record, or null
ConsentKit.exportData();              // the record with the notice text
ConsentKit.downloadRecord();
ConsentKit.setLanguage('hi');
ConsentKit.check(config);             // list of missing notice fields

const stop = ConsentKit.on('change', ({ purposes, withdrawn, record }) => {});
```

Events are `ready`, `prompt`, `open`, `change` and `withdraw`. They are also sent to `document` as `consentkit:change` and so on, which is handy for listeners added before the script loads. To start the kit yourself, leave out `consentKitConfig` and call `ConsentKit.init(config)`.

## Withdrawal has limits

A browser cannot stop a script that has already run. When someone withdraws, the kit:

1. saves the new choice and blocks anything that has not started,
2. removes embeds, and deletes the cookies and storage keys you listed,
3. offers to reload the page, so the withdrawn scripts do not start again.

Until the reload, those scripts can keep working and can set cookies again. Listed names are cleared once more on each page load. The kit cannot delete `HttpOnly` cookies or cookies on other domains, and it cannot recall data already sent. You have to pass the withdrawal on to your vendors and your own systems. The `withdraw` event is a good place to start that.

## Google Consent Mode v2

Set `googleConsentMode: true` and map purposes to signals:

```js
{ id: 'ads', name: 'Advertising', google: ['ad_storage', 'ad_user_data', 'ad_personalization'], ... }
```

The kit sends `denied` for all of them first, then an update after a choice. Its script must come before any Google tag. If Google tags are not blocked, they still load and can send requests without cookies before consent. Mark them with `data-consent` as well if you do not want that.

## Adding a language

Copy [`locales/en.json`](locales/en.json), translate the values, and pass it in. Missing keys fall back to English. Set `dir` to `rtl` for languages such as Urdu.

```js
languages: { ta: { name: 'தமிழ்', dir: 'ltr', title: '...', acceptAll: '...' } }
```

Translate your purposes too. The DPDP Act asks for the option to read the notice in English or any of the 22 languages in the Eighth Schedule to the Constitution. Two are built in. Pull requests from native speakers are welcome, including fixes to the Hindi.

## What it does not cover

- **Children, and people with disabilities who have a lawful guardian.** There is no age check and no verifiable parental or guardian consent.
- **Server-side records.** The record sits in the visitor's browser, where they can edit or delete it. It is not proof for you. If you need to show that consent was given, send it to your own server from the `change` event.
- **Consent Managers.** It is not one, and does not connect to one.
- **Rights requests and grievances.** It links to your pages. You have to run the process behind them.
- **Consent given before you installed it**, on paper, in an app or by phone.
- **The rest of the law**, such as security, breach notices, erasure, retention, vendor contracts and transfers abroad.
- **Finding trackers.** It does not scan your site. You have to know what runs on it.

[How each feature relates to the DPDP Act and Rules](docs/DPDP-MAPPING.md), with official sources and dates.

## Browser support

Current versions of Chrome, Edge, Firefox and Safari should work. The automated tests run in Chrome only. If JavaScript is off, no banner shows and marked scripts stay blocked.

## Development

```sh
npm install
npm run build   # writes dist/
npm test        # needs Chrome installed, or set CHROME_PATH
```

The tests open real pages in Chrome and check which scripts ran and which requests were made.

## Licence

[MIT](LICENSE)
