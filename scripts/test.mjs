// Self-test for the Twee reader and the story checker.
// Usage: node --test scripts/test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, cpSync, symlinkSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { ROOT, parseTwee, links, escapeHtml } from './twee.mjs';

test('parseTwee reads names, tags and text', () => {
  const p = parseTwee(':: Start [intro dark] {"position":"1,1"}\nHello\n\n:: End\nBye\n');
  assert.deepEqual(p, [{ name: 'Start', tags: ['intro', 'dark'], text: 'Hello' }, { name: 'End', tags: [], text: 'Bye' }]);
});

test('parseTwee rejects duplicate passages', () => {
  assert.throws(() => parseTwee(':: A\nx\n:: A\ny\n'), /Duplicate passage: A/);
});

test('links reads all three Chapbook link forms', () => {
  assert.deepEqual(links('[[Go->Hall]] [[Lift<-Take the lift]] [[Vault]]'), ['Hall', 'Lift', 'Vault']);
});

test('escapeHtml escapes what Twine escapes', () => {
  assert.equal(escapeHtml(`<a href="x">Eli's & Mira's</a>`), '&lt;a href=&quot;x&quot;&gt;Eli&#39;s &amp; Mira&#39;s&lt;/a&gt;');
});

// Run the checker on a copy of the story with one change applied.
function checkWith(edit) {
  const dir = mkdtempSync(join(tmpdir(), 'story-'));
  try {
    cpSync(join(ROOT, 'src'), join(dir, 'src'), { recursive: true });
    symlinkSync(join(ROOT, 'media'), join(dir, 'media'), 'junction'); // junction: works on Windows without admin rights
    const file = join(dir, 'src/story.twee');
    writeFileSync(file, edit(readFileSync(file, 'utf8')));
    return spawnSync(process.execPath, [join(ROOT, 'scripts/check.mjs'), dir], { encoding: 'utf8' });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

test('the story as written passes the checker', () => {
  const r = checkWith(s => s);
  assert.equal(r.status, 0, r.stderr);
});

test('the checker catches a broken link', () => {
  const r = checkWith(s => { assert.ok(s.includes('->Vault]]')); return s.replace('->Vault]]', '->Valut]]'); });
  assert.equal(r.status, 1);
  assert.match(r.stderr, /link to missing passage "Valut"/);
});

test('the checker catches a dead end', () => {
  const r = checkWith(s => { const a = '[[Climb down the unsupported counterweight cable->Shaft]]'; assert.ok(s.includes(a)); return s.replace(a, '').replace('[[Study the lift controls->Lift]]', ''); });
  assert.equal(r.status, 1);
  assert.match(r.stderr, /Vault: dead end/);
});
