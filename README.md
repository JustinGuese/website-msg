# montclairsystemsgroup.com

Static Astro site.

```bash
npm install
npm run dev      # local development
npm run build    # output in dist/
```

## Deploy (Hostinger)

Upload the **contents** of `dist/` (including `.htaccess`) to the domain's `public_html`.

Do not point the domain at GitHub Pages from a personal account: the DNS record would
name that account.

## Where things live

| What | File |
| --- | --- |
| Postal address (imprint only) | `src/pages/imprint.astro` |
| Company name, page title | `src/data/site.ts` |
| Contact page | `src/pages/contact.astro` |
| Contact address and phone number (stored reversed) | `src/scripts/mail.ts`, `src/components/MailLink.astro`, `src/components/PhoneLink.astro` |
| Services, service pages | `src/data/capabilities.ts`, `src/data/service-pages.ts` |
| Quant section, page and overfitting lab | `src/components/Quant.astro`, `src/pages/quant.astro`, `src/scripts/overfit.ts` |
| Case study pages (`/work/`) | `src/data/case-studies.ts`, `src/pages/work/` |
| Project cards, products, client logos | `src/data/work.ts`, `products.ts`, `clients.ts`, `public/logos/` |
| 3D scene | `src/scripts/scene/` |
| Design rules | `STYLEGUIDE.md` |
| Email signature | `brand/` |

Read the content rules at the end of `STYLEGUIDE.md` before adding names, links or trackers.
