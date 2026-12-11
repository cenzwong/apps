import Ajv from 'ajv';
import { lstat, mkdir, readFile, readdir, realpath, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const schemaPath = path.join(projectRoot, 'schemas/app.schema.json');
const categoriesPath = path.join(projectRoot, 'config/categories.json');
const manifestFields = ['schemaVersion', 'id', 'name', 'description', 'entry', 'categories', 'tags', 'type', 'icon', 'language', 'status', 'featured', 'version', 'thumbnail', 'offline', 'createdAt', 'updatedAt', 'legacyPaths', 'sourceUrl', 'runtime', 'layout', 'capabilities'];
const reservedIds = new Set(['assets', 'search', 'registry', 'ui-playground']);
const iconNames = new Set(['car-front', 'circle-dollar-sign', 'house', 'settings', 'wrench', 'plane', 'heart', 'briefcase', 'flask-conical', 'utensils', 'battery-charging', 'gauge', 'fuel', 'map-pinned', 'chart-no-axes-column', 'server-cog', 'layout-grid', 'qr-code', 'shuffle', 'chart-no-axes-combined', 'calculator', 'bed-double', 'bowl-food', 'chef-hat']);

function isWithin(parent, child) {
  const relative = path.relative(parent, child);
  return relative !== '' && relative !== '..' && !relative.startsWith(`..${path.sep}`) && !path.isAbsolute(relative);
}

async function assertNoSymlinks(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const target = path.join(directory, entry.name);
    const info = await lstat(target);
    if (info.isSymbolicLink()) throw new Error(`Application contains a symbolic link: ${target}`);
    if (info.isDirectory()) await assertNoSymlinks(target);
    else if (!info.isFile()) throw new Error(`Application contains an unsupported file: ${target}`);
  }
}

async function assertApplicationFile(appDir, relativePath, label) {
  if (typeof relativePath !== 'string' || !relativePath || /[\\%?#\0]/u.test(relativePath)) throw new Error(`${label} must be a safe application-relative file path.`);
  const segments = relativePath.split('/');
  if (segments.some(segment => !segment || segment === '.' || segment === '..')) throw new Error(`${label} must not contain empty, dot or parent path segments: ${relativePath}`);
  const resolved = path.resolve(appDir, ...segments);
  if (!isWithin(appDir, resolved)) throw new Error(`${label} escapes its application: ${relativePath}`);
  const info = await lstat(resolved).catch(() => null);
  if (!info?.isFile() || info.isSymbolicLink()) throw new Error(`${label} does not reference a regular application file: ${relativePath}`);
  if (!isWithin(await realpath(appDir), await realpath(resolved))) throw new Error(`${label} resolves outside its application: ${relativePath}`);
}

export async function generateRegistry({ featuresDir = path.join(projectRoot, 'src/features'), outputPath = path.join(projectRoot, 'public/registry.json') } = {}) {
  const [schema, categories] = await Promise.all([
    readFile(schemaPath, 'utf8').then(JSON.parse),
    readFile(categoriesPath, 'utf8').then(JSON.parse)
  ]);
  const categoryIds = new Set();
  for (const category of categories) {
    if (!category || typeof category.id !== 'string' || typeof category.name !== 'string' || categoryIds.has(category.id)) throw new Error('Category configuration must contain unique IDs and display names.');
    categoryIds.add(category.id);
  }
  const rootInfo = await lstat(featuresDir).catch(() => null);
  if (!rootInfo || rootInfo.isSymbolicLink() || !rootInfo.isDirectory()) throw new Error(`Applications root must be a real directory: ${featuresDir}`);
  const canonicalRoot = await realpath(featuresDir);
  const ajv = new Ajv({ allErrors: true, strict: true });
  const validate = ajv.compile(schema);
  const seenIds = new Set();
  const apps = [];
  const directories = (await readdir(canonicalRoot, { withFileTypes: true })).sort((a, b) => a.name < b.name ? -1 : a.name > b.name ? 1 : 0);

  for (const directory of directories) {
    if (directory.name.startsWith('.')) continue;
    const appDir = path.join(canonicalRoot, directory.name);
    const appInfo = await lstat(appDir);
    if (appInfo.isSymbolicLink() || !appInfo.isDirectory()) throw new Error(`Each application must be a real directory: ${appDir}`);
    await assertNoSymlinks(appDir);
    const manifestPath = path.join(appDir, 'app.json');
    const manifestInfo = await lstat(manifestPath).catch(() => null);
    if (!manifestInfo?.isFile() || manifestInfo.isSymbolicLink()) throw new Error(`Missing regular app.json manifest in ${directory.name}`);
    let manifest;
    try { manifest = JSON.parse(await readFile(manifestPath, 'utf8')); }
    catch (error) { throw new Error(`Invalid JSON in ${manifestPath}: ${error.message}`); }
    if (!validate(manifest)) throw new Error(`Invalid manifest ${manifestPath}: ${ajv.errorsText(validate.errors, { separator: '; ' })}`);
    if (manifest.schemaVersion !== 2) throw new Error(`Manifest ${manifestPath} must use schema version 2.`);
    if (!iconNames.has(manifest.icon)) throw new Error(`Unknown icon '${manifest.icon}' in ${manifest.id}.`);
    if (reservedIds.has(manifest.id)) throw new Error(`Application ID '${manifest.id}' conflicts with a reserved route.`);
    if (seenIds.has(manifest.id)) throw new Error(`Duplicate application ID '${manifest.id}'.`);
    seenIds.add(manifest.id);
    if (manifest.id !== directory.name) throw new Error(`Manifest ID '${manifest.id}' must match application directory '${directory.name}'.`);
    for (const category of manifest.categories) if (!categoryIds.has(category)) throw new Error(`Unknown category '${category}' in ${manifest.id}.`);
    await assertApplicationFile(appDir, manifest.entry, `Entry for ${manifest.id}`);
    if (manifest.thumbnail) await assertApplicationFile(appDir, manifest.thumbnail, `Thumbnail for ${manifest.id}`);
    const normalized = {};
    for (const field of manifestFields) if (Object.hasOwn(manifest, field)) normalized[field] = manifest[field];
    apps.push({ ...normalized, url: `/apps/${manifest.id}/` });
  }
  apps.sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0);

  const registry = { schemaVersion: 1, apps };
  const serialized = `${JSON.stringify(registry, null, 2).replace(/[<>&\u2028\u2029]/gu, character => `\\u${character.charCodeAt(0).toString(16).padStart(4, '0')}`)}\n`;
  await mkdir(path.dirname(outputPath), { recursive: true });
  await writeFile(outputPath, serialized, 'utf8');
  return { registry, serialized };
}
