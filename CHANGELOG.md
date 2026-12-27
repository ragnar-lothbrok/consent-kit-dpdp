# Changelog

## 0.2.0 (not yet released)

- **New: placeholders for blocked embeds.** With `placeholders: true`, a blocked iframe is replaced by a box that names the purposes it is waiting for and has an "Allow and show" button. It is off by default, so nothing changes for sites that do not turn it on. Saved records stay valid.
- Records can now have the action `embed`, for a choice made through a placeholder.
- Two new text keys, `embedText` and `embedAllow`. The Hindi for them has not been reviewed by a native speaker.
- The minified file grew from 21.8 KB to 24 KB.

- Added docs pages (an overview and a reference), a contribution guide, and a test that keeps the reference in step with the code.
- The README now covers requirements, development, project layout and what is a stand-in.

## 0.1.1 (26 December 2026)

- **Visitors are now asked again when the Google signals of a purpose change**, or when `googleConsentMode` is switched on or off with signals mapped. Before this, a site could start sending another signal under an older consent.
- **If you use `googleConsentMode` with mapped signals, your existing visitors will be asked once more after you update.** Other sites keep their saved records.
- The README now lists exactly which changes ask again. It also covers all Google signals, event details, `version`, `destroy()` and theme defaults, and its video example now works as written.
- The README no longer suggests that the banner was tested with a real screen reader. It was not.

## 0.1.0 (26 December 2026)

- First version.
