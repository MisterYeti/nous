import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const sw = readFileSync(join(root, 'sw.js'), 'utf8');
const assets = [...sw.matchAll(/'\.\/([^']*)'/g)].map((m) => m[1]);

const walk = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(join(dir, e.name)) : [relative(root, join(dir, e.name))],
  );

test('service worker precaches every JS module and the stylesheet', () => {
  const required = [...walk(join(root, 'js')), 'css/styles.css', 'index.html'];
  const missing = required.filter((file) => !assets.includes(file));
  assert.deepEqual(missing, [], `add to ASSETS in sw.js: ${missing.join(', ')}`);
});

test('service worker precaches only files that exist', () => {
  const files = new Set(walk(root));
  const ghosts = assets.filter((a) => a !== '' && !files.has(a));
  assert.deepEqual(ghosts, []);
});

test('precache bypasses the HTTP cache', () => {
  assert.match(sw, /cache: 'reload'/);
});
