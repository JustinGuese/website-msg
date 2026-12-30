import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import {
  DEFAULT_LOCALE,
  isLocaleCode,
  locales,
  nonDefaultLocales,
} from '../src/i18n/locales.mjs';
import {
  NAMESPACES,
  buildSourceLock,
  findContactLeaks,
  flattenStrings,
  validateTranslatedString,
} from '../scripts/translate.mjs';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const i18nDir = path.join(rootDir, 'src', 'i18n');
const lockPath = path.join(i18nDir, 'source-lock.json');
const distDir = path.join(rootDir, 'dist');

const siteSource = readFileSync(path.join(rootDir, 'src', 'data', 'site.ts'), 'utf8');
const siteUrlMatch = siteSource.match(/url:\s*(['"])([^'"]+)\1/);
assert.ok(siteUrlMatch, 'Could not find site.url in src/data/site.ts');
const SITE_URL = siteUrlMatch[2].replace(/\/$/, '');

const STATIC_ASSET_EXT_RE = /\.(?:png|jpe?g|webp|svg|ico|woff2?|css|js|mjs|json|xml|txt|pdf|avif|gif)$/i;

function readJson(filePath) {
  return JSON.parse(readFileSync(filePath, 'utf8'));
}

function extractSlugs(relPath) {
  const source = readFileSync(path.join(rootDir, relPath), 'utf8');
  return [...source.matchAll(/slug:\s*(['"])([^'"]+)\1/g)].map((m) => m[2]);
}

function getExpectedRoutes() {
  const caseSlugs = extractSlugs('src/data/case-studies.ts');
  const serviceSlugs = extractSlugs('src/data/service-pages.ts');
  return [
    '/',
    '/contact/',
    '/imprint/',
    '/privacy/',
    '/quant/',
    '/work/',
    ...caseSlugs.map((slug) => `/work/${slug}/`),
    ...serviceSlugs.map((slug) => `/services/${slug}/`),
  ];
}

function distFileForRoute(routePath) {
  if (routePath === '/') return path.join(distDir, 'index.html');
  const clean = routePath.replace(/^\/+/, '');
  return routePath.endsWith('/') ? path.join(distDir, clean, 'index.html') : path.join(distDir, clean);
}

function requireDist() {
  assert.ok(
    existsSync(distDir) && statSync(distDir).isDirectory(),
    'dist/ directory does not exist (run the site build first)',
  );
}

function compareStructure(source, target, label, errors) {
  if (typeof source === 'string') {
    if (typeof target !== 'string') {
      errors.push(`${label}: expected string, got ${typeof target}`);
    }
    return;
  }
  if (Array.isArray(source)) {
    if (!Array.isArray(target)) {
      errors.push(`${label}: expected array, got ${typeof target}`);
      return;
    }
    if (target.length !== source.length) {
      errors.push(`${label}: array length mismatch (expected ${source.length}, got ${target.length})`);
      return;
    }
    source.forEach((item, index) => compareStructure(item, target[index], `${label}.${index}`, errors));
    return;
  }
  if (source !== null && typeof source === 'object') {
    if (target === null || typeof target !== 'object' || Array.isArray(target)) {
      errors.push(`${label}: expected object, got ${Array.isArray(target) ? 'array' : typeof target}`);
      return;
    }
    const srcKeys = Object.keys(source);
    const dstKeys = Object.keys(target);
    for (const key of srcKeys) {
      if (!Object.prototype.hasOwnProperty.call(target, key)) {
        errors.push(`${label}.${key}: missing key`);
      }
    }
    for (const key of dstKeys) {
      if (!Object.prototype.hasOwnProperty.call(source, key)) {
        errors.push(`${label}.${key}: extra key`);
      }
    }
    for (const key of srcKeys) {
      if (Object.prototype.hasOwnProperty.call(target, key)) {
        compareStructure(source[key], target[key], `${label}.${key}`, errors);
      }
    }
  }
}

function parseAttributes(tagAttrs) {
  /** @type {Record<string, string>} */
  const attrs = {};
  for (const match of tagAttrs.matchAll(/([a-zA-Z_:][a-zA-Z0-9_.:-]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g)) {
    attrs[match[1].toLowerCase()] = match[2] ?? match[3] ?? match[4] ?? '';
  }
  return attrs;
}

test('all locale dictionaries match English schema, tags, links, placeholders, lock, and leak rules', () => {
  const errors = [];

  /** @type {Record<string, unknown>} */
  const enByNs = {};
  for (const ns of NAMESPACES) {
    const filePath = path.join(i18nDir, DEFAULT_LOCALE, `${ns}.json`);
    assert.ok(existsSync(filePath), `Missing English dictionary file: ${filePath}`);
    enByNs[ns] = readJson(filePath);

    const flat = flattenStrings(enByNs[ns]);
    for (const [dotPath, value] of flat) {
      if (value.trim().length === 0) {
        errors.push(`en/${ns}.json:${dotPath}: empty or whitespace-only string`);
      }
      const leaks = findContactLeaks(value);
      if (leaks.length > 0) {
        errors.push(`en/${ns}.json:${dotPath}: contains forbidden contact detail (${leaks.join(', ')})`);
      }
    }
  }

  assert.ok(existsSync(lockPath), 'Missing src/i18n/source-lock.json (run npm run translate)');
  const expectedLock = buildSourceLock(enByNs);
  const actualLock = readJson(lockPath);
  for (const ns of NAMESPACES) {
    const expectedKeys = Object.keys(expectedLock[ns] ?? {});
    const actualKeys = Object.keys(actualLock[ns] ?? {});
    for (const key of expectedKeys) {
      if (!Object.prototype.hasOwnProperty.call(actualLock[ns] ?? {}, key)) {
        errors.push(`source-lock.json:${ns}:${key}: missing lock entry (English key added without translating)`);
      } else if (actualLock[ns][key] !== expectedLock[ns][key]) {
        errors.push(`source-lock.json:${ns}:${key}: stale hash (English text changed without running npm run translate)`);
      }
    }
    for (const key of actualKeys) {
      if (!Object.prototype.hasOwnProperty.call(expectedLock[ns], key)) {
        errors.push(`source-lock.json:${ns}:${key}: obsolete lock entry (English key was removed)`);
      }
    }
  }

  for (const locale of nonDefaultLocales) {
    for (const ns of NAMESPACES) {
      const filePath = path.join(i18nDir, locale.code, `${ns}.json`);
      if (!existsSync(filePath)) {
        errors.push(`${locale.code}/${ns}.json: file missing`);
        continue;
      }

      let target;
      try {
        target = readJson(filePath);
      } catch (err) {
        errors.push(`${locale.code}/${ns}.json: invalid JSON (${err instanceof Error ? err.message : String(err)})`);
        continue;
      }

      compareStructure(enByNs[ns], target, `${locale.code}/${ns}.json`, errors);

      const enFlat = flattenStrings(enByNs[ns]);
      const targetFlat = flattenStrings(target);
      for (const [dotPath, sourceText] of enFlat) {
        if (!targetFlat.has(dotPath)) continue;
        const fullKey = `${ns}:${dotPath}`;
        for (const msg of validateTranslatedString(fullKey, sourceText, targetFlat.get(dotPath))) {
          errors.push(`${locale.code}/${msg}`);
        }
      }
    }
  }

  assert.deepEqual(errors, [], `i18n dictionary/lock validation failed:\n${errors.join('\n')}`);
});

test('every expected page exists in every language with valid lang, canonical, and hreflang', () => {
  requireDist();
  const routes = getExpectedRoutes();
  const errors = [];

  assert.ok(existsSync(path.join(distDir, '404.html')), 'dist/404.html (English-only) is missing');
  assert.ok(existsSync(path.join(distDir, 'llms.txt')), 'dist/llms.txt (English-only) is missing');
  for (const locale of nonDefaultLocales) {
    if (existsSync(path.join(distDir, locale.code, '404.html'))) {
      errors.push(`dist/${locale.code}/404.html should not exist (404 stays English-only)`);
    }
    if (existsSync(path.join(distDir, locale.code, 'llms.txt'))) {
      errors.push(`dist/${locale.code}/llms.txt should not exist (llms.txt stays English-only)`);
    }
  }

  for (const locale of locales) {
    for (const route of routes) {
      const localizedPath = `${locale.prefix}${route}`;
      const htmlPath = distFileForRoute(localizedPath);
      const rel = path.relative(distDir, htmlPath);
      if (!existsSync(htmlPath)) {
        errors.push(`Missing built page: ${rel}`);
        continue;
      }

      const html = readFileSync(htmlPath, 'utf8');
      const htmlTagMatch = html.match(/<html\b([^>]*)>/i);
      const htmlAttrs = htmlTagMatch ? parseAttributes(htmlTagMatch[1]) : {};
      if (htmlAttrs.lang !== locale.bcp47) {
        errors.push(`${rel}: expected <html lang="${locale.bcp47}">, got "${htmlAttrs.lang ?? ''}"`);
      }

      const linkTags = [...html.matchAll(/<link\b([^>]*)>/gi)].map((m) => parseAttributes(m[1]));
      const canonicalTag = linkTags.find((attrs) => attrs.rel === 'canonical');
      const expectedCanonical = `${SITE_URL}${localizedPath}`;
      if (!canonicalTag || canonicalTag.href !== expectedCanonical) {
        errors.push(
          `${rel}: expected canonical "${expectedCanonical}", got "${canonicalTag?.href ?? ''}"`,
        );
      }

      const alternates = new Map();
      for (const attrs of linkTags) {
        if (attrs.rel === 'alternate' && attrs.hreflang) {
          alternates.set(attrs.hreflang, attrs.href);
        }
      }

      for (const altLocale of locales) {
        const expectedHref = `${SITE_URL}${altLocale.prefix}${route}`;
        if (alternates.get(altLocale.hreflang) !== expectedHref) {
          errors.push(
            `${rel}: expected hreflang="${altLocale.hreflang}" href="${expectedHref}", got "${alternates.get(altLocale.hreflang) ?? ''}"`,
          );
        }
      }
      const expectedDefault = `${SITE_URL}${route}`;
      if (alternates.get('x-default') !== expectedDefault) {
        errors.push(
          `${rel}: expected hreflang="x-default" href="${expectedDefault}", got "${alternates.get('x-default') ?? ''}"`,
        );
      }
    }
  }

  assert.deepEqual(errors, [], `Localized page SEO check failed:\n${errors.join('\n')}`);
});

test('internal links on translated pages stay in that language and resolve', () => {
  requireDist();
  const routes = getExpectedRoutes();
  const routeSet = new Set(routes);
  const hreflangToLocale = new Map(locales.map((l) => [l.hreflang, l]));
  const errors = [];

  for (const locale of nonDefaultLocales) {
    const prefixWithSlash = `${locale.prefix}/`;

    for (const route of routes) {
      const localizedPath = `${locale.prefix}${route}`;
      const htmlPath = distFileForRoute(localizedPath);
      if (!existsSync(htmlPath)) {
        errors.push(`Missing built page: ${path.relative(distDir, htmlPath)}`);
        continue;
      }

      const html = readFileSync(htmlPath, 'utf8');
      const rel = path.relative(distDir, htmlPath);

      for (const match of html.matchAll(/<a\b([^>]*)>/gi)) {
        const attrs = parseAttributes(match[1]);
        const rawHref = attrs.href;
        if (!rawHref || !rawHref.startsWith('/') || rawHref.startsWith('//')) continue;

        const cleanHref = rawHref.split('#')[0].split('?')[0];
        if (!cleanHref) continue;

        const isAsset = STATIC_ASSET_EXT_RE.test(cleanHref);
        const switcherLocale = attrs.hreflang ? hreflangToLocale.get(attrs.hreflang) : undefined;
        let isSwitcherLink = false;
        if (switcherLocale) {
          if (switcherLocale.prefix) {
            const matchesPrefix = cleanHref === switcherLocale.prefix || cleanHref.startsWith(`${switcherLocale.prefix}/`);
            const baseRoute = cleanHref.slice(switcherLocale.prefix.length) || '/';
            isSwitcherLink = matchesPrefix && routeSet.has(baseRoute);
          } else {
            isSwitcherLink = !isLocaleCode(cleanHref.split('/')[1]) && routeSet.has(cleanHref);
          }
        }

        if (!isAsset && !isSwitcherLink && !cleanHref.startsWith(prefixWithSlash) && cleanHref !== locale.prefix) {
          errors.push(`${rel}: internal link "${rawHref}" leaves locale "${locale.code}"`);
        }

        const targetPath = isAsset ? path.join(distDir, cleanHref.replace(/^\/+/, '')) : distFileForRoute(cleanHref);
        if (!existsSync(targetPath)) {
          errors.push(`${rel}: broken internal link "${rawHref}" (missing ${path.relative(distDir, targetPath)})`);
        }
      }
    }
  }

  assert.deepEqual(errors, [], `Translated internal link check failed:\n${errors.join('\n')}`);
});

test('inline auto-switch script redirects based on saved choice, browser language, and referrer', () => {
  requireDist();
  const html = readFileSync(path.join(distDir, 'index.html'), 'utf8');
  const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].map((m) => ({
    attrs: parseAttributes(m[1]),
    body: m[2],
  }));
  const autoSwitch = scripts.find(
    (s) => !s.attrs.src && !s.attrs.type && s.body.includes('navigator.languages') && s.body.includes('location.replace'),
  );
  assert.ok(autoSwitch, 'Expected inline auto-switch script in dist/index.html');

  function runScript({
    languages = ['en-US'],
    pathname = '/',
    search = '',
    hash = '',
    origin = SITE_URL,
    referrer = '',
    savedLang = null,
    throwStorage = false,
  }) {
    /** @type {string | null} */
    let redirectedTo = null;
    const sandbox = {
      URL,
      navigator: { languages, language: languages[0] ?? '' },
      location: {
        origin,
        pathname,
        search,
        hash,
        replace(url) {
          redirectedTo = url;
        },
      },
      document: { referrer },
      localStorage: {
        getItem(key) {
          if (throwStorage) throw new Error('blocked');
          return key === 'lang' ? savedLang : null;
        },
      },
    };
    vm.runInNewContext(autoSwitch.body, sandbox);
    return redirectedTo;
  }

  assert.equal(runScript({ languages: ['de-DE'] }), '/de/');
  assert.equal(runScript({ languages: ['en-US', 'de-DE'] }), null);
  assert.equal(runScript({ languages: ['sv-SE', 'pl'] }), null);
  assert.equal(runScript({ languages: ['de-DE'], savedLang: 'en' }), null);
  assert.equal(runScript({ languages: ['de-DE'], referrer: `${SITE_URL}/contact/` }), null);
  assert.equal(runScript({ languages: ['de-DE'], savedLang: 'fr', referrer: `${SITE_URL}/` }), null);
  assert.equal(
    runScript({ languages: ['de-DE'], pathname: '/work/', search: '?ref=a', hash: '#top' }),
    '/de/work/?ref=a#top',
  );
  assert.equal(
    runScript({ languages: ['de-DE'], referrer: 'not a valid url', throwStorage: true }),
    '/de/',
  );
});
