# Montclair Systems style guide

The idea behind the look: *Montclair*, a clear mountain. Night-blue ground, glacier light,
and one warm colour, the alpenglow on the summit. Tokens live in `src/styles/global.css`;
use the variables, never copies of the values.

## Logo

- Mark: two peaks, the taller summit lit in alpenglow. Files: `public/logo.svg` (source),
  `public/logo.png` (512 px), `public/favicon.svg`, `public/email-logo.png`.
- Wordmark: **Montclair** in Unbounded 500, **SYSTEMS** beneath it in Martian Mono,
  uppercase, letter-spacing 0.3em, `--ink-3`.
- On the site the mark is drawn by `src/components/Mark.astro`: outline in `currentColor`,
  snow cap in `--alpen`.
- Keep clear space of half the mark's height. Do not recolour, outline, rotate or add effects.

## Colour

| Token | OKLCH | Hex | Use |
| --- | --- | --- | --- |
| `--bg-deep` | `oklch(0.125 0.028 252)` | `#010711` | Footer, top of the page gradient |
| `--bg` | `oklch(0.155 0.030 248)` | `#030d18` | Page background |
| `--surface-solid` | `oklch(0.205 0.036 245)` | `#081926` | Opaque panels |
| `--surface` | `oklch(0.23 0.038 244 / 62%)` | `#0c1f2d` | Glass cards, with 14 px backdrop blur |
| `--ink` | `oklch(0.965 0.012 220)` | `#ebf6f9` | Headings and body text |
| `--ink-2` | `oklch(0.83 0.028 225)` | `#b5ccd5` | Secondary text |
| `--ink-3` | `oklch(0.71 0.035 230)` | `#8ca6b3` | Captions and fine print |
| `--line` | `oklch(0.82 0.06 220 / 17%)` | `#99cedf` | Hairlines and card borders |
| `--line-hi` | `oklch(0.85 0.09 210 / 45%)` | `#83deee` | Hover borders, secondary buttons |
| `--glacier` | `oklch(0.84 0.085 208)` | `#85dae7` | Labels and data accents |
| `--alpen` | `oklch(0.77 0.15 45)` | `#ff925e` | The one warm accent |
| `--alpen-hi` | `oklch(0.85 0.11 60)` | `#ffbd83` | Links, large figures, button highlight |

Roughly 85% night blue, 12% ink and glacier, 3% alpenglow. Orange marks the thing to do or
the thing to notice; it is not a background. No pure black, no pure white, no purple gradients.

**On light backgrounds** (email, documents): text `#06131f`, secondary `#3a4753`,
links `#0b6a85`, accent rule `#ff9465`.

### 3D scene

`src/scripts/scene/shaders.ts` blends by height or importance:
deep `#1f5c9e` → glacier `#73d9eb` → ice `#e6f5ff` → alpenglow `#ff8754`.
Structure lines are `#7fd3e6` at 20–30% opacity, additive.

## Typography

All three are self-hosted through Fontsource (SIL Open Font License).

| Role | Family | Token | Settings |
| --- | --- | --- | --- |
| Display | Unbounded Variable | `--display` | 300–450, letter-spacing −0.025 to −0.045em |
| Body | Hanken Grotesk Variable | `--body` | 400, 600–700 for emphasis; 17 px, line-height 1.65 |
| Labels and data | Martian Mono Variable | `--mono` | 0.68 rem, uppercase, letter-spacing 0.14em, width 85% |

| Style | Size |
| --- | --- |
| Hero headline | `clamp(2.1rem, 6.2vw, 5.4rem)`, weight 300 |
| Section heading (h2) | `clamp(1.9rem, 4.4vw, 3.6rem)`, weight 350 |
| Card heading (h3) | `clamp(1.15rem, 1.8vw, 1.45rem)`, weight 450 |
| Large figure | `clamp(2.8rem, 6vw, 5rem)`, weight 200 |
| Lead paragraph | `clamp(1.05rem, 1.4vw, 1.22rem)` |

### Multilingual scripts

- `:lang(zh)`, `:lang(ja)` and `:lang(hi)` switch to system font stacks appropriate for
  Simplified Chinese, Japanese and Devanagari rather than forcing bundled Latin-only fonts.
- Set `letter-spacing: 0` (never negative tracking) on `:lang(zh)`, `:lang(ja)` and `:lang(hi)`.
- Keep navigation labels, buttons and headings concise enough to avoid horizontal overflow at
  360 px, 800 px and 1280 px in every locale, especially for long German and Dutch compounds.

## Shape and space

- Radius: `--radius` 1.25rem for cards; fully round for buttons and chips.
- Page gutter: `--gutter` `clamp(1.25rem, 5vw, 5rem)`; content width 84rem at most.
- Section padding about 7rem; 1.1rem between cards.
- Touch targets at least 44 px.

## Components

- **Primary button** (`.btn.btn-primary`): alpenglow gradient, dark text. One per view.
- **Secondary button** (`.btn`): glass with a glacier border.
- **Glass card** (`.glass`): translucent surface, hairline border, blur.
- **Tilt card** (`.tilt` + `data-tilt`): up to 4.5° toward the pointer, soft glare.
- **Chips** (`.chips`): mono, hairline pill, for tool names.
- **Ring** (`Ring.astro`): rotating 3D cylinder for logos or tool names.
- **CTA band** (`CtaBand.astro`): alpenglow-edged strip after a long section.

## Motion

- Easing `--ease` `cubic-bezier(0.2, 0.7, 0.1, 1)`; 0.3–1.2 s.
- One signature element: the particle field that reshapes as you scroll. Everything else stays calm.
- `prefers-reduced-motion` must keep working: still frames, no spinning, no reveals.

## Audiences, in order

1. **Consulting** for enterprise teams: data engineering, AI, Kubernetes.
2. **SaaS**: our own products, and building products for others.
3. **Quant trading**: show method and engineering. Never publish returns, alpha or Sharpe of real
   or backtested strategies, and keep the not-an-investment-adviser line in the footer.

## Voice

- Concrete over clever: "Cut the cloud bill. Keep the data."
- Plain verbs, short sentences, US English.
- Say what we will not promise. No invented percentages, testimonials or logos.

## Rules for content

- **No personal names**, personal profiles, or links that lead to them, anywhere public.
- The website shows **Montclair Systems LLC** and nothing more about the company. The street
  address and state appear on `/imprint/` only (not indexed, not in the sitemap).
- Past work belongs to "our principals, before founding Montclair Systems". Do not call those
  organisations Montclair clients.
- Case study pages stay anonymous: no client, people or place names, no detail that identifies a client, no
  trading performance figures, and no text copied from another website.
- Products use Montclair names only.
- The contact address and phone number appear on the website only through `MailLink.astro`,
  `PhoneLink.astro` and `src/scripts/mail.ts`, never typed into a page, script, meta tag,
  attribute, `llms.txt` or comment.
- Anything that stores data on the visitor's device or loads a tracker (analytics, ad pixel,
  embedded video or calendar) needs a consent banner first, and a privacy page update. A choice
  the visitor makes themselves (the consent answer, the language) may be stored without the
  banner, and the privacy page says so.

### Translations

- All visible, meta and accessibility text lives in `src/i18n/en/*.json`; the other nine
  locales follow `src/i18n/glossary.md` for terminology, tone and compliance.
- Use formal address in every target language (`Sie`, `vous`, `u`, `usted`, `您`, `आप`,
  `です/ます`, `Lei`, `você`).
- Keep company, product, prior-work organisation and tool names verbatim, and keep prior work
  explicitly distinguished from Montclair clients ("delivered by our principals, before
  founding Montclair Systems").
- Non-English privacy pages display `legal.privacy.authoritativeNotice`, stating that the
  English version is legally authoritative.
- Keep `legal.imprint.addressLines` untranslated and rendered on `/imprint/` only.
- Zero contact details (email addresses, `@domain` handles or phone numbers) in any JSON
  dictionary.
- Zero hardcoded locale prefixes (such as `/de/`) inside JSON strings or `href` attributes;
  route slugs stay English and templates apply `localePath(lang, path)`.

## Email signature

- `brand/email-signature.html` / `.txt`: replies and everyday mail. No personal name, no address.
- `brand/email-signature-outreach.html` / `.txt`: cold and marketing email. It carries the postal
  address and an opt-out line, which US law (CAN-SPAM) requires in commercial messages.
