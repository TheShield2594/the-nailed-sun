// Starts the built game in Firefox and walks into town. Needs a screen; without one: xvfb-run node tests/firefox.js
// First time: npx playwright install firefox
const { spawn } = require('child_process'),
  path = require('path'),
  fs = require('fs'),
  { firefox } = require('playwright'),
  { ok } = require('./lib/kit');
(async () => {
  const srv = spawn(process.execPath, [path.join(__dirname, '../scripts/serve.mjs'), '8124'], {
    stdio: 'ignore'
  });
  const b = await firefox.launch({
    headless: false,
    env: { ...process.env, LIBGL_ALWAYS_SOFTWARE: '1' },
    firefoxUserPrefs: { 'webgl.force-enabled': true, 'webgl.disabled': false, 'gfx.webrender.software': true }
  });
  const p = await b.newPage({ viewport: { width: 400, height: 225 } }),
    bad = [];
  p.on('pageerror', e => bad.push(e.message.slice(0, 300)));
  try {
    await new Promise(f => setTimeout(f, 800));
    await p.goto('http://localhost:8124/#lowtest2');
    await p.waitForFunction(() => !document.getElementById('title').hidden, null, { timeout: 230000 });
    await p.evaluate(() => NS.begin(null));
    await p.waitForTimeout(8000);
    const [mode, url] = await p.evaluate(() => {
      while (NS.ov) NS.closeOv();
      NS.P.stage = 5;
      NS.P.p.set(0, NS.H(0, 34) + 0.1, 34);
      for (let i = 0; i < 14; i++) {
        NS.P.black = 0;
        NS.frame(0.03);
      }
      return [NS.mode, NS.R.domElement.toDataURL('image/png')];
    });
    ok('plays in Firefox', mode === 'play' && url.length > 20000);
    fs.writeFileSync(path.join(__dirname, 'shots/firefox.png'), Buffer.from(url.split(',')[1], 'base64'));
  } catch (e) {
    ok('starts in Firefox', false, e.message);
  }
  ok('no errors on the page', !bad.length, bad);
  await b.close();
  srv.kill();
  process.exit(process.exitCode || 0);
})();
