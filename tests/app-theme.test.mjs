import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import test from 'node:test';

const projectRoot = path.resolve(import.meta.dirname, '..');
const packagesDir = path.join(projectRoot, 'packages');
const canonicalTheme = await readFile(path.join(projectRoot, 'templates/cenz-apps-theme.css'), 'utf8');
const packageIds = (await readdir(packagesDir, { withFileTypes: true }))
  .filter(entry => entry.isDirectory())
  .map(entry => entry.name)
  .sort();

test('every application package carries the local catalogue theme', async () => {
  assert.ok(packageIds.length > 0);
  for (const id of packageIds) {
    const packageDir = path.join(packagesDir, id);
    const html = await readFile(path.join(packageDir, 'index.html'), 'utf8');
    const manifest = JSON.parse(await readFile(path.join(packageDir, 'app.json'), 'utf8'));
    const localTheme = await readFile(path.join(packageDir, 'cenz-apps-theme.css'), 'utf8');

    assert.equal(manifest.id, id);
    assert.match(html, new RegExp(`<html\\b[^>]*data-cenz-theme="catalogue"[^>]*data-cenz-app="${id}"`, 'i'));
    assert.equal((html.match(/data-cenz-theme-stylesheet/g) ?? []).length, 1, `${id} should link the theme once`);
    assert.match(html, /href="\.\/cenz-apps-theme\.css"/);
    assert.equal(localTheme, canonicalTheme, `${id} should carry the canonical theme copy`);
  }
});
