import { execFileSync } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const config = JSON.parse(await readFile(path.join(repositoryRoot, 'config/legacy-routes.json'), 'utf8'));

function escapeHtml(value) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');
}

export function renderLegacyRedirect({ appId, name, destinationBase = config.destinationBase }) {
  const destination = new URL(`${encodeURIComponent(appId)}/`, destinationBase).href;
  const fallbackUrl = escapeHtml(destination);
  const safeName = escapeHtml(name);
  const scriptDestination = JSON.stringify(destination).replaceAll('<', '\\u003c');

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex">
  <title>${safeName} has moved</title>
  <style>
    :root { color-scheme: light dark; font: 16px/1.5 system-ui, sans-serif; }
    body { display: grid; min-height: 100vh; margin: 0; place-items: center; background: Canvas; color: CanvasText; }
    main { max-width: 38rem; padding: 2rem; }
    a { color: LinkText; }
  </style>
</head>
<body>
  <main>
    <h1>${safeName} has moved</h1>
    <p>This application is now part of Cenz Apps.</p>
    <p><a id="destination" href="${fallbackUrl}">Continue to ${safeName}</a></p>
  </main>
  <script>
    (() => {
      const destination = new URL(${scriptDestination});
      destination.search = window.location.search;
      destination.hash = window.location.hash;
      const link = document.getElementById('destination');
      link.href = destination.href;
      window.location.replace(destination.href);
    })();
  </script>
</body>
</html>
`;
}

function getRepositoryRoot(repositoryName) {
  const root = path.resolve(repositoryRoot, '..', repositoryName);
  const expectedRemote = `https://github.com/cenzwong/${repositoryName}`;
  const actualRemote = execFileSync('git', ['-C', root, 'remote', 'get-url', 'origin'], { encoding: 'utf8' }).trim().replace(/\.git$/, '');
  if (actualRemote !== expectedRemote) {
    throw new Error(`Refusing to write ${repositoryName}: origin is ${actualRemote}, expected ${expectedRemote}`);
  }
  return root;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const mode = process.argv[2];
  if (!['--check', '--write'].includes(mode)) {
    throw new Error('Usage: node scripts/legacy-redirects.mjs --check|--write');
  }

  const repoRoots = new Map();
  let mismatches = 0;
  for (const route of config.retained ?? []) {
    const repoRoot = getRepositoryRoot(route.repository);
    repoRoots.set(route.repository, repoRoot);
    const targetPath = path.resolve(repoRoot, route.path);
    if (!targetPath.startsWith(`${repoRoot}${path.sep}`)) throw new Error(`Unsafe retained legacy path: ${route.path}`);

    const current = await readFile(targetPath, 'utf8');
    const committed = execFileSync('git', ['-C', repoRoot, 'show', `HEAD:${route.path}`], { encoding: 'utf8' });
    if (current !== committed) throw new Error(`Refusing to continue: retained legacy entry differs from source HEAD: ${route.repository}/${route.path}`);
    process.stdout.write(`PRESERVED ${route.repository}/${route.path}\n`);
  }

  for (const route of config.routes) {
    const repoRoot = repoRoots.get(route.repository) ?? getRepositoryRoot(route.repository);
    repoRoots.set(route.repository, repoRoot);

    const targetPath = path.resolve(repoRoot, route.path);
    if (!targetPath.startsWith(`${repoRoot}${path.sep}`)) throw new Error(`Unsafe legacy route path: ${route.path}`);
    const metadataPath = path.join(repositoryRoot, 'packages', route.appId, 'app.json');
    const metadataText = await readFile(metadataPath, 'utf8').catch(error => {
      if (error.code !== 'ENOENT') throw error;
      return readFile(path.join(repositoryRoot, 'src', 'features', route.appId, 'app.json'), 'utf8');
    });
    const metadata = JSON.parse(metadataText);
    const expected = renderLegacyRedirect({ appId: route.appId, name: metadata.name });

    if (mode === '--write') {
      await writeFile(targetPath, expected);
      process.stdout.write(`Wrote ${route.repository}/${route.path} → ${route.appId}\n`);
    } else {
      const current = await readFile(targetPath, 'utf8');
      if (current === expected) {
        process.stdout.write(`OK ${route.repository}/${route.path}\n`);
      } else {
        process.stdout.write(`MISMATCH ${route.repository}/${route.path}\n`);
        mismatches += 1;
      }
    }
  }

  if (mode === '--check' && mismatches > 0) process.exitCode = 1;
}
