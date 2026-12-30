/**
 * Single source of truth for supported site locales.
 * Imported by Astro pages, src/i18n/index.ts, astro.config.mjs, scripts, and tests.
 */

/**
 * @typedef {'en' | 'de' | 'fr' | 'nl' | 'es' | 'zh' | 'hi' | 'ja' | 'it' | 'pt' | 'ru'} LocaleCode
 */

/**
 * @typedef {Object} LocaleConfig
 * @property {LocaleCode} code Short URL/folder code.
 * @property {string} bcp47 BCP 47 language tag (HTML lang, JSON-LD inLanguage, Intl).
 * @property {string} hreflang Search-engine audience: language only, so every country using it is matched.
 * @property {string} ogLocale Open Graph locale tag (og:locale).
 * @property {string} nativeName Language name written in the language itself.
 * @property {string} prefix URL path prefix (empty string for the default locale).
 */

/** @type {LocaleCode} */
export const DEFAULT_LOCALE = 'en';

/** @type {readonly LocaleConfig[]} */
export const locales = /** @type {const} */ ([
  {
    code: 'en',
    bcp47: 'en-US',
    hreflang: 'en',
    ogLocale: 'en_US',
    nativeName: 'English',
    prefix: '',
  },
  {
    code: 'de',
    bcp47: 'de-DE',
    hreflang: 'de',
    ogLocale: 'de_DE',
    nativeName: 'Deutsch',
    prefix: '/de',
  },
  {
    code: 'fr',
    bcp47: 'fr-FR',
    hreflang: 'fr',
    ogLocale: 'fr_FR',
    nativeName: 'Français',
    prefix: '/fr',
  },
  {
    code: 'nl',
    bcp47: 'nl-NL',
    hreflang: 'nl',
    ogLocale: 'nl_NL',
    nativeName: 'Nederlands',
    prefix: '/nl',
  },
  {
    code: 'es',
    bcp47: 'es-ES',
    hreflang: 'es',
    ogLocale: 'es_ES',
    nativeName: 'Español',
    prefix: '/es',
  },
  {
    code: 'zh',
    bcp47: 'zh-CN',
    hreflang: 'zh-Hans',
    ogLocale: 'zh_CN',
    nativeName: '简体中文',
    prefix: '/zh',
  },
  {
    code: 'hi',
    bcp47: 'hi-IN',
    hreflang: 'hi',
    ogLocale: 'hi_IN',
    nativeName: 'हिन्दी',
    prefix: '/hi',
  },
  {
    code: 'ja',
    bcp47: 'ja-JP',
    hreflang: 'ja',
    ogLocale: 'ja_JP',
    nativeName: '日本語',
    prefix: '/ja',
  },
  {
    code: 'it',
    bcp47: 'it-IT',
    hreflang: 'it',
    ogLocale: 'it_IT',
    nativeName: 'Italiano',
    prefix: '/it',
  },
  {
    code: 'pt',
    bcp47: 'pt-BR',
    hreflang: 'pt',
    ogLocale: 'pt_BR',
    nativeName: 'Português (Brasil)',
    prefix: '/pt',
  },
  {
    code: 'ru',
    bcp47: 'ru-RU',
    hreflang: 'ru',
    ogLocale: 'ru_RU',
    nativeName: 'Русский',
    prefix: '/ru',
  },
]);

/** @type {readonly LocaleCode[]} */
export const localeCodes = locales.map((locale) => locale.code);

/** @type {readonly LocaleConfig[]} */
export const nonDefaultLocales = locales.filter((locale) => locale.code !== DEFAULT_LOCALE);

/** @type {Record<LocaleCode, LocaleConfig>} */
export const localeMap = /** @type {Record<LocaleCode, LocaleConfig>} */ (
  Object.fromEntries(locales.map((locale) => [locale.code, locale]))
);

/**
 * Mapping suitable for `@astrojs/sitemap`'s `i18n.locales` option.
 * @type {Record<LocaleCode, string>}
 */
export const sitemapLocales = /** @type {Record<LocaleCode, string>} */ (
  Object.fromEntries(locales.map((locale) => [locale.code, locale.hreflang]))
);

/**
 * @param {string | undefined | null} value
 * @returns {value is LocaleCode}
 */
export function isLocaleCode(value) {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(localeMap, value);
}

/**
 * Returns the locale config for a code, falling back to the default locale.
 * @param {string | undefined | null} code
 * @returns {LocaleConfig}
 */
export function getLocale(code) {
  return isLocaleCode(code) ? localeMap[code] : localeMap[DEFAULT_LOCALE];
}
