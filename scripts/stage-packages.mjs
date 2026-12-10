import { cp, lstat, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { generateRegistry } from './package-registry.mjs';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const packagesDir = path.join(projectRoot, 'packages');
const publicDir = path.join(projectRoot, 'public');
const stagedFile = path.join(projectRoot, '.astro/staged-packages.json');

export async function stagePackages({ sourceDir = packagesDir, destinationDir = publicDir, statePath = stagedFile } = {}) {
  const { registry } = await generateRegistry({ packagesDir: sourceDir, outputPath: path.join(destinationDir, 'registry.json') });
  await mkdir(destinationDir, { recursive: true });
  let previousIds = [];
  try {
    const previous = JSON.parse(await readFile(statePath, 'utf8'));
    if (!Array.isArray(previous) || previous.some(id => typeof id !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id))) throw new Error('Invalid generated package staging marker.');
    previousIds = [...new Set(previous)];
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
  const currentIds = registry.apps.map(app => app.id);
  for (const id of currentIds) {
    const target = path.join(destinationDir, id);
    const existing = await lstat(target).catch(() => null);
    if (existing && !previousIds.includes(id)) throw new Error(`Package route '${id}' conflicts with an existing public path.`);
    if (existing && (existing.isSymbolicLink() || !existing.isDirectory())) throw new Error(`Package route '${id}' conflicts with a non-directory public path.`);
  }
  await mkdir(path.dirname(statePath), { recursive: true });
  await writeFile(statePath, `${JSON.stringify(currentIds, null, 2)}\n`, 'utf8');
  for (const id of previousIds) await rm(path.join(destinationDir, id), { recursive: true, force: true });
  for (const id of currentIds) {
    const target = path.join(destinationDir, id);
    await cp(path.join(sourceDir, id), target, { recursive: true, errorOnExist: true, force: false });
  }
  return currentIds;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const ids = await stagePackages();
    console.log(`Staged ${ids.length} application package(s) into public/.`);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
