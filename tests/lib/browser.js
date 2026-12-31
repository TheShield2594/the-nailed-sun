// Opens the built game (dist/) in a headless browser that draws in software. #lowtest... in the address
// turns the test hooks on (window.NS, see the end of src/6main.js).
const path = require('path'),
  fs = require('fs'),
  { chromium } = require('playwright');
const DIST = path.join(__dirname, '../../dist/');

exports.DIST = DIST;
// Bosses, elites, ghosts and far places arrive after the title. Every test but the loading one wants them there.
// Call it after a reload too: Continue waits for them, and a test that looks at once sees the title
exports.all = p => p.waitForFunction(() => !window.NS || NS.HAUL.done, null, { timeout: 90000 });
exports.open = async (o = {}) => {
  if (!fs.existsSync(DIST + 'index.html')) {
    console.log('FAIL nothing is built. Run: npm run build');
    process.exit(1);
  }
  const b = await chromium.launch({
    args: [
      '--use-gl=angle',
      '--use-angle=swiftshader',
      '--enable-webgl',
      '--ignore-gpu-blocklist',
      '--enable-unsafe-swiftshader',
      '--js-flags=--expose-gc --max-old-space-size=1400',
      '--disable-gpu-memory-buffer-video-frames'
    ]
  });
  const p = await b.newPage({ viewport: o.vp || { width: 960, height: 540 } });
  const errs = [];
  p.on('pageerror', e => errs.push(e.message + '\n' + (e.stack || '').slice(0, 500)));
  p.on('console', m => {
    if (['error', 'warning'].includes(m.type())) errs.push(m.text().slice(0, 700));
  });
  await p.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.host !== 'x') return r.abort();
    const f = path.join(DIST, u.pathname === '/' ? 'index.html' : u.pathname);
    if (!f.startsWith(DIST) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    return r.fulfill({
      path: f,
      contentType: f.endsWith('.html') ? 'text/html' : f.endsWith('.js') ? 'text/javascript' : undefined
    });
  });
  if (o.before) await o.before(p);
  await p.goto('http://x/#' + (o.h || 'lowtest2'));
  await p
    .waitForFunction(() => !document.getElementById('title').hidden, null, { timeout: o.to || 150000 })
    .catch(() => errs.push('boot timeout'));
  if (!o.early) await exports.all(p).catch(() => errs.push('the second load never finished'));
  return { b, p, errs };
};
