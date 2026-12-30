/**
 * Site structure and non-translatable identifiers.
 * Contact address and phone number live only in src/scripts/mail.ts.
 * Postal address lives only in src/i18n/<lang>/legal.json (rendered on /imprint/ only).
 * User-facing titles, descriptions, email templates, and nav labels live in src/i18n/<lang>/common.json.
 */
export const site = {
  name: 'Montclair Systems',
  legalName: 'Montclair Systems LLC',
  url: 'https://montclairsystemsgroup.com',
} as const;

/** Google Tag Manager container, loaded after consent by src/components/Consent.astro. */
export const gtmId = 'GTM-WTC8MHWC';

export const call = {
  url: 'https://cal.com/montclairsystems/30min',
} as const;

export type NavItemId = 'consulting' | 'work' | 'saas' | 'quant' | 'approach' | 'contact';

export const nav: readonly { id: NavItemId; href: string }[] = [
  { id: 'consulting', href: '/#capabilities' },
  { id: 'work', href: '/work/' },
  { id: 'saas', href: '/#software' },
  { id: 'quant', href: '/#quant' },
  { id: 'approach', href: '/#approach' },
  { id: 'contact', href: '/contact/' },
] as const;
