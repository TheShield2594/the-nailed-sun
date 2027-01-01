// Builds the game into dist/. No dependencies.
//   node scripts/build.mjs           build everything
//   node scripts/build.mjs --check   only check the code, write nothing
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { early, canCheck } from './early.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const at = (...p) => path.join(ROOT, ...p);
const checkOnly = process.argv.includes('--check');
const PACKS = 4; // how many files are loaded before the title
const PACKS2 = 2; // and after it: the models named in late.json
const fail = m => {
  console.error('\nBuild stopped: ' + m);
  process.exit(1);
};

/* ---------- models, textures and sound effects: everything in assets/game, packed ---------- */
const LATE = JSON.parse(fs.readFileSync(at('scripts/late.json'), 'utf8'));
function packAssets() {
  const named = new Set(
    /GLBS =\s*'([^']*)'/.exec(fs.readFileSync(at('src/0assets.js'), 'utf8'))[1].split(' ')
  );
  for (const n of LATE)
    if (!named.has(n)) fail(`scripts/late.json names ${n}, which is not in GLBS in src/0assets.js`);
  for (const n of named)
    if (!fs.existsSync(at('assets/game', n + '.glb'))) fail(`assets/game/${n}.glb is missing`);
  const late = f => LATE.includes(f.slice(0, -4)) && f.endsWith('.glb');
  const files = fs
    .readdirSync(at('assets/game'))
    // a model the code never asks for stays at home
    .filter(f => !f.endsWith('.glb') || named.has(f.slice(0, -4)))
    .filter(f => /\.(glb|webp|mp3|ogg|dat)$/.test(f))
    .map(f => ({ f, n: fs.statSync(at('assets/game', f)).size }))
    .sort((a, b) => b.n - a.n || (a.f < b.f ? -1 : 1));
  const packs = Array.from({ length: PACKS + PACKS2 }, () => ({ list: [], size: 0 }));
  for (const q of files) {
    const p = (late(q.f) ? packs.slice(PACKS) : packs.slice(0, PACKS)).reduce((a, b) =>
      b.size < a.size ? b : a
    );
    p.list.push(q);
    p.size += q.n;
  }
  const index = {};
  packs.forEach((p, i) => {
    let o = 0;
    for (const q of p.list) {
      index[q.f] = [i, o, q.n];
      o += q.n;
    }
  });
  const sum = l => l.reduce((a, p) => a + p.size, 0),
    total = [sum(packs.slice(0, PACKS)), sum(packs.slice(PACKS))];
  if (checkOnly) return { index, total, name: 'check' };
  // the name comes from the content, so a browser never mixes an old pack with a new index
  const bufs = packs.map(p => Buffer.concat(p.list.map(q => fs.readFileSync(at('assets/game', q.f)))));
  const h = crypto.createHash('sha256');
  bufs.forEach(b => h.update(b));
  const name = process.env.PACK_NAME || 's' + h.digest('hex').slice(0, 10);
  for (const f of fs.readdirSync(at('dist')))
    if (/^s\w+_\d+\.bin$/.test(f) && !f.startsWith(name + '_')) fs.unlinkSync(at('dist', f));
  bufs.forEach((b, i) => fs.writeFileSync(at('dist', `${name}_${i}.bin`), b));
  return { index, total, name };
}

/* ---------- music and voices ---------- */
// loops: beats and tempo, so the end meets the beginning
const LOOPS = {
  title: [72, 69],
  day1: [72, 62],
  day2: [72, 78],
  night: [72, 82],
  town: [64, 104],
  fight_a: [64, 132],
  fight_b: [64, 132],
  boss: [96, 148],
  chase: [96, 164],
  siege: [80, 112],
  dread: [48, 50]
};
function packSound() {
  const M = {},
    V = {},
    mus = [],
    voi = [];
  let o = 0;
  for (const f of fs.readdirSync(at('assets/music')).sort()) {
    if (!/^m_.*\.mp3$/.test(f)) continue;
    const n = f.slice(2, -4),
      b = fs.readFileSync(at('assets/music', f)),
      q = LOOPS[n];
    M[n] = [o, b.length, q ? +(Math.trunc(((q[0] * 60) / q[1]) * 44100) / 44100).toFixed(5) : 0];
    mus.push(b);
    o += b.length;
  }
  o = 0;
  const missing = [];
  for (const { k, who } of JSON.parse(fs.readFileSync(at('assets/voices/lines.json'), 'utf8'))) {
    const p = at('assets/voices', k + '.mp3');
    if (!fs.existsSync(p)) {
      missing.push(who + ' ' + k);
      continue;
    }
    const b = fs.readFileSync(p);
    V[k] = [o, b.length, +((b.length * 8) / 40000).toFixed(2)];
    voi.push(b);
    o += b.length;
  }
  if (missing.length)
    console.log(
      `${missing.length} lines have no recording and will be silent: ${missing.slice(0, 5).join(', ')}`
    );
  if (!checkOnly) {
    fs.writeFileSync(at('dist/music.bin'), Buffer.concat(mus));
    fs.writeFileSync(at('dist/voice.bin'), Buffer.concat(voi));
  }
  return `const SNDM=${JSON.stringify(M)};\nconst SNDV=${JSON.stringify(V)};\n`;
}

/* ---------- the code: every file in one scope, in the order of scripts/order.json ---------- */
const swap = (s, a, b) => {
  if (s.split(a).length !== 2) fail(`"${a}" should appear exactly once in src/0assets.js`);
  return s.replace(a, () => b);
};
if (!checkOnly) fs.mkdirSync(at('dist'), { recursive: true });
const order = JSON.parse(fs.readFileSync(at('scripts/order.json'), 'utf8'));
const loose = fs.readdirSync(at('src')).filter(f => /^\d.*\.js$/.test(f) && !order.includes(f.slice(0, -3)));
if (loose.length) fail(`not listed in scripts/order.json: ${loose.join(', ')}`);

const A = packAssets(),
  sound = packSound();
const code = order.map(n => {
  if (n === '7sndix') return sound;
  let s = fs.readFileSync(at('src', n + '.js'), 'utf8');
  if (n === '0assets') {
    s = swap(s, 'PIX = {}', 'PIX = ' + JSON.stringify(A.index));
    s = swap(s, "PACK = ''", `PACK = '${A.name}'`);
    s = swap(s, 'PACKSIZE = [0, 0]', 'PACKSIZE = ' + JSON.stringify(A.total));
    s = swap(s, 'LATE = []', 'LATE = ' + JSON.stringify(LATE));
  }
  return s;
});

// a slip in one file is reported against that file, not against line 31,000 of the page
order.forEach((n, i) => {
  try {
    new vm.Script(code[i], { filename: `src/${n}.js` });
  } catch (e) {
    fail(String(e.stack).split('\n').slice(0, 5).join('\n'));
  }
});
const seen = {};
order.forEach((n, i) => {
  for (const m of code[i].matchAll(/^(?:async )?function (\w+)/gm)) {
    if (seen[m[1]])
      fail(`function ${m[1]} is in both src/${seen[m[1]]}.js and src/${n}.js. All files share one scope`);
    seen[m[1]] = n;
  }
});
const all = '{' + code.join('') + '}';
try {
  new vm.Script(all, { filename: 'the whole game' });
} catch (e) {
  fail('the files clash with each other. ' + e.message);
}
if (canCheck) {
  const l = early(order.map((name, i) => ({ name, code: code[i] })));
  if (l.length) fail('names used before they exist:\n  ' + l.join('\n  '));
} else console.log('Names used too early were not looked for: run npm install first.');
if (/<\/script/i.test(all)) fail('the code contains "</script", which would end the page early');

if (checkOnly) {
  console.log(`Code is fine: ${order.length} files, ${Object.keys(A.index).length} assets.`);
  process.exit(0);
}

/* ---------- the page ---------- */
const page = fs.readFileSync(at('src/page.html'), 'utf8'),
  mark = '<!-- style.css and fonts.css go here -->';
if (!page.includes(mark)) fail('src/page.html has lost its style marker');
const css = fs
  .readFileSync(at('src/style.css'), 'utf8')
  .replace('/*FONTS*/', () => fs.readFileSync(at('src/fonts.css'), 'utf8'));
const [head, body] = page.split(mark);
fs.writeFileSync(
  at('dist/index.html'),
  '<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><style>body{margin:0}[hidden]{display:none!important}</style>' +
    head +
    '<style>\n' +
    css +
    '</style></head><body>' +
    body.trimEnd() +
    '\n<script>' +
    all +
    '</script></body></html>\n'
);
fs.copyFileSync(at('src/vendor.js'), at('dist/vendor.js'));
fs.copyFileSync(at('assets/licenses.txt'), at('dist/licenses.txt'));
const mb = fs.readdirSync(at('dist')).reduce((a, f) => a + fs.statSync(at('dist', f)).size, 0) / 1e6;
console.log(
  `Built dist/: ${order.length} files of code, ${Object.keys(A.index).length} assets, ${mb.toFixed(0)} MB. ${(A.total[0] / 1e6).toFixed(0)} MB before the title, ${(A.total[1] / 1e6).toFixed(0)} MB after.`
);
