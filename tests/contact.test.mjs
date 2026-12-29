import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const distDir = path.join(rootDir, 'dist');
const mailScriptPath = path.join(rootDir, 'src', 'scripts', 'mail.ts');

// Assemble expected contact values from parts so this test file contains no plaintext leaks.
const EMAIL_LOCAL = 'info';
const EMAIL_DOMAIN = ['montclair', 'systems', 'group'].join('');
const EMAIL_TLD = 'com';
const SITE_HOST = `${EMAIL_DOMAIN}.${EMAIL_TLD}`;
const EXPECTED_EMAIL = `${EMAIL_LOCAL}${String.fromCharCode(64)}${SITE_HOST}`;
const EXPECTED_DOMAIN_AT = `${String.fromCharCode(64)}${EMAIL_DOMAIN}`;

const COUNTRY = '1';
const AREA = [...'056'].reverse().join('');
const EXCHANGE = [...'073'].reverse().join('');
const SUBSCRIBER = [...'9011'].reverse().join('');
const EXPECTED_PHONE = `+${COUNTRY} ${AREA} ${EXCHANGE} ${SUBSCRIBER}`;
const EXPECTED_TEL = `+${COUNTRY}${AREA}${EXCHANGE}${SUBSCRIBER}`;

const sep = '(?:[\\s.\\-()\\u00a0/]|%20|%2d)*';
const LEAK_PATTERNS = [
  { name: 'email address', regex: new RegExp(EXPECTED_EMAIL.replace('.', '\\.'), 'i') },
  { name: 'email domain handle', regex: new RegExp(EXPECTED_DOMAIN_AT, 'i') },
  {
    name: 'phone number',
    regex: new RegExp(
      `(?:(?:\\+|%2b)${COUNTRY}${sep}|${COUNTRY}${sep})?(?:\\(${AREA}\\)|${AREA})${sep}${EXCHANGE}${sep}${SUBSCRIBER}`,
      'i',
    ),
  },
];

function walkFiles(dir) {
  const files = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...walkFiles(fullPath));
    } else if (entry.isFile()) {
      files.push(fullPath);
    }
  }
  return files;
}

function readSitemapUrls() {
  const sitemapIndexPath = path.join(distDir, 'sitemap-index.xml');
  const singleSitemapPath = path.join(distDir, 'sitemap.xml');
  const sitemapFiles = [];

  if (existsSync(sitemapIndexPath)) {
    const indexXml = readFileSync(sitemapIndexPath, 'utf8');
    const locs = [...indexXml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)].map((m) => m[1]);
    assert.ok(locs.length > 0, 'dist/sitemap-index.xml contains no <loc> entries');
    for (const loc of locs) {
      const filename = path.basename(new URL(loc).pathname);
      const childPath = path.join(distDir, filename);
      assert.ok(existsSync(childPath), `Referenced sitemap missing in dist/: ${filename}`);
      sitemapFiles.push(childPath);
    }
  } else if (existsSync(singleSitemapPath)) {
    sitemapFiles.push(singleSitemapPath);
  } else {
    assert.fail('No sitemap found in dist/ (expected sitemap-index.xml or sitemap.xml)');
  }

  return sitemapFiles.flatMap((file) => {
    const xml = readFileSync(file, 'utf8');
    return [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)].map((m) => m[1]);
  });
}

test('dist/ contains no plaintext email, domain handle, or phone number', () => {
  assert.ok(
    existsSync(distDir) && statSync(distDir).isDirectory(),
    'dist/ directory does not exist (run the site build first)',
  );

  const leaks = [];
  for (const file of walkFiles(distDir)) {
    const content = readFileSync(file, 'utf8');
    const relPath = path.relative(distDir, file);
    for (const { name, regex } of LEAK_PATTERNS) {
      if (regex.test(content)) {
        leaks.push(`${relPath} (${name})`);
      }
    }
  }

  assert.deepEqual(leaks, [], `Found plaintext contact info in dist/:\n${leaks.join('\n')}`);
});

test('dist/contact/index.html exists and /contact/ is listed in the sitemap', () => {
  assert.ok(
    existsSync(distDir) && statSync(distDir).isDirectory(),
    'dist/ directory does not exist (run the site build first)',
  );

  const failures = [];
  const contactHtml = path.join(distDir, 'contact', 'index.html');
  if (!existsSync(contactHtml)) {
    failures.push('dist/contact/index.html does not exist');
  }

  const urls = readSitemapUrls();
  const hasContactUrl = urls.some((raw) => {
    const parsed = new URL(raw);
    return parsed.hostname === SITE_HOST && parsed.pathname === '/contact/';
  });
  if (!hasContactUrl) {
    failures.push(`/contact/ URL for ${SITE_HOST} is not listed in the sitemap in dist/`);
  }

  assert.deepEqual(failures, [], failures.join('; '));
});

test('reversed constants in src/scripts/mail.ts decode to expected email and phone', () => {
  const source = readFileSync(mailScriptPath, 'utf8');

  const storedMatch = source.match(/const\s+stored\s*=\s*(['"])([^'"]+)\1/);
  assert.ok(storedMatch, 'Could not find `const stored = ...` in src/scripts/mail.ts');

  const storedPhoneMatch = source.match(/const\s+storedPhone\s*=\s*(['"])([^'"]+)\1/);
  assert.ok(storedPhoneMatch, 'Could not find `const storedPhone = ...` in src/scripts/mail.ts');

  const decodedEmail = [...storedMatch[2]].reverse().join('').replace(' ', String.fromCharCode(64));
  const decodedPhone = String.fromCharCode(43) + [...storedPhoneMatch[2]].reverse().join('');
  const decodedTel = decodedPhone.replace(/ /g, '');

  assert.equal(decodedEmail, EXPECTED_EMAIL);
  assert.equal(decodedPhone, EXPECTED_PHONE);
  assert.equal(decodedTel, EXPECTED_TEL);
});
