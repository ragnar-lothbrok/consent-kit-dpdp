# Changelog

## Not yet released

- Added docs pages (an overview and a reference), a contribution guide, and a test that keeps the reference in step with the code.
- The README now covers requirements, development, project layout and what is a stand-in.

## 0.1.1 (26 December 2026)

- **Visitors are now asked again when the Google signals of a purpose change**, or when `googleConsentMode` is switched on or off with signals mapped. Before this, a site could start sending another signal under an older consent.
- **If you use `googleConsentMode` with mapped signals, your existing visitors will be asked once more after you update.** Other sites keep their saved records.
- The README now lists exactly which changes ask again. It also covers all Google signals, event details, `version`, `destroy()` and theme defaults, and its video example now works as written.
- The README no longer suggests that the banner was tested with a real screen reader. It was not.

## 0.1.0 (26 December 2026)

- First version.
