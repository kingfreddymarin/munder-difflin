// NSC-268: Files page defaults to Paramount root; paths from anywhere in the app
// open inside Files; Show in Finder is wired to revealPath.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

// Transpile file-viewer-utils.ts — no React, no DOM, pure helpers only.
const require = createRequire(new URL('../../package.json', import.meta.url));
const ts = require('typescript');
const src = (rel) => readFileSync(new URL(rel, import.meta.url), 'utf8');
const js = ts.transpileModule(src('../src/features/files/file-viewer-utils.ts'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;
const mod = { exports: {} };
new Function('module', 'exports', 'require', js)(mod, mod.exports, require);

const { resolveInitialRoot, FILES_ROOT_KEY } = mod.exports;

// ── resolveInitialRoot ────────────────────────────────────────────────────────

test('resolveInitialRoot picks urlPath first', () => {
  assert.equal(resolveInitialRoot('/url/path', '/saved', '/hive'), '/url/path');
});

test('resolveInitialRoot falls back to savedRoot when no urlPath', () => {
  assert.equal(resolveInitialRoot(null, '/saved', '/hive'), '/saved');
  assert.equal(resolveInitialRoot(undefined, '/saved', '/hive'), '/saved');
});

test('resolveInitialRoot falls back to harnessHome when no urlPath or savedRoot', () => {
  assert.equal(resolveInitialRoot(null, null, '/hive'), '/hive');
  assert.equal(resolveInitialRoot(null, null, '/Users/x/hive'), '/Users/x/hive');
});

test('resolveInitialRoot returns null when nothing is available', () => {
  assert.equal(resolveInitialRoot(null, null, null), null);
});

test('resolveInitialRoot does not use harnessHome when savedRoot is present', () => {
  assert.equal(resolveInitialRoot(null, '/saved', null), '/saved');
});

test('resolveInitialRoot does not use savedRoot when urlPath is present', () => {
  assert.equal(resolveInitialRoot('/url', '/saved', '/hive'), '/url');
});

// ── FILES_ROOT_KEY ────────────────────────────────────────────────────────────

test('FILES_ROOT_KEY is a non-empty string safe for localStorage', () => {
  assert.equal(typeof FILES_ROOT_KEY, 'string');
  assert.ok(FILES_ROOT_KEY.length > 0);
  // No special characters that would cause issues
  assert.ok(/^[\w.:-]+$/.test(FILES_ROOT_KEY), `key "${FILES_ROOT_KEY}" has unexpected characters`);
});

// ── external-link.tsx: local path guard ──────────────────────────────────────

test('OpenWith local path guard matches absolute unix paths', () => {
  // This regex is copied from external-link.tsx — the guard that determines
  // whether OpenWith (and thus Browse in Files) renders at all.
  const LOCAL_PATH = /^(?:\/|[a-z]:[\\/]|\\\\)/i;
  assert.ok(LOCAL_PATH.test('/Users/x/hive'));
  assert.ok(LOCAL_PATH.test('/hive'));
  assert.ok(LOCAL_PATH.test('C:\\Users\\x'));
  assert.ok(LOCAL_PATH.test('c:/users/x'));
  assert.ok(LOCAL_PATH.test('\\\\server\\share'));
  assert.ok(!LOCAL_PATH.test('https://example.com'));
  assert.ok(!LOCAL_PATH.test('relative/path'));
  assert.ok(!LOCAL_PATH.test(''));
});
