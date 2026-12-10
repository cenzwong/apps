import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, rm, symlink, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { generateRegistry } from '../scripts/package-registry.mjs';

async function fixture(t) {
  const root = await mkdtemp(path.join(os.tmpdir(), 'cenz-apps-registry-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const packagesDir = path.join(root, 'packages');
  const outputPath = path.join(root, 'out', 'registry.json');
  await mkdir(packagesDir);
  return { packagesDir, outputPath };
}

async function addPackage(packagesDir, dirName, app, files = { 'index.html': '<!doctype html>' }) {
  const dir = path.join(packagesDir, dirName);
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, 'app.json'), JSON.stringify(app));
  for (const [name, contents] of Object.entries(files)) {
    const file = path.join(dir, name);
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, contents);
  }
  return dir;
}

const manifest = (id, overrides = {}) => ({ schemaVersion: 1, id, name: id, description: 'A useful browser application.', entry: 'index.html', categories: ['utilities'], ...overrides });

test('automatically discovers valid packages and generates a deterministic, ID-sorted registry', async t => {
  const { packagesDir, outputPath } = await fixture(t);
  await addPackage(packagesDir, 'zeta-tool', manifest('zeta-tool'));
  await addPackage(packagesDir, 'alpha-tool', manifest('alpha-tool', { tags: ['unit'] }));
  const first = await generateRegistry({ packagesDir, outputPath });
  const second = await generateRegistry({ packagesDir, outputPath });
  assert.deepEqual(first.registry.apps.map(app => app.id), ['alpha-tool', 'zeta-tool']);
  assert.equal(first.registry.apps[0].url, '/apps/alpha-tool/');
  assert.equal(first.serialized, second.serialized);
  assert.equal(await readFile(outputPath, 'utf8'), first.serialized);
});

test('rejects duplicate IDs even when manifests live in different directories', async t => {
  const { packagesDir, outputPath } = await fixture(t);
  await addPackage(packagesDir, 'duplicate', manifest('duplicate'));
  await addPackage(packagesDir, 'second', manifest('duplicate'));
  await assert.rejects(generateRegistry({ packagesDir, outputPath }), /Duplicate application ID/);
});

test('rejects missing entry points and traversal paths', async t => {
  const { packagesDir, outputPath } = await fixture(t);
  await addPackage(packagesDir, 'missing-entry', manifest('missing-entry', { entry: 'missing.html' }));
  await assert.rejects(generateRegistry({ packagesDir, outputPath }), /does not reference a regular package file/);
  await rm(path.join(packagesDir, 'missing-entry'), { recursive: true });
  await addPackage(packagesDir, 'unsafe-entry', manifest('unsafe-entry', { entry: '../index.html' }));
  await assert.rejects(generateRegistry({ packagesDir, outputPath }), /dot or parent path segments/);
});

test('rejects unknown categories, reserved IDs and symlinks', async t => {
  const { packagesDir, outputPath } = await fixture(t);
  await addPackage(packagesDir, 'unknown-category', manifest('unknown-category', { categories: ['not-configured'] }));
  await assert.rejects(generateRegistry({ packagesDir, outputPath }), /Unknown category/);
  await rm(path.join(packagesDir, 'unknown-category'), { recursive: true });
  await addPackage(packagesDir, 'registry', manifest('registry'));
  await assert.rejects(generateRegistry({ packagesDir, outputPath }), /reserved route/);
  await rm(path.join(packagesDir, 'registry'), { recursive: true });
  const linked = path.join(packagesDir, 'linked');
  await mkdir(linked);
  await symlink(path.join(linked, 'index.html'), path.join(linked, 'alias.html'));
  await writeFile(path.join(linked, 'app.json'), JSON.stringify(manifest('linked')));
  await writeFile(path.join(linked, 'index.html'), '<p>Linked</p>');
  await assert.rejects(generateRegistry({ packagesDir, outputPath }), /symbolic link/);
});

test('accepts an empty pre-migration catalogue', async t => {
  const { packagesDir, outputPath } = await fixture(t);
  const { registry } = await generateRegistry({ packagesDir, outputPath });
  assert.deepEqual(registry, { schemaVersion: 1, apps: [] });
});
