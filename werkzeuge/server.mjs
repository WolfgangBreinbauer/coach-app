// Kleiner Server für lokale Tests: http://localhost:8080 (localhost gilt als sicherer Ursprung → Service Worker geht).
//   node werkzeuge/server.mjs [port]
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const WURZEL = join(dirname(fileURLToPath(import.meta.url)), '..');
const TYPEN = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml' };
const ERLAUBT = /^\/(index\.html|sw\.js|manifest\.webmanifest|erinnerungen\.json|(css|js|icons)\/[\w.-]+)$/;
const port = Number(process.argv[2] || process.env.PORT || 8080);

createServer(async (req, res) => {
  let pfad = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (pfad === '/') pfad = '/index.html';
  if (!ERLAUBT.test(pfad)) { res.writeHead(404).end('nicht gefunden'); return; }
  try {
    const daten = await readFile(normalize(join(WURZEL, pfad)));
    res.writeHead(200, { 'content-type': TYPEN[extname(pfad)] || 'application/octet-stream', 'cache-control': 'no-cache' }).end(daten);
  } catch { res.writeHead(404).end('nicht gefunden'); }
}).listen(port, '127.0.0.1', () => console.log(`Coach läuft auf http://localhost:${port}`));
