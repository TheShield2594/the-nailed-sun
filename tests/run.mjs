// Runs the tests, one browser at a time (each needs about 3 GB of memory).
//   npm test                    the short set
//   npm run test:full           all of them
//   node tests/run.mjs feet     just these
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const SHORT = ['early', 'menu', 'guns', 'saves', 'rewards', 'story'];
const FULL = [
  ...SHORT,
  ...[
    'loading',
    'settings',
    'feet',
    'sound',
    'townsfolk',
    'creatures',
    'survival',
    'sneak',
    'shadow',
    'thin',
    'prizes',
    'rocks',
    'tower',
    'deep',
    'places',
    'underground'
  ],
  ...['heights', 'climbing', 'jobs', 'siege-train']
];
const LIMIT = 15 * 60e3;
const arg = process.argv.slice(2),
  list = arg.includes('--full') ? FULL : arg.length ? arg : SHORT;
const unknown = list.filter(t => !fs.existsSync(path.join(DIR, t + '.js')));
if (unknown.length) {
  console.error('No such test: ' + unknown.join(', ') + '\nThere are: ' + FULL.join(', ') + ', firefox');
  process.exit(1);
}
fs.mkdirSync(path.join(DIR, 'shots'), { recursive: true });

const run = t =>
  new Promise(done => {
    let out = '',
      late = false;
    // its own process group, so a test that hangs takes its browser with it and nobody else's
    const c = spawn(process.execPath, [path.join(DIR, t + '.js')], {
      detached: process.platform !== 'win32'
    });
    const kill = () => {
      try {
        process.platform === 'win32' ? c.kill() : process.kill(-c.pid, 'SIGKILL');
      } catch {}
    };
    const clock = setTimeout(() => {
      late = true;
      kill();
    }, LIMIT);
    c.stdout.on('data', d => (out += d));
    c.stderr.on('data', d => (out += d));
    c.on('close', code => {
      clearTimeout(clock);
      kill();
      done({ out, code, late });
    });
  });

let bad = 0,
  log = '';
for (const t of list) {
  const t0 = Date.now(),
    { out, code, late } = await run(t);
  const good = (out.match(/^ok /gm) || []).length,
    fails = out.split('\n').filter(l => /^(FAIL|PE )/.test(l)),
    broken = late || code !== 0 || fails.length || !good;
  if (broken) bad++;
  console.log(
    `${broken ? 'FAIL' : 'ok  '} ${t.padEnd(14)} ${String(good).padStart(3)} checks  ${Math.round((Date.now() - t0) / 1000)} s`
  );
  for (const l of fails.slice(0, 6)) console.log('       ' + l.slice(0, 220));
  if (late) console.log('       took too long and was stopped');
  else if (broken && !fails.length)
    console.log('       ' + (out.trim().split('\n').slice(-4).join('\n       ') || 'said nothing'));
  log += `== ${t}\n${out}\n`;
}
fs.writeFileSync(path.join(DIR, 'results.txt'), log);
console.log(
  bad
    ? `\n${bad} of ${list.length} failed. Everything they said is in tests/results.txt`
    : `\nAll ${list.length} passed.`
);
process.exit(bad ? 1 : 0);
