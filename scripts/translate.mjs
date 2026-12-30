#!/usr/bin/env node
/**
 * Incremental i18n translator powered by `agy -p`.
 *
 * Usage:
 *   npm run translate                # translate all non-default locales
 *   npm run translate -- de fr       # translate selected locales only
 *   npm run translate -- --dry-run   # show changes without calling agy or writing files
 *
 * Lock format (src/i18n/source-lock.json):
 *   {
 *     "common": { "nav.cta": "<sha256>", ... },
 *     "home": { ... },
 *     "services": { ... },
 *     "work": { ... },
 *     "legal": { ... }
 *   }
 *
 * Keys whose values are copied verbatim from English (not translated):
 *   legal:imprint.addressLines.*
 */
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DEFAULT_LOCALE, isLocaleCode, localeMap, nonDefaultLocales } from '../src/i18n/locales.mjs';

export const NAMESPACES = ['common', 'home', 'services', 'work', 'legal'];
const VERBATIM_KEY_PREFIXES = ['legal:imprint.addressLines.'];
const MAX_PROMPT_BYTES = 120_000;

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const i18nDir = path.join(rootDir, 'src', 'i18n');
const glossaryPath = path.join(i18nDir, 'glossary.md');
const lockPath = path.join(i18nDir, 'source-lock.json');

// Assemble known contact patterns from parts so this script contains no plaintext leaks.
const EMAIL_LOCAL = 'info';
const EMAIL_DOMAIN = ['montclair', 'systems', 'group'].join('');
const EMAIL_TLD = 'com';
const SITE_HOST = `${EMAIL_DOMAIN}.${EMAIL_TLD}`;
const KNOWN_EMAIL = `${EMAIL_LOCAL}${String.fromCharCode(64)}${SITE_HOST}`;
const KNOWN_DOMAIN_AT = `${String.fromCharCode(64)}${EMAIL_DOMAIN}`;
const COUNTRY = '1';
const AREA = [...'056'].reverse().join('');
const EXCHANGE = [...'073'].reverse().join('');
const SUBSCRIBER = [...'9011'].reverse().join('');
const sep = '(?:[\\s.\\-()\\u00a0/]|%20|%2d)*';
const GENERIC_EMAIL_RE = new RegExp(`[A-Z0-9._%+-]+${String.fromCharCode(64)}[A-Z0-9.-]+\\.[A-Z]{2,}`, 'i');

export const CONTACT_LEAK_PATTERNS = [
  { name: 'known email address', regex: new RegExp(KNOWN_EMAIL.replaceAll('.', '\\.'), 'i') },
  { name: 'known email domain handle', regex: new RegExp(KNOWN_DOMAIN_AT, 'i') },
  {
    name: 'known phone number',
    regex: new RegExp(
      `(?:(?:\\+|%2b)${COUNTRY}${sep}|${COUNTRY}${sep})?(?:\\(${AREA}\\)|${AREA})${sep}${EXCHANGE}${sep}${SUBSCRIBER}`,
      'i',
    ),
  },
  { name: 'email address', regex: GENERIC_EMAIL_RE },
];

/** @param {string} value */
export function hashString(value) {
  return createHash('sha256').update(value, 'utf8').digest('hex');
}

/** @param {string} fullKey e.g. `legal:imprint.addressLines.0` */
export function isVerbatimKey(fullKey) {
  return VERBATIM_KEY_PREFIXES.some((prefix) => fullKey.startsWith(prefix));
}

/**
 * Flatten nested JSON objects/arrays into a sorted Map of dotted key path -> string.
 * @param {unknown} node
 * @param {string} [prefix]
 * @returns {Map<string, string>}
 */
export function flattenStrings(node, prefix = '') {
  const out = new Map();
  if (typeof node === 'string') {
    out.set(prefix, node);
    return out;
  }
  if (Array.isArray(node)) {
    node.forEach((item, index) => {
      const nextKey = prefix ? `${prefix}.${index}` : String(index);
      for (const [k, v] of flattenStrings(item, nextKey)) {
        out.set(k, v);
      }
    });
    return out;
  }
  if (node !== null && typeof node === 'object') {
    for (const [key, value] of Object.entries(node)) {
      const nextKey = prefix ? `${prefix}.${key}` : key;
      for (const [k, v] of flattenStrings(value, nextKey)) {
        out.set(k, v);
      }
    }
    return out;
  }
  throw new Error(`Unsupported JSON value at "${prefix}": expected string, array, or object`);
}

/** @param {Record<string, unknown>} enByNs */
export function buildSourceLock(enByNs) {
  /** @type {Record<string, Record<string, string>>} */
  const lock = {};
  for (const ns of NAMESPACES) {
    const flat = flattenStrings(enByNs[ns]);
    /** @type {Record<string, string>} */
    const entries = {};
    for (const key of [...flat.keys()].sort()) {
      entries[key] = hashString(flat.get(key));
    }
    lock[ns] = entries;
  }
  return lock;
}

/**
 * Rebuild `target` so it has only keys/lengths present in `source`, matching `source`'s shape.
 * Missing leaves are left out (objects) or set to `null` (arrays) so missing entries are detected.
 * @param {unknown} target
 * @param {unknown} source
 * @returns {{ value: unknown; removed: number }}
 */
export function pruneToSource(target, source) {
  let removed = 0;

  if (typeof source === 'string') {
    return { value: typeof target === 'string' ? target : undefined, removed: 0 };
  }

  if (Array.isArray(source)) {
    const srcArr = Array.isArray(target) ? target : [];
    if (Array.isArray(target) && target.length > source.length) {
      removed += target.length - source.length;
    }
    const next = source.map((sourceItem, index) => {
      if (index >= srcArr.length) return typeof sourceItem === 'string' ? '' : pruneToSource(undefined, sourceItem).value;
      const res = pruneToSource(srcArr[index], sourceItem);
      removed += res.removed;
      return typeof sourceItem === 'string' ? (typeof res.value === 'string' ? res.value : '') : res.value;
    });
    return { value: next, removed };
  }

  if (source !== null && typeof source === 'object') {
    const srcObj = target !== null && typeof target === 'object' && !Array.isArray(target) ? target : {};
    for (const key of Object.keys(srcObj)) {
      if (!Object.prototype.hasOwnProperty.call(source, key)) {
        removed += 1;
      }
    }
    /** @type {Record<string, unknown>} */
    const next = {};
    for (const [key, sourceValue] of Object.entries(source)) {
      if (Object.prototype.hasOwnProperty.call(srcObj, key)) {
        const res = pruneToSource(srcObj[key], sourceValue);
        removed += res.removed;
        if (res.value !== undefined) {
          next[key] = res.value;
        }
      } else if (typeof sourceValue !== 'string') {
        const res = pruneToSource(undefined, sourceValue);
        next[key] = res.value;
      }
    }
    return { value: next, removed };
  }

  return { value: target, removed };
}

/** @param {unknown} obj @param {string} dotPath @param {string} value */
function setByPath(obj, dotPath, value) {
  const parts = dotPath.split('.');
  let cur = /** @type {any} */ (obj);
  for (let i = 0; i < parts.length - 1; i++) {
    const part = parts[i];
    const index = /^\d+$/.test(part) ? Number(part) : part;
    cur = cur[index];
  }
  const last = parts[parts.length - 1];
  cur[/^\d+$/.test(last) ? Number(last) : last] = value;
}

/** @param {string} str */
export function extractPlaceholders(str) {
  return [...str.matchAll(/\{[a-zA-Z0-9_]+\}/g)].map((m) => m[0]).sort();
}

/** @param {string} str */
export function extractHtmlSignature(str) {
  const openTags = [];
  const closeTags = [];
  const hrefs = [];

  for (const match of str.matchAll(/<(\/?)([a-zA-Z][a-zA-Z0-9-]*)(\s[^>]*)?>/g)) {
    const isClose = match[1] === '/';
    const tag = match[2].toLowerCase();
    const attrs = match[3] ?? '';
    if (isClose) {
      closeTags.push(tag);
    } else {
      openTags.push(tag);
      for (const hrefMatch of attrs.matchAll(/\bhref\s*=\s*(["'])(.*?)\1/gi)) {
        hrefs.push(hrefMatch[2]);
      }
    }
  }

  return {
    openTags: openTags.sort(),
    closeTags: closeTags.sort(),
    hrefs: hrefs.sort(),
  };
}

/** @param {string} value */
export function findContactLeaks(value) {
  const hits = [];
  for (const { name, regex } of CONTACT_LEAK_PATTERNS) {
    if (regex.test(value)) {
      hits.push(name);
    }
  }
  return hits;
}

/**
 * Validate a single translated string against its English source string.
 * @param {string} fullKey
 * @param {string} sourceText
 * @param {unknown} translatedText
 * @returns {string[]} list of validation error messages
 */
export function validateTranslatedString(fullKey, sourceText, translatedText) {
  const errors = [];
  if (typeof translatedText !== 'string') {
    return [`${fullKey}: expected string, got ${typeof translatedText}`];
  }
  if (translatedText.trim().length === 0) {
    return [`${fullKey}: empty or whitespace-only string`];
  }

  if (isVerbatimKey(fullKey) && translatedText !== sourceText) {
    errors.push(`${fullKey}: must match English verbatim`);
  }

  const srcPlaceholders = extractPlaceholders(sourceText);
  const dstPlaceholders = extractPlaceholders(translatedText);
  if (JSON.stringify(srcPlaceholders) !== JSON.stringify(dstPlaceholders)) {
    errors.push(
      `${fullKey}: placeholder mismatch (expected ${JSON.stringify(srcPlaceholders)}, got ${JSON.stringify(dstPlaceholders)})`,
    );
  }

  const srcHtml = extractHtmlSignature(sourceText);
  const dstHtml = extractHtmlSignature(translatedText);
  if (JSON.stringify(srcHtml.openTags) !== JSON.stringify(dstHtml.openTags)) {
    errors.push(
      `${fullKey}: opening HTML tags mismatch (expected ${JSON.stringify(srcHtml.openTags)}, got ${JSON.stringify(dstHtml.openTags)})`,
    );
  }
  if (JSON.stringify(srcHtml.closeTags) !== JSON.stringify(dstHtml.closeTags)) {
    errors.push(
      `${fullKey}: closing HTML tags mismatch (expected ${JSON.stringify(srcHtml.closeTags)}, got ${JSON.stringify(dstHtml.closeTags)})`,
    );
  }
  if (JSON.stringify(srcHtml.hrefs) !== JSON.stringify(dstHtml.hrefs)) {
    errors.push(
      `${fullKey}: href mismatch (expected ${JSON.stringify(srcHtml.hrefs)}, got ${JSON.stringify(dstHtml.hrefs)})`,
    );
  }

  const leaks = findContactLeaks(translatedText);
  if (leaks.length > 0) {
    errors.push(`${fullKey}: contains forbidden contact detail (${leaks.join(', ')})`);
  }

  return errors;
}

function readJson(filePath) {
  return JSON.parse(readFileSync(filePath, 'utf8'));
}

function writeJson(filePath, data) {
  mkdirSync(path.dirname(filePath), { recursive: true });
  writeFileSync(filePath, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
}

function loadLocaleDictionaries(code) {
  /** @type {Record<string, unknown>} */
  const data = {};
  for (const ns of NAMESPACES) {
    const filePath = path.join(i18nDir, code, `${ns}.json`);
    if (existsSync(filePath)) {
      data[ns] = readJson(filePath);
    }
  }
  return data;
}

function parseJsonObjectFromOutput(raw) {
  const trimmed = raw.trim();
  const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenceMatch ? fenceMatch[1].trim() : trimmed;
  try {
    return JSON.parse(candidate);
  } catch {
    const firstBrace = candidate.indexOf('{');
    const lastBrace = candidate.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      return JSON.parse(candidate.slice(firstBrace, lastBrace + 1));
    }
    throw new Error('Could not parse JSON object from agy output');
  }
}

function buildPrompt(locale, glossary, payload) {
  return [
    `You are translating website UI and marketing strings for Montclair Systems from English (en-US) into ${locale.nativeName} (${locale.bcp47}, locale code "${locale.code}").`,
    '',
    'Follow the glossary and compliance rules strictly:',
    '---',
    glossary.trim(),
    '---',
    '',
    'Output rules (MANDATORY):',
    '1. Return ONLY a single valid JSON object with the exact same keys as the input JSON object below. No prose, no explanations, no markdown fence if possible.',
    '2. Every value must be a non-empty translated string.',
    '3. Preserve all {placeholder} tokens verbatim (e.g. {year}, {value}, {name}, {number}, {count}, {client}, {privacyUrl}, {imprintUrl}).',
    '4. Preserve all HTML tags (e.g. <a>, <em>) and exact href attributes verbatim. Do NOT add locale prefixes like /de/ to href values.',
    '5. Do NOT add any email address, @domain, phone number, personal name, or claim not present in English.',
    '6. Keep newlines (\\n) where present in the English string.',
    '',
    'Input JSON (keys are "<namespace>:<dotted.path>", values are en-US strings):',
    JSON.stringify(payload, null, 2),
  ].join('\n');
}

function runAgy(prompt) {
  return new Promise((resolve, reject) => {
    const byteLength = Buffer.byteLength(prompt, 'utf8');
    if (byteLength > MAX_PROMPT_BYTES) {
      reject(new Error(`Prompt size (${byteLength} bytes) exceeds safe CLI argument limit (${MAX_PROMPT_BYTES} bytes)`));
      return;
    }

    const child = spawn('agy', ['-p', prompt], {
      cwd: rootDir,
      stdio: ['ignore', 'pipe', 'pipe'],
      shell: false,
    });

    let stdout = '';
    let stderr = '';
    child.stdout.setEncoding('utf8');
    child.stderr.setEncoding('utf8');
    child.stdout.on('data', (chunk) => {
      stdout += chunk;
    });
    child.stderr.on('data', (chunk) => {
      stderr += chunk;
    });
    child.on('error', reject);
    child.on('close', (code) => {
      if (code !== 0) {
        reject(new Error(`agy exited with code ${code}${stderr.trim() ? `: ${stderr.trim()}` : ''}`));
        return;
      }
      resolve(stdout);
    });
  });
}

function parseArgs(argv) {
  let dryRun = false;
  const requestedCodes = [];

  for (const arg of argv) {
    if (arg === '--dry-run') {
      dryRun = true;
    } else if (arg.startsWith('-')) {
      throw new Error(`Unknown flag: ${arg}. Usage: npm run translate -- [--dry-run] [locale...]`);
    } else if (!isLocaleCode(arg) || arg === DEFAULT_LOCALE) {
      const valid = nonDefaultLocales.map((l) => l.code).join(', ');
      throw new Error(`Invalid target locale "${arg}". Valid targets: ${valid}`);
    } else if (!requestedCodes.includes(arg)) {
      requestedCodes.push(arg);
    }
  }

  const targetLocales =
    requestedCodes.length > 0 ? requestedCodes.map((code) => localeMap[code]) : [...nonDefaultLocales];
  return { dryRun, targetLocales };
}

function isLocaleKeyValid(flatEn, ns, flatTarget, dotPath) {
  if (!flatTarget || !flatTarget.has(dotPath)) return false;
  const errors = validateTranslatedString(`${ns}:${dotPath}`, flatEn.get(dotPath), flatTarget.get(dotPath));
  return errors.length === 0;
}

async function main() {
  const { dryRun, targetLocales } = parseArgs(process.argv.slice(2));
  const glossary = readFileSync(glossaryPath, 'utf8');
  const enByNs = loadLocaleDictionaries(DEFAULT_LOCALE);
  const enLock = buildSourceLock(enByNs);
  const existingLock = existsSync(lockPath) ? readJson(lockPath) : {};

  /** @type {Record<string, Map<string, string>>} */
  const enFlatByNs = {};
  for (const ns of NAMESPACES) {
    if (!enByNs[ns]) {
      throw new Error(`Missing English source file: src/i18n/${DEFAULT_LOCALE}/${ns}.json`);
    }
    enFlatByNs[ns] = flattenStrings(enByNs[ns]);
  }

  // Always prune removed/extra keys across ALL non-default locales so deletions propagate everywhere.
  const prunedByLocale = new Map();
  for (const locale of nonDefaultLocales) {
    const rawLocale = loadLocaleDictionaries(locale.code);
    /** @type {Record<string, unknown>} */
    const nextLocale = {};
    let removedTotal = 0;

    for (const ns of NAMESPACES) {
      const pruned = pruneToSource(rawLocale[ns], enByNs[ns]);
      nextLocale[ns] = pruned.value;
      removedTotal += pruned.removed;
    }

    // Sync verbatim keys (imprint address) directly from English.
    let verbatimSynced = 0;
    for (const ns of NAMESPACES) {
      const targetFlat = flattenStrings(nextLocale[ns]);
      for (const [dotPath, srcVal] of enFlatByNs[ns]) {
        const fullKey = `${ns}:${dotPath}`;
        if (isVerbatimKey(fullKey) && targetFlat.get(dotPath) !== srcVal) {
          setByPath(nextLocale[ns], dotPath, srcVal);
          verbatimSynced += 1;
        }
      }
    }

    prunedByLocale.set(locale.code, { nextLocale, removedTotal, verbatimSynced, existed: Object.keys(rawLocale).length > 0 });
  }

  // Determine per-target-locale keys needing translation.
  const workItems = [];
  for (const locale of targetLocales) {
    const { nextLocale, removedTotal, verbatimSynced } = prunedByLocale.get(locale.code);
    /** @type {Record<string, string>} */
    const payload = {};

    for (const ns of NAMESPACES) {
      const flatTarget = flattenStrings(nextLocale[ns]);
      for (const [dotPath, srcVal] of enFlatByNs[ns]) {
        const fullKey = `${ns}:${dotPath}`;
        if (isVerbatimKey(fullKey)) continue;
        const hashChanged = existingLock?.[ns]?.[dotPath] !== enLock[ns][dotPath];
        const targetVal = flatTarget.get(dotPath);
        const targetMissingOrInvalid =
          targetVal === undefined || validateTranslatedString(fullKey, srcVal, targetVal).length > 0;

        if (hashChanged || targetMissingOrInvalid) {
          payload[fullKey] = srcVal;
        }
      }
    }

    workItems.push({ locale, nextLocale, payload, removedTotal, verbatimSynced });
  }

  if (dryRun) {
    for (const item of workItems) {
      const count = Object.keys(item.payload).length;
      console.log(
        `[dry-run] ${item.locale.code}: ${count} key(s) to translate, ${item.removedTotal} removed key(s) to prune, ${item.verbatimSynced} verbatim sync(s)`,
      );
    }
    return;
  }

  // Write pruned files for non-selected locales that already exist on disk.
  const selectedCodes = new Set(targetLocales.map((l) => l.code));
  for (const locale of nonDefaultLocales) {
    if (selectedCodes.has(locale.code)) continue;
    const info = prunedByLocale.get(locale.code);
    if (info.existed && (info.removedTotal > 0 || info.verbatimSynced > 0)) {
      for (const ns of NAMESPACES) {
        writeJson(path.join(i18nDir, locale.code, `${ns}.json`), info.nextLocale[ns]);
      }
      console.log(`${locale.code}: pruned ${info.removedTotal} removed key(s), synced ${info.verbatimSynced} verbatim key(s)`);
    }
  }

  // Translate selected locales in parallel (one `agy -p` run per locale).
  const results = await Promise.allSettled(
    workItems.map(async (item) => {
      const keys = Object.keys(item.payload);
      if (keys.length === 0) {
        if (item.removedTotal > 0 || item.verbatimSynced > 0) {
          for (const ns of NAMESPACES) {
            writeJson(path.join(i18nDir, item.locale.code, `${ns}.json`), item.nextLocale[ns]);
          }
        }
        return { code: item.locale.code, translated: 0, translatedKeys: new Set(), removed: item.removedTotal };
      }

      const prompt = buildPrompt(item.locale, glossary, item.payload);
      const rawOutput = await runAgy(prompt);
      const parsed = parseJsonObjectFromOutput(rawOutput);

      if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
        throw new Error(`${item.locale.code}: agy output must be a JSON object`);
      }

      const expectedKeys = new Set(keys);
      const actualKeys = new Set(Object.keys(parsed));
      const errors = [];

      for (const key of expectedKeys) {
        if (!actualKeys.has(key)) errors.push(`missing key: ${key}`);
      }
      for (const key of actualKeys) {
        if (!expectedKeys.has(key)) errors.push(`unexpected key: ${key}`);
      }

      for (const key of keys) {
        if (!actualKeys.has(key)) continue;
        errors.push(...validateTranslatedString(key, item.payload[key], parsed[key]));
      }

      if (errors.length > 0) {
        throw new Error(`${item.locale.code}: validation failed:\n  - ${errors.join('\n  - ')}`);
      }

      for (const key of keys) {
        const colonIdx = key.indexOf(':');
        const ns = key.slice(0, colonIdx);
        const dotPath = key.slice(colonIdx + 1);
        setByPath(item.nextLocale[ns], dotPath, parsed[key]);
      }

      for (const ns of NAMESPACES) {
        writeJson(path.join(i18nDir, item.locale.code, `${ns}.json`), item.nextLocale[ns]);
      }

      return { code: item.locale.code, translated: keys.length, translatedKeys: new Set(keys), removed: item.removedTotal };
    }),
  );

  let failed = 0;
  /** @type {Map<string, Set<string>>} */
  const translatedKeysByLocale = new Map();
  for (const result of results) {
    if (result.status === 'fulfilled') {
      const { code, translated, translatedKeys, removed } = result.value;
      translatedKeysByLocale.set(code, translatedKeys);
      console.log(`${code}: translated ${translated} key(s), pruned ${removed} removed key(s)`);
    } else {
      failed += 1;
      console.error(`ERROR: ${result.reason instanceof Error ? result.reason.message : String(result.reason)}`);
    }
  }

  // Update source-lock.json only when a key already matched the lock or was
  // translated in this run across ALL non-default locales (and passes validation).
  const finalLocaleFlat = new Map();
  for (const locale of nonDefaultLocales) {
    const rawData = loadLocaleDictionaries(locale.code);
    /** @type {Record<string, Map<string, string>>} */
    const byNs = {};
    for (const ns of NAMESPACES) {
      if (rawData[ns]) {
        byNs[ns] = flattenStrings(rawData[ns]);
      }
    }
    finalLocaleFlat.set(locale.code, byNs);
  }

  /** @type {Record<string, Record<string, string>>} */
  const nextLock = {};
  for (const ns of NAMESPACES) {
    nextLock[ns] = {};
    for (const dotPath of Object.keys(enLock[ns]).sort()) {
      const fullKey = `${ns}:${dotPath}`;
      const alreadyCurrent = existingLock?.[ns]?.[dotPath] === enLock[ns][dotPath];
      const allValid = nonDefaultLocales.every((locale) =>
        isLocaleKeyValid(enFlatByNs[ns], ns, finalLocaleFlat.get(locale.code)?.[ns], dotPath),
      );
      const allUpToDate =
        isVerbatimKey(fullKey) ||
        alreadyCurrent ||
        nonDefaultLocales.every((locale) => translatedKeysByLocale.get(locale.code)?.has(fullKey));

      if (allValid && allUpToDate) {
        nextLock[ns][dotPath] = enLock[ns][dotPath];
      } else if (existingLock?.[ns]?.[dotPath]) {
        nextLock[ns][dotPath] = existingLock[ns][dotPath];
      }
    }
  }

  writeJson(lockPath, nextLock);

  if (failed > 0) {
    process.exitCode = 1;
  }
}

const isEntryPoint = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isEntryPoint) {
  main().catch((err) => {
    console.error(err instanceof Error ? err.message : String(err));
    process.exit(1);
  });
}
