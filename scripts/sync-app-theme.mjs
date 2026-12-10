import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const packagesDir = path.join(projectRoot, 'packages');
const themeTemplatePath = path.join(projectRoot, 'templates/cenz-apps-theme.css');
const themeFileName = 'cenz-apps-theme.css';
const checkOnly = process.argv.includes('--check');

function applyThemeMetadata(html, appId) {
  const htmlTag = html.match(/<html\b[^>]*>/i)?.[0];
  if (!htmlTag) throw new Error('Application entry has no <html> element.');
  const updatedTag = htmlTag
    .replace(/\sdata-cenz-theme=(?:"[^"]*"|'[^']*'|[^\s>]+)/i, '')
    .replace(/\sdata-cenz-app=(?:"[^"]*"|'[^']*'|[^\s>]+)/i, '')
    .replace(/>$/, ` data-cenz-theme="catalogue" data-cenz-app="${appId}">`);
  let updated = html.replace(htmlTag, updatedTag);

  const existingThemeLinks = [...updated.matchAll(/<link\b[^>]*data-cenz-theme-stylesheet[^>]*>/gi)];
  updated = updated.replace(/[ \t]*<link\b[^>]*data-cenz-theme-stylesheet[^>]*>[ \t]*(?:\r?\n)?/gi, '');
  const closeHead = updated.search(/<\/head>/i);
  if (closeHead < 0) throw new Error('Application entry has no </head> element.');
  const themeLink = `  <link rel="stylesheet" href="./${themeFileName}" data-cenz-theme-stylesheet>\n`;
  updated = `${updated.slice(0, closeHead)}${themeLink}${updated.slice(closeHead)}`;
  if (existingThemeLinks.length > 1) throw new Error('Application entry has duplicate catalogue theme links.');
  return updated;
}

const themeSource = await readFile(themeTemplatePath, 'utf8');
const entries = await readdir(packagesDir, { withFileTypes: true });
const packageDirs = entries.filter(entry => entry.isDirectory()).map(entry => entry.name).sort();
if (packageDirs.length === 0) throw new Error('No app packages were found.');

for (const appId of packageDirs) {
  const appDir = path.join(packagesDir, appId);
  const manifest = JSON.parse(await readFile(path.join(appDir, 'app.json'), 'utf8'));
  if (manifest.id !== appId || manifest.entry !== 'index.html') throw new Error(`Unexpected package contract for '${appId}'.`);

  const entryPath = path.join(appDir, manifest.entry);
  const currentHtml = await readFile(entryPath, 'utf8');
  const expectedHtml = applyThemeMetadata(currentHtml, appId);
  const actualHtmlTag = currentHtml.match(/<html\b[^>]*>/i)?.[0] ?? '';
  const actualThemeLinks = [...currentHtml.matchAll(/<link\b[^>]*data-cenz-theme-stylesheet[^>]*>/gi)];
  const hasExpectedMarkup = /data-cenz-theme="catalogue"/i.test(actualHtmlTag)
    && new RegExp(`data-cenz-app="${appId}"`, 'i').test(actualHtmlTag)
    && actualThemeLinks.length === 1
    && /href="\.\/cenz-apps-theme\.css"/i.test(actualThemeLinks[0][0]);
  const packageThemePath = path.join(appDir, themeFileName);
  const currentTheme = await readFile(packageThemePath, 'utf8').catch(error => error.code === 'ENOENT' ? null : Promise.reject(error));

  if (checkOnly) {
    if (!hasExpectedMarkup) throw new Error(`${appId}: entry does not reference the local catalogue theme exactly once.`);
    if (currentTheme !== themeSource) throw new Error(`${appId}: package-local theme differs from the canonical theme.`);
    continue;
  }

  await writeFile(entryPath, expectedHtml, 'utf8');
  await writeFile(packageThemePath, themeSource, 'utf8');
}

console.log(`${checkOnly ? 'Verified' : 'Synchronized'} the catalogue theme in ${packageDirs.length} app packages.`);
