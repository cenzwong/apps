import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import test from 'node:test';

const projectRoot = path.resolve(import.meta.dirname, '..');
const featuresDir = path.join(projectRoot, 'src/features');
const featureIds = (await readdir(featuresDir, { withFileTypes: true })).filter(entry => entry.isDirectory()).map(entry => entry.name).sort();

test('every registered app uses the shared Cenz Console component and token foundation', async () => {
  assert.ok(featureIds.length >= 18);
  for (const id of featureIds) {
    const appDir = path.join(featuresDir, id);
    const manifest = JSON.parse(await readFile(path.join(appDir, 'app.json'), 'utf8'));
    let component = await readFile(path.join(appDir, 'App.tsx'), 'utf8');
    const reexport = component.match(/export \{ default \} from '([^']+)'/u);
    if (reexport) component = await readFile(path.resolve(appDir, `${reexport[1]}.tsx`), 'utf8');
    assert.equal(manifest.id, id);
    assert.equal(manifest.schemaVersion, 2);
    assert.equal(manifest.runtime, 'react');
    assert.match(component, /components\/ui/u, 'Apps should use shared controls');
  }
  const layout = await readFile(path.join(projectRoot, 'src/layouts/ConsoleLayout.astro'), 'utf8');
  const globals = await readFile(path.join(projectRoot, 'src/styles/globals.css'), 'utf8');
  assert.match(layout, /styles\/globals\.css/u);
  assert.match(layout, /styles\/console\.css/u);
  assert.match(globals, /tokens\.css/u);
});
