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

This repository is public: commit no personal details, client names or plain-text contact
details.

## Where things live

| What | File |
| --- | --- |
| Postal address (imprint only) | `src/pages/imprint.astro` |
| Company name, page title | `src/data/site.ts` |
| Contact page | `src/pages/contact.astro` |
| Booking link (Cal.com, 30-minute call) | `call.url` in `src/data/site.ts`, `src/components/BookLink.astro` |
| Contact address and phone number (stored reversed) | `src/scripts/mail.ts`, `src/components/MailLink.astro`, `src/components/PhoneLink.astro` |
| Services, service pages | `src/data/capabilities.ts`, `src/data/service-pages.ts` |
| Quant section, page and overfitting lab | `src/components/Quant.astro`, `src/pages/quant.astro`, `src/scripts/overfit.ts` |
| Case study pages (`/work/`) | `src/data/case-studies.ts`, `src/pages/work/` |
| Project cards, products, client logos | `src/data/work.ts`, `products.ts`, `clients.ts`, `public/logos/` |
| 3D scene | `src/scripts/scene/` |
| Google Tag Manager and cookie consent | `gtmId` in `src/data/site.ts`, `src/components/Consent.astro`, `src/pages/privacy.astro` |
| Design rules | `STYLEGUIDE.md` |
| Email signature (local only, not committed) | `brand/` |

Read the content rules at the end of `STYLEGUIDE.md` before adding names, links or trackers.
