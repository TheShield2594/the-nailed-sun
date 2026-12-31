// Everything a test needs: starts a new game, clears the enemies, and hands over
//   p      the page. p.evaluate(() => NS...) runs inside the game
//   s      s(name, code) runs code in the game, then saves a picture to tests/shots/name.png
//   bad    bad() lists page errors and shader warnings, without the known harmless ones
//   ok     ok(name, passed, details) prints ok or FAIL
//   end    end() prints what bad() found and closes. Every test finishes with it
// Inside the page: NS.go(x, y, z, yaw, pitch, sunAz, sunEl) puts the player somewhere, NS.step(n, dt, each, draws)
// runs the game without drawing (draws = 0) or ending with a few drawn frames, NS.clr() removes the enemies.
const path = require('path'),
  fs = require('fs');
const S = path.join(__dirname, '../shots/');
fs.mkdirSync(S, { recursive: true });
let failed = 0;
const ok = (n, v, x) => {
  if (!v) {
    failed++;
    process.exitCode = 1;
  }
  console.log(v ? 'ok  ' : 'FAIL', n, x === undefined ? '' : JSON.stringify(x).slice(0, 400));
  return !!v;
};
exports.ok = ok;
exports.S = S;
// gives an open page bad(), ok() and end(). kit() does it by itself; this is for a test that opens its own page
const ends = (exports.ends = (r, n = 4) => {
  r.bad = () =>
    [...new Set(r.errs)]
      .filter(e => !/STEP|dress|undefined\.|deprec|ReadPixels|ERR_FAILED/.test(e))
      .slice(0, n);
  r.ok = ok;
  r.end = async () => {
    const x = r.bad();
    ok('no errors on the page', !x.length, x.length ? x : undefined);
    await r.b.close();
    process.exit(failed ? 1 : 0);
  };
  return r;
});
exports.kit = async (o = {}) => {
  const r = await require('./browser').open({ h: 'lowtest2', vp: o.vp || { width: 1000, height: 562 } });
  ends(r, o.n);
  const { p } = r;
  p.on('pageerror', e => console.log('PE', e.message.slice(0, 300)));
  if (!(await p.evaluate(() => !!window.NS && NS.mode))) {
    console.log(r.bad(), await p.evaluate(() => document.getElementById('lt').textContent));
    process.exit();
  }
  await p.evaluate(() => {
    NS.begin(null);
    NS.pause(true);
    NS.P.glove = NS.P.shovel = true;
    NS.P.stage = 4;
    for (const k in NS.SITES) NS.P.found[k] = [0, 0];
    NS.P.q.fs_pl = 2;
    const r = NS.R.render.bind(NS.R);
    // a level-up card stops the world and lets go of every key, which strands a robot. None appear in tests
    // unless NS.cards is set
    const frame0 = NS.frame;
    NS.frame = d => {
      if (!NS.cards) NS.omens = 0;
      return frame0(d);
    };
    NS.step = (n, d = 0.03, f, c = 7) => {
      NS.P.black = 0;
      NS.pause(false);
      NS.R.render = () => {};
      for (let i = 0; i < n; i++) {
        f && f(i);
        NS.frame(d);
      }
      NS.R.render = r;
      if (!c) {
        NS.pause(true);
        return;
      }
      NS.updSky(true);
      NS.grassNow && NS.grassNow();
      NS.reset();
      window.gc && gc();
      for (let i = 0; i < c; i++) NS.frame(0.004);
      window.gc && gc();
      NS.pause(true);
    };
    NS.go = (x, y, z, yaw, pi, a, e) => {
      const P = NS.P;
      while (NS.ov) NS.closeOv();
      P.p.set(x, y ?? NS.H(x, z) + 0.1, z);
      P.v.set(0, 0, 0);
      P.yaw = yaw;
      P.pitch = pi;
      P.shieldT = 99;
      P.hp = P.max;
      NS.SUN.az = NS.SUN.taz = (a * Math.PI) / 180;
      NS.SUN.el = NS.SUN.tel = (e * Math.PI) / 180;
    };
    NS.clr = () => {
      for (const e of [...NS.E]) NS.scene.remove(e.g);
      NS.E.length = 0;
      NS.GR.forEach(g => {
        g.cd = 1e9;
        g.up = false;
      });
    };
    NS.clr();
    NS.pause(false);
    NS.R.render = () => {};
    for (let i = 0; i < 200; i++) NS.frame(0.03);
    NS.R.render = r;
    NS.pause(true);
  });
  r.s = async (n, f) => {
    const t = Date.now();
    try {
      await p.evaluate(f);
    } catch (e) {
      console.log(n, e.message.slice(0, 500));
    }
    await p.screenshot({ path: S + n + '.png', timeout: 150000 });
    if (o.t) console.log(n, Date.now() - t);
  };
  return r;
};
