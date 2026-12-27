# consent-kit-dpdp

A consent banner you host yourself, written with India's Digital Personal Data Protection (DPDP) Act in mind. It also has a GDPR-style mode.

It is for owners and developers of websites who want to ask visitors for consent before analytics, advertising or embedded media load, and who would rather host one small file than sign up for a consent service.

It is one script and a config object. It has no dependencies, needs no server and makes no requests of its own. The minified file is 24 KB, or 10 KB gzipped.

**[Set up your banner](https://ragnar-lothbrok.github.io/consent-kit-dpdp/)** · **[Try the demo](https://ragnar-lothbrok.github.io/consent-kit-dpdp/demo.html)** · **[Read the docs](https://ragnar-lothbrok.github.io/consent-kit-dpdp/docs/)**

Contents: [What it does](#what-it-does) · [Requirements](#requirements) · [Run it locally](#run-it-locally) · [Quick start](#quick-start) · [Placeholders for blocked embeds](#placeholders-for-blocked-embeds) · [Marking scripts](#marking-scripts) · [Configuration](#configuration) · [When visitors are asked again](#when-visitors-are-asked-again) · [API](#api) · [Withdrawal has limits](#withdrawal-has-limits) · [Google Consent Mode v2](#google-consent-mode-v2) · [Adding a language](#adding-a-language) · [What it does not cover](#what-it-does-not-cover) · [What is real and what is a stand-in](#what-is-real-and-what-is-a-stand-in) · [Development](#development) · [Project layout](#project-layout) · [Contributing](#contributing)

> **This is not legal advice.** Adding this script does not make a site meet the DPDP Act or the GDPR. It handles one part, asking for consent in the browser and acting on the answer. Read [what it does not cover](#what-it-does-not-cover) and ask a lawyer about your own case.

## What it does

- Blocks scripts and embeds until the visitor allows their purpose. Everything optional starts off.
- Can show a box with an "Allow and show" button where a blocked video or map would be, if you turn that on.
- Shows each purpose with its own tick box and the personal data it uses.
- Gives Accept all and Reject all the same size, colour and position.
- Keeps a "Privacy choices" button on the page, so withdrawing takes two clicks.
- Saves a consent record in the browser, and asks again when [the purposes change](#when-visitors-are-asked-again).
- Lets the visitor download that record, with the notice text, as JSON.
- Has English and Hindi text, and takes other languages from the config. **The Hindi was not written by a native speaker and needs a review before you rely on it.**
- Can be used with a keyboard, and respects reduced motion. It has labels, roles and announcements for screen readers, but has not yet been tested with a real one.
- Can send Google Consent Mode v2 signals, if you turn that on.

## Requirements

- **To use it:** a website where you can edit the HTML. Nothing to install and no account. Visitors need a current browser with JavaScript on.
- **To run it on your own machine or work on it:** see [Run it locally](#run-it-locally).

## Run it locally

This runs the configurator, the demo and the docs pages on your own machine. There is no server program, database or sign-in. The pages are plain files.

You need Git, Node.js 22 or newer with npm, and Python 3 to serve the pages (any static file server will do). Google Chrome is needed only for the tests.

1. Get the code.

```sh
git clone https://github.com/ragnar-lothbrok/consent-kit-dpdp.git
cd consent-kit-dpdp
```

2. Install the two development tools. It should end with `found 0 vulnerabilities`.

```sh
npm install
```

3. Build the script. It prints the size of `dist/consent-kit.js` and `dist/consent-kit.min.js`. The built files are already in the repository, so this changes nothing until you edit `src/`.

```sh
npm run build
```

4. Serve the folder. It prints `Serving HTTP on 127.0.0.1 port 8793 (http://127.0.0.1:8793/) ...` and keeps running.

```sh
python3 -m http.server 8793 --bind 127.0.0.1
```

5. Open these addresses in your browser:

   - `http://127.0.0.1:8793/` is the configurator, with a live preview of the banner.
   - `http://127.0.0.1:8793/demo.html` is the demo. A banner appears at the bottom. Choose Accept all and two lines appear under "Scripts that have run on this page".
   - `http://127.0.0.1:8793/docs/` is the documentation.

6. Run the tests in a second terminal. The last lines should show `fail 0`.

```sh
npm test
```

7. To stop, press Ctrl+C in the terminal that is serving the folder. Nothing else keeps running. The demo keeps your choice in the browser; the "Forget my choice and start again" button on the demo page clears it.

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
      cookies: ['_ga*'] },
    { id: 'video', name: { en: 'Videos', hi: 'वीडियो' },
      description: { en: 'Plays videos hosted by another company.', hi: 'दूसरी कंपनी के यहाँ रखे वीडियो चलाता है।' },
      data: { en: ['IP address', 'Videos watched'], hi: ['आईपी पता', 'देखे गए वीडियो'] },
      recipients: { en: 'Our video provider', hi: 'हमारा वीडियो प्रदाता' } }
  ]
};
</script>
<script src="/consent-kit.min.js"></script>
```

3. Change every script that needs consent. Set `type="text/plain"`, add the purpose, and rename `src` to `data-src`:

```html
<script type="text/plain" data-consent="analytics" data-src="https://example.com/tag.js"></script>

<script type="text/plain" data-consent="analytics">
  console.log('Analytics is allowed');
</script>

<iframe data-consent="video" data-src="https://example.com/embed" title="Video"></iframe>
```

4. Open your site in a private window with the network panel open. Check that nothing optional loads before you accept or after you reject.

**The kit can only block what you mark.** A script left as it was will run as before. So will a script added by a tag manager, unless you block the tag manager itself.

## Placeholders for blocked embeds

A blocked iframe is normally an empty space until its purpose is allowed. With `placeholders: true` in the config, the kit hides the iframe and shows a box in its place:

```html
<iframe data-consent="video" data-src="https://example.com/embed" title="Product video" width="560" height="315"></iframe>
```

The box shows the iframe's `title`, says which purposes the content is waiting for, and has one button, "Allow and show". Pressing it:

- allows the purposes named on that iframe **for the whole site**, not only for that one embed, because consent is recorded per purpose. The box names them for that reason,
- leaves every other purpose as it was,
- saves a record with the action `embed`, closes the banner if it was still open, and loads the content.

The box comes back if the purpose is withdrawn. It follows the banner's language and colours, and takes its size from the iframe's `width` and `height` attributes. An iframe whose `data-consent` names an unknown purpose gets no box. Only iframes get one; blocked images do not.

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
| `repromptOn` | `'purposes'` | Or `'version'`, which ignores wording changes. See [When visitors are asked again](#when-visitors-are-asked-again). |
| `expiresDays` | `365` | Ask again after this many days. `0` means never. Neither law sets this number, so choose your own. |
| `language` | `'auto'` | `'auto'` follows `<html lang>`. Otherwise a code such as `'hi'`. |
| `languages` | `{}` | More languages. See [Adding a language](#adding-a-language). |
| `showLanguages` | all | Codes to offer, for example `['en']` to hide Hindi. |
| `layout` | by mode | `'full'` lists all purposes at once. `'compact'` puts them one click away. |
| `position` | `'bottom'` | Or `'bottom-left'`, `'bottom-right'`, `'center'`. The centred one blocks the page. |
| `theme` | see right | `accent` `'#1d4ed8'`, `background` `'#ffffff'`, `text` `'#1a1a1a'`, `radius` `12` (a number, in pixels). `accentText` is black or white, whichever reads better on `accent`. Use hex colours. |
| `reopenButton` | `true` | If you set `false`, add your own `data-consent-open` link. |
| `reopenPosition` | `'left'` | Or `'right'`. |
| `reload` | `'ask'` | After withdrawal: offer a reload, reload at once (`'auto'`), or `'never'`. |
| `contact` | | `name` and `email` of the person who answers questions. |
| `links` | | `rights`, `complaint` and `privacy` pages. |
| `text` | | Replace any built-in text, using the keys in [`locales/en.json`](locales/en.json). |
| `googleConsentMode` | `false` | See below. |
| `placeholders` | `false` | Shows a box with an "Allow and show" button in place of each blocked iframe. See [Placeholders for blocked embeds](#placeholders-for-blocked-embeds). |
| `storageKey` | `'consent-kit'` | Local storage key. |

Each purpose takes `id`, `name`, `description` and `data`, plus these optional fields: `required`, `recipients`, `retention`, `cookies`, `storage` and `google`. Text can be a string, or an object with one entry per language.

`cookies` and `storage` list the first-party names to delete while a purpose is off. End a name with `*` to match a prefix. Take care with broad patterns, since anything that matches is deleted.

Mark a purpose `required` only if the site cannot work without it. The visitor cannot turn it off, so it is not based on consent and you need another legal ground for it.

## When visitors are asked again

A changed notice makes the old consent invalid. Everything optional is blocked and the banner returns. The old record moves to the history.

| What changed | `repromptOn: 'purposes'` | `repromptOn: 'version'` |
| --- | --- | --- |
| `noticeVersion` or `mode` | asks | asks |
| A purpose added, removed or moved, or its `id` or `required` changed | asks | asks |
| The Google signals in use, by editing `google` or switching `googleConsentMode` | asks | asks |
| `name`, `description`, `data`, `recipients` or `retention` of a purpose, in any language | asks | does not ask |
| `cookies` or `storage` of a purpose | does not ask | does not ask |
| Anything else, such as `text`, `contact`, `links`, `theme`, `languages` or `placeholders` | does not ask | does not ask |

They are also asked when the record is older than `expiresDays`, or is missing or damaged.

`cookies` and `storage` only list names to delete, so editing them starts no new use of data. **If a script begins to set a new cookie for a new reason, that is a change of purpose.** Update `description` or `data`, or raise `noticeVersion`. The same goes for changes to `text` that alter what people agree to. The kit cannot see what your scripts do.

Use `'version'` if you want to fix spelling without asking again, and raise `noticeVersion` yourself when the meaning changes.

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
ConsentKit.version;                   // for example '0.2.0'
ConsentKit.init(config);              // start, or start again with a new config
ConsentKit.destroy();                 // take the kit off the page

const stop = ConsentKit.on('change', ({ purposes, withdrawn, record }) => {});
```

`destroy()` removes the banner and button and stops watching the page. The saved record stays, and so do scripts that already ran. Marked scripts stay blocked until you call `init()` again.

| Event | When | What the listener gets |
| --- | --- | --- |
| `prompt` | The banner is shown on page load because there is no valid record | nothing |
| `ready` | The kit has started, after `prompt` if there is one | `{ purposes, record }` |
| `open` | The settings are opened | nothing |
| `change` | A choice is saved, here or in another tab, even if it is the same as before | `{ purposes, withdrawn, record }` |
| `withdraw` | Straight after `change`, if a purpose was turned off | `{ purposes, withdrawn, record }` |

`purposes` maps each id to `true` or `false`. `withdrawn` lists the ids just turned off. `record` is the saved record, or `null`.

`on()` returns a function that removes the listener. The same events go to `document` as `consentkit:ready` and so on, with the object in `event.detail`. Use those to listen before the script loads.

To start the kit yourself, leave out `consentKitConfig` and call `ConsentKit.init(config)`.

## Withdrawal has limits

A browser cannot stop a script that has already run. When someone withdraws, the kit:

1. saves the new choice and blocks anything that has not started,
2. removes embeds, and deletes the cookies and storage keys you listed,
3. offers to reload the page, so the withdrawn scripts do not start again.

Until the reload, those scripts can keep working and can set cookies again. Listed names are cleared once more on each page load. The kit cannot delete `HttpOnly` cookies or cookies on other domains, and it cannot recall data already sent. You have to pass the withdrawal on to your vendors and your own systems. The `withdraw` event is a good place to start that.

## Google Consent Mode v2

Set `googleConsentMode: true` and map purposes to signals:

```js
window.consentKitConfig = {
  googleConsentMode: true,
  purposes: [
    { id: 'ads', name: 'Advertising', description: 'Measures our ads.', data: ['Ad clicks'],
      google: ['ad_storage', 'ad_user_data', 'ad_personalization'] }
  ]
};
```

`google` accepts these six signals. Any other name is ignored.

| Signal | Controls |
| --- | --- |
| `analytics_storage` | Storage for analytics, such as visit length |
| `ad_storage` | Storage for advertising |
| `ad_user_data` | Sending user data to Google for advertising |
| `ad_personalization` | Personalised advertising |
| `functionality_storage` | Storage for site features, such as language |
| `personalization_storage` | Storage for personalisation, such as recommendations |

The kit sends `denied` for all six first, then an update after a choice. It always sends `security_storage` as `granted`. Its script must come before any Google tag. If Google tags are not blocked, they still load and can send requests without cookies before consent. Mark them with `data-consent` as well if you do not want that.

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

## Decisions made for the owner to confirm

These were chosen on the cautious side and are easy to change.

- **Placeholders are off by default** (`placeholders: false`). Sites that already use the kit see no change until they turn the option on.
- **"Allow and show" allows the purpose for the whole site**, and the box says which purposes those are. Allowing a single embed only would need a second kind of consent that the record does not have.
- **Pressing the button while the banner is still open closes the banner** and leaves the other purposes off. The visitor has made a choice, and the "Privacy choices" button stays available.
- **The record marks these choices with the action `embed`**, so they can be told apart from choices made in the banner.
- **Only iframes get a placeholder.** Blocked images stay empty.
- **The version is set to 0.2.0** in `package.json` because the script has a new option. No tag or release was made.
- **The two new Hindi lines** have the same status as the rest of the Hindi text: not yet reviewed by a native speaker.

## What is real and what is a stand-in

- **The blocking, the record, withdrawal and re-prompting are real** and are covered by tests that run in Chrome.
- **The demo's two tracking scripts and its video are pretend.** The scripts write a line on the page and set one cookie. The video is a small page in this repository. No analytics, advertising or video service is involved.
- **The tests use made-up sites** such as `www.shop.test` and answer every request themselves. Nothing leaves the machine.
- **Google Consent Mode was tested by reading what the kit puts on `dataLayer`.** It has not been tried against live Google tags.
- **The addresses in the examples** (`example.com`, `/data-rights` and so on) are placeholders. Replace them with your own.

## Browser support

Current versions of Chrome, Edge, Firefox and Safari should work. The automated tests run in Chrome only, and Firefox and Safari have not been tried by hand. If JavaScript is off, no banner shows and marked scripts stay blocked.

## Development

Set up as in [Run it locally](#run-it-locally). After that:

- `npm run build` writes `dist/consent-kit.js` and `dist/consent-kit.min.js` and prints their sizes.
- `npm test` runs every suite. The tests open real pages in Chrome and check which scripts ran and which requests were made. They take under a minute on a quiet machine.
- `npm run check` fails if `dist/` does not match `src/`. CI runs it, so build before you commit.

To run one suite, or to use a Chrome that is not in the usual place:

```sh
node --test test/consent.test.mjs
CHROME_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" npm test
```

| Suite | Tests | What it covers |
| --- | --- | --- |
| `test/consent.test.mjs` | 28 | Blocking, accepting, rejecting, withdrawing, the record, languages, keyboard use, a strict content security policy |
| `test/embeds.test.mjs` | 15 | Placeholders for blocked iframes |
| `test/reprompt.test.mjs` | 49 | Which config changes ask visitors again, in both `repromptOn` modes |
| `test/readme.test.mjs` | 6 | The code examples in this README, run as written |
| `test/pages.test.mjs` | 3 | The configurator and demo pages |
| `test/docs.test.mjs` | 7 | The docs pages, that the reference lists everything the code offers, and that the set-up steps match this README |

## Project layout

| Path | What is in it |
| --- | --- |
| `src/consent-kit.js` | The whole script: storage, blocking, the banner and the API |
| `src/styles.js` | The banner's CSS |
| `locales/` | Built-in text, one JSON file per language |
| `dist/` | The built files. They are committed so sites can copy them straight from the repository |
| `index.html`, `site/` | The configurator and its preview frame |
| `demo.html` | The demo page |
| `docs/` | Overview and reference pages, and the [DPDP mapping](docs/DPDP-MAPPING.md) |
| `test/` | The test suites and their helper |
| `build.mjs` | The build script |

The pages in `docs/` are plain HTML with no scripts: an [overview](docs/index.html) and a [reference](docs/reference.html) for every attribute, option, method, event and stored field. They are served with the configurator at the "Read the docs" link above.

## Contributing

Fixes, translations and reviews of the Hindi text are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md). Changes are listed in [CHANGELOG.md](CHANGELOG.md).

## Licence

[MIT](LICENSE)
