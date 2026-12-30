# montclairsystemsgroup.com

Static Astro site.

```bash
npm install
npm run dev      # local development
npm run build    # output in dist/
```

## Deploy (GitHub Pages)

Every push to `main` runs `.github/workflows/deploy.yml`: check, build, test, publish. The
custom domain is set in the repository's Pages settings, so no `CNAME` file is needed.

DNS is at Hostinger. `A` records at `@` (185.199.108.153, .109.153, .110.153, .111.153),
`AAAA` records at `@` (2606:50c0:8000::153 to 8003::153) and a `CNAME` from `www` to
`<owner>.github.io`, which GitHub needs for the `www` certificate. Never put a `CNAME`
at `@`: it cannot sit beside the mail records.

The `google-site-verification` `TXT` record at `@` proves ownership to Google Search Console,
where the domain property and `sitemap-index.xml` are registered. Do not remove it.

This repository is public: commit no personal details, client names or plain-text contact
details.

## Translations

English (`en-US`) stays at the unprefixed URLs (`/`, `/contact/`, `/work/`, etc.). The other
ten languages are served under `/de/`, `/fr/`, `/nl/`, `/es/`, `/zh/`, `/hi/`, `/ja/`, `/it/`,
`/pt/` (`pt-BR`) and `/ru/`. `404.html` and `llms.txt` stay English-only.

### Automatic language choice

Unprefixed English pages (except `404.html`) include a small inline script in `<head>`. When
the visitor did not arrive from the same origin, it reads the saved language in
`localStorage.lang` (written only when the visitor clicks a language in the header or footer
switcher) or otherwise picks the first entry in `navigator.languages` whose primary subtag is a
supported locale (`en` included, so an English preference stops the search). Unsupported
languages stay on English. If the target is not `en`, it calls `location.replace` to the same
page under that prefix while keeping the query string and hash.

### Where the text lives

- `src/i18n/en/{common,home,services,work,legal}.json` — English source for every visible, meta
  and accessibility string.
- `src/i18n/<lang>/{common,home,services,work,legal}.json` — target folders (`de`, `fr`, `nl`,
  `es`, `zh`, `hi`, `ja`, `it`, `pt`, `ru`), each with the exact same five files, keys and array
  lengths as English.
- `src/i18n/locales.mjs` — the single list of locales (`code`, `bcp47`, `ogLocale`,
  `nativeName`, `prefix`), imported by the site, `astro.config.mjs`, `scripts/translate.mjs`
  and `tests/i18n.test.mjs`.
- `src/i18n/glossary.md` — terminology, formal-address register and compliance rules followed
  by both human editors and the translation script.
- `src/i18n/source-lock.json` — SHA-256 hash per dotted English key (for example
  `common` → `nav.cta`), tracking which English strings have valid translations across all
  target locales.

Files under `src/data/` hold structure only (IDs, slugs, stacks, sizes, logos and 3D states).
Route slugs stay English in every language.

### Changing English text

Edit the relevant JSON file under `src/i18n/en/`, then run:

```bash
npm run translate -- --dry-run   # preview changes without calling agy or writing files
npm run translate                # translate all target languages in parallel
npm run translate -- de fr       # translate selected languages only
```

Requires the `agy` CLI installed, on `PATH` and signed in. Site builds and tests do not need
`agy`.

- Only new, changed (hash mismatch against `source-lock.json`), missing or invalid keys are
  sent to `agy`, one run per language in parallel.
- Removed or extra keys are pruned across **all** non-default locale folders that exist on
  disk, even when specific locale codes are passed.
- `legal:imprint.addressLines.*` is never sent to `agy`; it is copied verbatim from English.
- Returned JSON is validated before writing (exact keys, non-empty strings, matching
  `{placeholder}` tokens, matching HTML tags and exact `href` attributes, verbatim imprint
  address, zero contact details).
- `src/i18n/source-lock.json` updates a key's hash only once every non-default locale has a
  valid entry for it. If one language fails, the previous hash is kept (or omitted for a new
  key) so the next run picks it back up.

### Checking the result

Run the same checks CI runs:

```bash
npm run check && npm run build && node --test tests/*.test.mjs
```

In `tests/i18n.test.mjs`:

- The dictionary and lock test reads `src/i18n/` directly without `dist/`. You can run just
  that check during translation work with
  `node --test --test-name-pattern="all locale dictionaries" tests/i18n.test.mjs`.
- The route/SEO test (`<html lang>`, canonical, `hreflang`, `x-default`) and the internal-link
  test read built pages in `dist/`, so run `npm run build` first.

### Fixing a single translation by hand

Edit the specific `src/i18n/<lang>/<file>.json` file directly:

- Follow `src/i18n/glossary.md` for register, untranslated brand/tool names and compliance
  rules.
- Keep keys, nesting, array lengths, `{placeholder}` tokens, inline HTML tags (`<a>`, `<em>`),
  exact `href` attributes and `legal.imprint.addressLines` unchanged.
- Do not add locale prefixes such as `/de/` inside JSON strings or `href` values; templates
  apply `localePath(lang, path)` at build time.
- Never add email addresses, `@domain` handles, phone numbers or personal names.
- Leave `src/i18n/source-lock.json` untouched; it hashes English strings only.

### What a failing CI translation test means

`tests/i18n.test.mjs` has three tests:

1. **Dictionary, tag, placeholder, leak or lock mismatch** — an English key was added, edited
   or deleted without running `npm run translate` (missing, stale or obsolete entry in
   `source-lock.json`), or a target JSON file has invalid JSON, missing/extra keys, wrong array
   length, an empty string, changed `{placeholder}` tokens / HTML tags / `href` attributes,
   edited `legal.imprint.addressLines`, or a forbidden contact detail. Run `npm run translate`
   after English edits, or fix the reported key in `src/i18n/<lang>/<file>.json`.
2. **Missing page, `lang`, canonical or `hreflang`** — a route is missing in `dist/` for one
   or more locales, `404.html` or `llms.txt` appeared in a non-English folder, or `<html lang>`,
   self-canonical, a locale `hreflang` alternate or `x-default` is missing or wrong. Check
   `src/pages/[...lang]/`, `src/layouts/Base.astro` and `src/i18n/locales.mjs`.
3. **Broken or cross-locale internal link** — an `<a href="/...">` link on a translated page
   points to a missing file in `dist/` or drops the active locale prefix (excluding static
   assets and language-switcher links with `hreflang`). Route internal links through
   `localePath(lang, path)` and remove any hardcoded locale prefix from JSON `href` values.

### Adding a new language

1. Add the locale (`code`, `bcp47`, `hreflang`, `ogLocale`, `nativeName`, `prefix`) to `locales` and add
   its code to the `LocaleCode` typedef in `src/i18n/locales.mjs`, plus a flag in
   `src/components/Flag.astro`.
2. Add its formal-address register and language notes to `src/i18n/glossary.md`.
3. Generate `src/i18n/<code>/{common,home,services,work,legal}.json` by running
   `npm run translate -- <code>` (it creates the folder, translates all keys from English and
   copies `legal.imprint.addressLines` verbatim), or copy `src/i18n/en/*.json` and translate
   by hand.
4. Import the five JSON files and add `<code>` to `dictionaries` in `src/i18n/index.ts`.
5. If the language uses a non-Latin script, add a `:lang(<code>)` system font stack and reset
   negative `letter-spacing` in `src/styles/global.css`.
6. Run `npm run check && npm run build && node --test tests/*.test.mjs`.

`astro.config.mjs`, the language switcher, `hreflang` tags and the tests all read from
`src/i18n/locales.mjs` automatically.

## Where things live

| What | File |
| --- | --- |
| Postal address (imprint only) | `src/i18n/en/legal.json` (`imprint.addressLines`), rendered only by `src/pages/[...lang]/imprint.astro` |
| Company name, site URL | `src/data/site.ts` |
| Translations, locale list and glossary | `src/i18n/`, `scripts/translate.mjs` |
| Contact page | `src/pages/[...lang]/contact.astro` |
| Booking link (Cal.com, 30-minute call) | `call.url` in `src/data/site.ts`, `src/components/BookLink.astro` |
| Contact address and phone number (stored reversed) | `src/scripts/mail.ts`, `src/components/MailLink.astro`, `src/components/PhoneLink.astro` |
| Services, service pages | `src/data/capabilities.ts`, `src/data/service-pages.ts`, `src/i18n/en/services.json` |
| Quant section, page and overfitting lab | `src/components/Quant.astro`, `src/pages/[...lang]/quant.astro`, `src/scripts/overfit.ts` |
| Case study pages (`/work/`) | `src/data/case-studies.ts`, `src/pages/[...lang]/work/`, `src/i18n/en/work.json` |
| Project cards, products, client logos | `src/data/work.ts`, `products.ts`, `clients.ts`, `public/logos/` |
| 3D scene | `src/scripts/scene/` |
| Google Tag Manager and cookie consent | `gtmId` in `src/data/site.ts`, `src/components/Consent.astro`, `src/pages/[...lang]/privacy.astro` |
| Design rules | `STYLEGUIDE.md` |
| Email signature (local only, not committed) | `brand/` |

Read the content rules at the end of `STYLEGUIDE.md` before adding names, links or trackers.
