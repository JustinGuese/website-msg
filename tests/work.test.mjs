import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../dist');
const pages = readdirSync(path.join(dist, 'work'), { recursive: true })
  .filter((file) => file.endsWith('.html'))
  .map((file) => path.join(dist, 'work', file));

// Case studies are anonymous and never show trading performance.
const banned =
  /sharpe|\balpha\b/i;

test('case study pages name no client and quote no trading performance', () => {
  assert.equal(pages.length, 9, 'expected the index and 8 case studies');
  for (const file of pages) {
    const hit = readFileSync(file, 'utf8').match(banned);
    assert.equal(hit, null, `${path.relative(dist, file)} contains "${hit?.[0]}"`);
  }
});

test('every internal link from the case studies resolves', () => {
  for (const file of pages) {
    for (const [, href] of readFileSync(file, 'utf8').matchAll(/href="(\/[^"#?]*)/g)) {
      const target = path.join(dist, href, href.endsWith('/') ? 'index.html' : '');
      assert.ok(existsSync(target), `${path.relative(dist, file)} links to missing ${href}`);
    }
  }
});
