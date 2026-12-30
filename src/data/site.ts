/**
 * The contact address and phone number are deliberately not here: see src/scripts/mail.ts.
 * No street address or state either: only src/pages/imprint.astro shows those.
 */
export const site = {
  name: 'Montclair Systems',
  legalName: 'Montclair Systems LLC',
  url: 'https://montclairsystemsgroup.com',
  title: 'Data, AI & Kubernetes Consulting, SaaS and Quant | Montclair Systems',
  description:
    'US consulting in data engineering, AI and Kubernetes. We also build SaaS products and quantitative trading systems. Start with a free 30-minute call.',
} as const;

/** Google Tag Manager container, loaded after consent by src/components/Consent.astro. */
export const gtmId = 'GTM-WTC8MHWC';

export const call = {
  url: 'https://cal.com/montclairsystems/30min',
  subject: '30-minute call',
  body: 'Hi Montclair,\n\nWhat we run today:\n\nWhat costs too much or is stuck:\n\nTimes that work for a 30-minute call (with time zone):\n',
} as const;

export const nav = [
  { href: '/#capabilities', label: 'Consulting' },
  { href: '/work/', label: 'Work' },
  { href: '/#software', label: 'SaaS' },
  { href: '/#quant', label: 'Quant' },
  { href: '/#approach', label: 'Approach' },
  { href: '/contact/', label: 'Contact' },
] as const;
