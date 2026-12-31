// Serves dist/ at http://localhost:8123 (or the port you give). Opening index.html directly does not work:
// browsers refuse to load the model files that way.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DIST = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../dist'),
  port = +process.argv[2] || 8123;
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.txt': 'text/plain; charset=utf-8'
};
if (!fs.existsSync(path.join(DIST, 'index.html'))) {
  console.error('Nothing is built yet. Run: npm run build');
  process.exit(1);
}
http
  .createServer((q, r) => {
    const u = decodeURIComponent(new URL(q.url, 'http://x').pathname),
      f = path.join(DIST, u === '/' ? 'index.html' : u);
    if (!f.startsWith(DIST + path.sep) || !fs.existsSync(f) || !fs.statSync(f).isFile()) {
      r.writeHead(404).end('Not found');
      return;
    }
    r.writeHead(200, {
      'content-type': TYPES[path.extname(f)] || 'application/octet-stream',
      'content-length': fs.statSync(f).size,
      'cache-control': 'no-cache'
    });
    fs.createReadStream(f).pipe(r);
  })
  .listen(port, '127.0.0.1', () =>
    console.log(`The nailed sun is at http://localhost:${port}   (Ctrl+C stops it)`)
  );
