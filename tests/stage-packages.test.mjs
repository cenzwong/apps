import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { stagePackages } from '../scripts/stage-packages.mjs';

async function fixture(t) {
  const root = await mkdtemp(path.join(os.tmpdir(), 'cenz-apps-stage-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const sourceDir = path.join(root, 'packages');
  const destinationDir = path.join(root, 'public');
  const statePath = path.join(root, '.state/staged-packages.json');
  await mkdir(sourceDir);
  return { sourceDir, destinationDir, statePath };
}

async function addApp(sourceDir, id, entry = 'index.html') {
  const dir = path.join(sourceDir, id);
  await mkdir(path.join(dir, 'assets'), { recursive: true });
  await writeFile(path.join(dir, 'app.json'), JSON.stringify({ schemaVersion: 1, id, name: id, description: 'Fixture app', entry, categories: ['utilities'] }));
  await mkdir(path.dirname(path.join(dir, entry)), { recursive: true });
  await writeFile(path.join(dir, entry), '<!doctype html><img src="assets/icon.svg">');
  await writeFile(path.join(dir, 'assets/icon.svg'), '<svg/>');
}

test('stages package files and preserves relative structure', async t => {
  const { sourceDir, destinationDir, statePath } = await fixture(t);
  await addApp(sourceDir, 'demo-app');
  const ids = await stagePackages({ sourceDir, destinationDir, statePath });
  assert.deepEqual(ids, ['demo-app']);
  assert.equal(await readFile(path.join(destinationDir, 'demo-app/assets/icon.svg'), 'utf8'), '<svg/>');
  assert.deepEqual(JSON.parse(await readFile(path.join(destinationDir, 'registry.json'), 'utf8')).apps[0].url, '/apps/demo-app/');
});

test('uses the manifest entry for non-index launch URLs', async t => {
  const { sourceDir, destinationDir, statePath } = await fixture(t);
  await addApp(sourceDir, 'guide-app', 'pages/start here.html');
  await stagePackages({ sourceDir, destinationDir, statePath });
  const registry = JSON.parse(await readFile(path.join(destinationDir, 'registry.json'), 'utf8'));
  assert.equal(registry.apps[0].url, '/apps/guide-app/pages/start%20here.html');
});

test('removes stale staged routes without touching other public files', async t => {
  const { sourceDir, destinationDir, statePath } = await fixture(t);
  await mkdir(destinationDir, { recursive: true });
  await writeFile(path.join(destinationDir, 'site.webmanifest'), '{}');
  await addApp(sourceDir, 'old-app');
  await stagePackages({ sourceDir, destinationDir, statePath });
  await rm(path.join(sourceDir, 'old-app'), { recursive: true });
  await addApp(sourceDir, 'new-app');
  await stagePackages({ sourceDir, destinationDir, statePath });
  await assert.rejects(readFile(path.join(destinationDir, 'old-app/index.html')));
  assert.equal(await readFile(path.join(destinationDir, 'new-app/index.html'), 'utf8'), '<!doctype html><img src="assets/icon.svg">');
  assert.equal(await readFile(path.join(destinationDir, 'site.webmanifest'), 'utf8'), '{}');
});

test('fails on conflicts with unmanaged public routes', async t => {
  const { sourceDir, destinationDir, statePath } = await fixture(t);
  await addApp(sourceDir, 'demo-app');
  await mkdir(path.join(destinationDir, 'demo-app'), { recursive: true });
  await writeFile(path.join(destinationDir, 'demo-app/keep.txt'), 'platform content');
  await assert.rejects(stagePackages({ sourceDir, destinationDir, statePath }), /conflicts with an existing public path/);
  assert.equal(await readFile(path.join(destinationDir, 'demo-app/keep.txt'), 'utf8'), 'platform content');
});
