import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';

const outputRoot = resolve('dist');
const basePath = '/apps';
const port = 4323;
const contentTypes = new Map([
  ['.css', 'text/css; charset=utf-8'],
  ['.html', 'text/html; charset=utf-8'],
  ['.ico', 'image/x-icon'],
  ['.js', 'text/javascript; charset=utf-8'],
  ['.json', 'application/json; charset=utf-8'],
  ['.png', 'image/png'],
  ['.svg', 'image/svg+xml'],
  ['.webmanifest', 'application/manifest+json; charset=utf-8'],
  ['.woff2', 'font/woff2']
]);

const server = createServer(async (request, response) => {
  let pathname;
  try { pathname = decodeURIComponent(new URL(request.url ?? '/', 'http://localhost').pathname); }
  catch {
    response.writeHead(400).end('Bad request');
    return;
  }

  if (pathname !== basePath && !pathname.startsWith(`${basePath}/`)) {
    response.writeHead(404).end('Not found');
    return;
  }

  const relativePath = pathname.slice(basePath.length).replace(/^\/+/, '') || 'index.html';
  let filePath = resolve(outputRoot, relativePath);
  if (filePath !== outputRoot && !filePath.startsWith(`${outputRoot}${sep}`)) {
    response.writeHead(400).end('Bad request');
    return;
  }

  let fileInfo = await stat(filePath).catch(() => null);
  if (fileInfo?.isDirectory()) {
    filePath = resolve(filePath, 'index.html');
    fileInfo = await stat(filePath).catch(() => null);
  }
  if (!fileInfo?.isFile()) {
    response.writeHead(404).end('Not found');
    return;
  }

  response.writeHead(200, {
    'Cache-Control': 'no-store',
    'Content-Length': fileInfo.size,
    'Content-Type': contentTypes.get(extname(filePath)) ?? 'application/octet-stream'
  });
  if (request.method === 'HEAD') response.end();
  else createReadStream(filePath).pipe(response);
});

server.listen(port, '127.0.0.1');
