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
// The names to keep out are not published: they live in a gitignored file, one pattern per line.
const namesFile = path.join(path.dirname(fileURLToPath(import.meta.url)), 'banned-names.local.txt');
const names = existsSync(namesFile) ? readFileSync(namesFile, 'utf8').split('\n').filter(Boolean) : [];
const banned = new RegExp([...names, 'sharpe', '\\balpha\\b'].join('|'), 'i');

test('case study pages show no banned name or trading performance', () => {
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
