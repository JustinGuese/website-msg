import {
  DEFAULT_LOCALE,
  getLocale,
  isLocaleCode,
  localeCodes,
  localeMap,
  locales,
  nonDefaultLocales,
  type LocaleCode,
  type LocaleConfig,
} from './locales.mjs';

import enCommon from './en/common.json';
import enHome from './en/home.json';
import enLegal from './en/legal.json';
import enServices from './en/services.json';
import enWork from './en/work.json';

import deCommon from './de/common.json';
import deHome from './de/home.json';
import deLegal from './de/legal.json';
import deServices from './de/services.json';
import deWork from './de/work.json';

import frCommon from './fr/common.json';
import frHome from './fr/home.json';
import frLegal from './fr/legal.json';
import frServices from './fr/services.json';
import frWork from './fr/work.json';

import nlCommon from './nl/common.json';
import nlHome from './nl/home.json';
import nlLegal from './nl/legal.json';
import nlServices from './nl/services.json';
import nlWork from './nl/work.json';

import esCommon from './es/common.json';
import esHome from './es/home.json';
import esLegal from './es/legal.json';
import esServices from './es/services.json';
import esWork from './es/work.json';

import zhCommon from './zh/common.json';
import zhHome from './zh/home.json';
import zhLegal from './zh/legal.json';
import zhServices from './zh/services.json';
import zhWork from './zh/work.json';

import hiCommon from './hi/common.json';
import hiHome from './hi/home.json';
import hiLegal from './hi/legal.json';
import hiServices from './hi/services.json';
import hiWork from './hi/work.json';

import jaCommon from './ja/common.json';
import jaHome from './ja/home.json';
import jaLegal from './ja/legal.json';
import jaServices from './ja/services.json';
import jaWork from './ja/work.json';

import itCommon from './it/common.json';
import itHome from './it/home.json';
import itLegal from './it/legal.json';
import itServices from './it/services.json';
import itWork from './it/work.json';

import ptCommon from './pt/common.json';
import ptHome from './pt/home.json';
import ptLegal from './pt/legal.json';
import ptServices from './pt/services.json';
import ptWork from './pt/work.json';

import ruCommon from './ru/common.json';
import ruHome from './ru/home.json';
import ruLegal from './ru/legal.json';
import ruServices from './ru/services.json';
import ruWork from './ru/work.json';

const en = {
  common: enCommon,
  home: enHome,
  services: enServices,
  work: enWork,
  legal: enLegal,
};

/**
 * Full dictionary shape derived from English.
 * Every non-English locale is checked against this type at build/check time.
 */
export type Dictionary = typeof en;

const dictionaries: Record<LocaleCode, Dictionary> = {
  en,
  de: { common: deCommon, home: deHome, services: deServices, work: deWork, legal: deLegal },
  fr: { common: frCommon, home: frHome, services: frServices, work: frWork, legal: frLegal },
  nl: { common: nlCommon, home: nlHome, services: nlServices, work: nlWork, legal: nlLegal },
  es: { common: esCommon, home: esHome, services: esServices, work: esWork, legal: esLegal },
  zh: { common: zhCommon, home: zhHome, services: zhServices, work: zhWork, legal: zhLegal },
  hi: { common: hiCommon, home: hiHome, services: hiServices, work: hiWork, legal: hiLegal },
  ja: { common: jaCommon, home: jaHome, services: jaServices, work: jaWork, legal: jaLegal },
  it: { common: itCommon, home: itHome, services: itServices, work: itWork, legal: itLegal },
  pt: { common: ptCommon, home: ptHome, services: ptServices, work: ptWork, legal: ptLegal },
  ru: { common: ruCommon, home: ruHome, services: ruServices, work: ruWork, legal: ruLegal },
};

const stackLabelIds = new Map<string, keyof Dictionary['common']['stackLabels']>(
  (Object.entries(en.common.stackLabels) as [keyof Dictionary['common']['stackLabels'], string][]).map(
    ([id, label]) => [label, id],
  ),
);

/** Returns the localized label for a generic stack chip, or the tool/product name unchanged. */
export function stackLabel(lang: LocaleCode, item: string): string {
  const id = stackLabelIds.get(item);
  return id ? getDictionary(lang).common.stackLabels[id] : item;
}

const nonDefaultPattern = new RegExp(
  `^/(${nonDefaultLocales.map((locale) => locale.code).join('|')})(?=/|$)`,
);

const externalSchemePattern = /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i;

/** Returns the typed dictionary for the given locale code (defaulting to `en`). */
export function getDictionary(lang?: LocaleCode | string): Dictionary {
  return dictionaries[resolveLocale(lang)];
}

/** Resolves an optional Astro route param (`lang`) into a valid `LocaleCode`. */
export function resolveLocale(lang?: string | null): LocaleCode {
  return isLocaleCode(lang) ? lang : DEFAULT_LOCALE;
}

/** Extracts the active locale code from a URL pathname. */
export function getLocaleFromPath(pathname: string): LocaleCode {
  const match = pathname.match(nonDefaultPattern);
  return match && isLocaleCode(match[1]) ? match[1] : DEFAULT_LOCALE;
}

/** Removes any non-default locale prefix from a URL pathname. */
export function stripLocalePrefix(pathname: string): string {
  const stripped = pathname.replace(nonDefaultPattern, '');
  if (stripped === '') return '/';
  return stripped.startsWith('/') ? stripped : `/${stripped}`;
}

/**
 * Prefixes an internal path with the locale segment (English stays unprefixed).
 * Preserves query strings and `#section` fragments, avoids double-prefixing,
 * and leaves external URLs (`https://`, `mailto:`, `tel:`, protocol-relative)
 * and bare `#anchors` untouched.
 */
export function localePath(lang: LocaleCode, path: string): string {
  if (path.startsWith('#') || externalSchemePattern.test(path)) {
    return path;
  }

  const hashIndex = path.indexOf('#');
  const withoutHash = hashIndex >= 0 ? path.slice(0, hashIndex) : path;
  const hash = hashIndex >= 0 ? path.slice(hashIndex) : '';

  const queryIndex = withoutHash.indexOf('?');
  const rawPathname = queryIndex >= 0 ? withoutHash.slice(0, queryIndex) : withoutHash;
  const query = queryIndex >= 0 ? withoutHash.slice(queryIndex) : '';

  const normalized = rawPathname === '' ? '/' : rawPathname.startsWith('/') ? rawPathname : `/${rawPathname}`;
  const unprefixed = stripLocalePrefix(normalized);
  const { prefix } = getLocale(lang);

  return `${prefix}${unprefixed}${query}${hash}`;
}

/** Astro `getStaticPaths()` entries for `src/pages/[...lang]/` routes. */
export function getLocalePaths(): {
  params: { lang: string | undefined };
  props: { lang: LocaleCode };
}[] {
  return locales.map((locale) => ({
    params: { lang: locale.code === DEFAULT_LOCALE ? undefined : locale.code },
    props: { lang: locale.code },
  }));
}

export {
  DEFAULT_LOCALE,
  getLocale,
  isLocaleCode,
  localeCodes,
  localeMap,
  locales,
  nonDefaultLocales,
  type LocaleCode,
  type LocaleConfig,
};
