# Contributing

Thanks for wanting to help. This is a small project, and small, focused changes are the easiest to review. Contributions are accepted under the [MIT licence](LICENSE) that covers the rest of the code.

## Most useful right now

- **A review of the Hindi text** in `locales/hi.json` by a native speaker.
- **More Indian languages.** The DPDP Act expects the notice to be available in any of the 22 languages of the Eighth Schedule to the Constitution.
- **Reports from real use**: a screen reader, Firefox, Safari, or an unusual site setup.
- **Corrections to the [DPDP mapping](docs/DPDP-MAPPING.md)** from people who know the law, with a link to the official source.

## What you need

- Node.js 22 or newer, with npm
- Google Chrome, which the tests drive
- Git

## Setting up

```sh
git clone https://github.com/ragnar-lothbrok/consent-kit-dpdp.git
cd consent-kit-dpdp
npm install
npm run build
npm test
```

All tests should pass before you change anything. If they do not, please open an issue and say which test failed.

To see the pages while you work, run `python3 -m http.server 8793 --bind 127.0.0.1` in the project folder and open `http://127.0.0.1:8793/`.

## Running the tests

| Command | What it runs |
| --- | --- |
| `npm test` | Everything |
| `node --test test/consent.test.mjs` | The banner itself: blocking, withdrawal, record, languages, keyboard |
| `node --test test/embeds.test.mjs` | Placeholders for blocked iframes |
| `node --test test/reprompt.test.mjs` | Which config changes ask visitors again |
| `node --test test/readme.test.mjs` | The README's code examples, run as written |
| `node --test test/pages.test.mjs` | The configurator and demo pages |
| `node --test test/docs.test.mjs` | The docs pages, and that the reference matches the code |
| `npm run check` | That `dist/` matches `src/` |

The tests open pages on made-up sites and answer every request themselves, so they need no network. If Chrome is not in its usual place, set `CHROME_PATH` to its program file.

## Where things are

- `src/consent-kit.js` is the whole script. `src/styles.js` is its CSS.
- `locales/` holds the built-in text, one JSON file per language.
- `dist/` holds the built files. They are committed.
- `index.html` and `site/` are the configurator. `demo.html` is the demo.
- `docs/` holds the overview, the reference and the DPDP mapping.
- `test/helpers.mjs` sets up the made-up test site that the suites share.

## Conventions

- **No runtime dependencies.** The script must stay one file that makes no requests of its own. Development tools are fine when they are needed.
- **Plain JavaScript**, two-space indent, single quotes, semicolons. Follow the style of the file you are in. There is no linter.
- **Text shown to visitors goes through the language files**, never straight into the code. Page content is always inserted as text, not as HTML.
- **Keep it small.** `npm run build` prints the size. If a change adds more than a few hundred bytes, say why in the pull request.
- **Every behaviour has a test.** A fix comes with a test that fails without it.
- **Rebuild before you commit.** Run `npm run build` and commit `dist/` together with the source. CI fails otherwise.
- **Docs move with the code.** If you add an option, method, event or stored field, add it to the README and to `docs/reference.html`. `test/docs.test.mjs` will tell you if you forget.
- **Commit messages** are one short line in the imperative, such as "Ask again when Google signals change". Add a body only when the reason is not obvious.
- **User-facing changes** get a line in `CHANGELOG.md`. Say so clearly if existing visitors of a site will be asked again.
- **Careful words.** The project does not promise that a site meets any law. Describe what a feature does and which duty it is meant to help with.

## Proposing a change

1. For anything larger than a small fix, open an issue first so we can agree on the approach.
2. Create a branch from `main`.
3. Make the change, with tests and docs.
4. Run `npm run build` and `npm test`.
5. Open a pull request that says what changed and why, and how you checked it.

A reviewer will look at these things:

- Nothing optional can run before consent or after rejection or withdrawal.
- Accept and Reject stay equal in size, colour and position.
- The banner still works with a keyboard, and nothing new moves when reduced motion is on.
- No new request leaves the visitor's browser.
- Tests cover the change, and the docs match it.
- Saved records from earlier versions still work, or the changelog says they will not.

## Adding or fixing a language

1. Copy `locales/en.json` to a new file named after the language code, such as `locales/ta.json`.
2. Translate the values. Keep the keys, and keep `{reopen}` in `withdrawInfo`.
3. Set `code`, `name` (in the language itself) and `dir` (`ltr` or `rtl`).
4. Set `reviewed` to `true` only if a native speaker has checked the whole file. Say in the pull request who reviewed it, if they agree to be named.
5. To build the language into the script, import the file at the top of `src/consent-kit.js` and add it to `BUILT_IN`. Each built-in language adds about 1 KB, so we may decide to ship some as separate files.

Use the plain, everyday form of the language. People must be able to understand what they are agreeing to.

## Data and secrets

- Use invented sample data only: made-up site names, people and identifiers. Use reserved names such as `example.com` and `.test` for addresses.
- Never commit real personal data, real consent records, secrets, keys, tokens or `.env` files.
- Do not paste real visitor data into issues or pull requests. If a bug only shows with real data, describe its shape.

## Reporting a problem

Open an issue with what you did, what you expected, what happened, and your browser and version. A small page that shows the problem helps a lot.

If you find a way to make marked scripts run without consent, please do not post the details in public. Open an issue that says you have a security report, without the details, and a maintainer will arrange a private way to send it.

## Legal questions

This project is not legal advice, and its maintainers cannot tell you whether your site meets the law. Corrections to the mapping are welcome when they cite the Act, the Rules or another official source.
