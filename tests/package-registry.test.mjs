import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, rm, symlink, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { generateRegistry } from '../scripts/package-registry.mjs';

async function fixture(t) {
  const root = await mkdtemp(path.join(os.tmpdir(), 'cenz-apps-registry-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const featuresDir = path.join(root, 'features');
  const outputPath = path.join(root, 'out', 'registry.json');
  await mkdir(featuresDir);
  return { featuresDir, outputPath };
}

const manifest = (id, overrides = {}) => ({ schemaVersion: 2, id, name: id, description: 'A useful browser application.', entry: 'App.tsx', categories: ['utilities'], runtime: 'react', layout: 'utility', icon: 'wrench', ...overrides });
async function addFeature(featuresDir, dirName, app, files = { 'App.tsx': 'export default function App() {}' }) {
  const dir = path.join(featuresDir, dirName);
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, 'app.json'), JSON.stringify(app));
  for (const [name, contents] of Object.entries(files)) {
    const file = path.join(dir, name);
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, contents);
  }
  return dir;
}

test('discovers React features and generates a deterministic, ID-sorted route registry', async t => {
  const { featuresDir, outputPath } = await fixture(t);
  await addFeature(featuresDir, 'zeta-tool', manifest('zeta-tool'));
  await addFeature(featuresDir, 'alpha-tool', manifest('alpha-tool', { tags: ['unit'] }));
  const first = await generateRegistry({ featuresDir, outputPath });
  const second = await generateRegistry({ featuresDir, outputPath });
  assert.deepEqual(first.registry.apps.map(app => app.id), ['alpha-tool', 'zeta-tool']);
  assert.equal(first.registry.apps[0].url, '/apps/alpha-tool/');
  assert.equal(first.serialized, second.serialized);
  assert.equal(await readFile(outputPath, 'utf8'), first.serialized);
});

test('accepts an empty React catalogue', async t => {
  const { featuresDir, outputPath } = await fixture(t);
  const { registry } = await generateRegistry({ featuresDir, outputPath });
  assert.deepEqual(registry, { schemaVersion: 1, apps: [] });
});

test('rejects duplicate application IDs and unsafe thumbnails', async t => {
  const { featuresDir, outputPath } = await fixture(t);
  await addFeature(featuresDir, 'shared', manifest('shared'));
  await addFeature(featuresDir, 'z-other', manifest('shared'));
  await assert.rejects(generateRegistry({ featuresDir, outputPath }), /Duplicate application ID/);
  await rm(path.join(featuresDir, 'z-other'), { recursive: true });
  await addFeature(featuresDir, 'unsafe-thumbnail', manifest('unsafe-thumbnail', { thumbnail: '../outside.png' }));
  await assert.rejects(generateRegistry({ featuresDir, outputPath }), /dot or parent path segments/);
});

test('rejects invalid layout, missing module, unknown icon, category and reserved route', async t => {
  const { featuresDir, outputPath } = await fixture(t);
  const options = { featuresDir, outputPath };
  const app = manifest('modern');
  const dir = await addFeature(featuresDir, 'modern', app);
  for (const [overrides, error] of [
    [{ layout: 'unknown' }, /Invalid manifest/],
    [{ icon: 'not-an-icon' }, /Unknown icon/],
    [{ categories: ['not-configured'] }, /Unknown category/],
    [{ schemaVersion: 1 }, /Invalid manifest/],
    [{ entry: 'Missing.tsx' }, /Invalid manifest/]
  ]) {
    await writeFile(path.join(dir, 'app.json'), JSON.stringify({ ...app, ...overrides }));
    await assert.rejects(generateRegistry(options), error);
  }
  await writeFile(path.join(dir, 'app.json'), JSON.stringify(app));
  await rm(path.join(dir, 'App.tsx'));
  await assert.rejects(generateRegistry(options), /does not reference a regular/);
  await rm(dir, { recursive: true });
  await addFeature(featuresDir, 'ui-playground', manifest('ui-playground'));
  await assert.rejects(generateRegistry(options), /reserved route/);
});

test('rejects symbolic links and escapes metadata for safe inline registry use', async t => {
  const { featuresDir, outputPath } = await fixture(t);
  const linked = path.join(featuresDir, 'linked');
  await addFeature(featuresDir, 'linked', manifest('linked'));
  await symlink(path.join(linked, 'App.tsx'), path.join(linked, 'alias.tsx'));
  await assert.rejects(generateRegistry({ featuresDir, outputPath }), /symbolic link/);
  await rm(linked, { recursive: true });
  await addFeature(featuresDir, 'safe-content', manifest('safe-content', { description: '</script><tag>&' }));
  const { serialized } = await generateRegistry({ featuresDir, outputPath });
  assert.match(serialized, /\\u003c\/script\\u003e\\u003ctag\\u003e\\u0026/);
});
