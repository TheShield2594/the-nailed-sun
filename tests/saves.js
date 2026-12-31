// Save, reload and compare, then damage the save in several ways. Also loads a save made by version 14.
(async () => {
  const { b, p, ok, end } = await require('./lib/kit').kit({ vp: { width: 320, height: 180 } });
  await p.evaluate(() => {
    const N = NS,
      P = N.P;
    N.evq(1e9);
    P.q.free = 1;
    P.q.brief = 1;
    P.nails = 1;
    P.stage = 5;
    P.lv = 6;
    P.xp = 33;
    P.hp = 77;
    P.max = 140;
    P.coin = 321;
    P.guns = [N.mkGun('repeater', 6, 3), N.mkGun('chopper', 5, 2)];
    P.cur = 1;
    N.setGun();
    P.bag = { cloth: 3, dyn: 2, fruit: 4 };
    P.ammo = { shell: 3, rifle: 44, belt: 90, long: 2 };
    N.msStart('barrel', { q: 1 });
    N.msStart('race', { q: 1 });
    P.wp = [60, -80];
    N.go(-30, null, 60, 1.2, 0, 150, 33);
    N.step(
      10,
      0.03,
      () => {
        while (N.ov) N.closeOv();
      },
      0
    );
    N.fogSee(-120, 40, 110);
    N.pause(false);
    N.save();
    P.coin = 322;
    N.save();
    N.pause(true);
  });
  const G = await p.evaluate(() => [
    localStorage.getItem('nailed-sun-1'),
    localStorage.getItem('nailed-sun-1-b')
  ]);
  ok('a backup is kept', G[1] && JSON.parse(G[1]).coin === 321 && JSON.parse(G[0]).coin === 322);
  const boot = async (m, k) => {
    await p.addInitScript(
      ([m, k]) => {
        if (sessionStorage.go) return;
        const s = (q, v) => (v === null ? localStorage.removeItem(q) : localStorage.setItem(q, v));
        localStorage.removeItem('nailed-sun-1-bad');
        s('nailed-sun-1', m);
        s('nailed-sun-1-b', k);
      },
      [m, k]
    );
    const e = [],
      f = x => e.push(x.message);
    p.on('pageerror', f);
    await p.reload();
    await p.waitForFunction(() => window.NS && !document.getElementById('title').hidden, null, {
      timeout: 100000
    });
    await require('./lib/browser').all(p);
    const o = await p.evaluate(() => {
      const c = document.querySelector('#cont'),
        r = { shown: !c.hidden, msg: NS.SAVEN, coin: NS.HASSAVE && NS.HASSAVE.coin };
      if (r.shown) {
        c.click();
        r.mode = NS.mode;
      }
      r.bad = !!localStorage.getItem('nailed-sun-1-bad');
      NS.pause(true);
      return r;
    });
    p.off('pageerror', f);
    return { ...o, e };
  };
  let o = await boot(G[0], G[1]);
  const d = await p.evaluate(() => {
    const s1 = JSON.parse(localStorage.getItem('nailed-sun-1')),
      s2 = NS.state(),
      d = [];
    const cmp = (a, b, k) => {
      if (typeof a === 'number' && typeof b === 'number') {
        if (Math.abs(a - b) > 0.15) d.push([k, a, b]);
      } else if (a && b && typeof a === 'object') {
        for (const q of new Set([...Object.keys(a), ...Object.keys(b)])) cmp(a[q], b[q], k + '.' + q);
      } else if (a !== b) d.push([k, a, b]);
    };
    cmp(s1, s2, '');
    return [Object.keys(s1).length, d.slice(0, 9)];
  });
  ok('comes back exactly, ' + d[0] + ' fields', !d[1].length, d[1]);
  for (const [n, m] of [
    ['cut short', G[0].slice(0, 900)],
    ['not a save', '{not json'],
    ['parts missing', '{"broken":1}'],
    ['numbers gone wrong', G[0].replace(/"max":\d+/, '"max":null')]
  ]) {
    o = await boot(m, G[1]);
    ok(
      'damaged (' + n + '): the backup steps in',
      o.shown && o.mode === 'play' && o.coin === 321 && !!o.msg && o.bad && !o.e.length,
      o
    );
  }
  o = await boot('{bad', null);
  ok('damaged with no backup: says so', !o.shown && /damaged/.test(o.msg) && o.bad, o);
  o = await boot(null, null);
  ok('no save: says nothing', !o.shown && !o.msg, o);
  // a save written before backups existed, if there is one to hand
  const fs = require('fs');
  if (fs.existsSync(__dirname + '/save-v14.json')) {
    o = await boot(fs.readFileSync(__dirname + '/save-v14.json', 'utf8'), null);
    ok('a save from the last version loads', o.shown && o.mode === 'play' && !o.e.length, o);
  }
  await end();
})();
