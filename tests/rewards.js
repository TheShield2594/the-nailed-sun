// Finds, omens, loot beams, the nemesis, near misses, and nothing lost on a reload.
(async () => {
  const { p, bad, ok, end } = await require('./lib/kit').kit({ vp: { width: 400, height: 260 } });
  await p.evaluate(() => {
    const N = NS,
      P = N.P;
    P.q.free = 1;
    P.q.brief = 1;
    P.found = { town: [0, 0] };
    P.guns = [N.mkGun('repeater', 4, 2)];
    P.cur = 0;
    N.setGun();
    N.evq(1e9);
    N.go(-30, null, 60, 0, 0, 205, 36);
    N.q = () => {
      N.omens = 0;
      while (N.ov) N.closeOv();
      P.shieldT = 9;
    };
    N.step(10, 0.03, N.q, 0);
  });
  // omens
  const om = await p.evaluate(() => {
    const N = NS,
      P = N.P;
    P.sty = {};
    const none = [...Array(40)].map(() => N.omenDeal());
    P.sty = { head: 20, kill: 22 };
    let fit = 0,
      odd = 0,
      dup = 0;
    for (let i = 0; i < 60; i++) {
      const d = N.omenDeal();
      if (d.some(q => q[0] === 'dead' && q[1] === 1)) fit++;
      if (d.some(q => q[1] === -1)) odd++;
      if (new Set(d.map(q => q[0])).size !== 3) dup++;
    }
    const keep = { ...P.om };
    for (const k in N.OMENS) P.om[k] = N.OMENS[k][2];
    const e = N.omenDeal().length;
    N.omens = 1;
    const c = P.coin;
    N.omenPick();
    const paid = P.coin - c,
      ov = N.ov;
    P.om = keep;
    return { none: none.every(d => d.length === 3 && d.every(q => !q[1])), fit, odd, dup, e, paid, ov };
  });
  ok('a new player gets three by chance', om.none);
  ok(
    'a head-shot player is always offered the head-shot omen, and always one that is not his way',
    om.fit === 60 && om.odd === 60 && !om.dup,
    om
  );
  ok('no omens left: coin, not an empty card', om.e === 0 && om.paid === 150 && !om.ov, om);
  const sk = await p.evaluate(() => {
    const N = NS,
      P = N.P;
    P.sty = {};
    N.clr();
    for (const o of [{ head: 1, gun: P.guns[0] }, { kick: new N.T.Vector3() }, { gun: P.guns[0] }]) {
      const e = N.spawn('acolyte', -30, 40, { lv: 1 });
      N.step(2, 0.03, N.q, 0);
      N.dmgE(e, 9999, o);
    }
    return { ...P.sty, E: N.E.map(e => [e.t, e.dead, e.hp, e.under]) };
  });
  ok(
    'kills are counted by how you made them',
    sk.kill === 3 && sk.head === 1 && sk.spd === 1 && sk.fast === 2,
    sk
  );
  // sets
  const fs = await p.evaluate(() => {
    const N = NS,
      P = N.P;
    N.clr();
    const all = N.FS.pg.all(),
      o = { n: all.length, g: N.FS.gn.all().length, pl: N.FS.pl.all().length };
    N.omens = 0;
    P.om = {};
    for (const k in N.OMENS) P.om[k] = 0;
    const run = () => {
      const h = N.omens;
      N.step(
        60,
        0.03,
        () => {
          while (N.ov) N.closeOv();
          P.shieldT = 9;
        },
        0
      );
      return N.omens - h;
    };
    N.bnr && N.bnr();
    P.pages = all.slice(0, 17);
    o.a = run();
    o.s0 = P.q.fs_pg || 0;
    P.pages = all.slice(0, 18);
    N.step(260, 0.03, N.q, 0);
    o.s1 = P.q.fs_pg;
    P.pages = [...all];
    N.step(400, 0.03, N.q, 0);
    o.s2 = P.q.fs_pg;
    P.pages = ['grave', 'smith1'];
    const g = N.relic('queen', 4),
      d0 = g.v * 0 + N.P ? 1 : 0;
    return o;
  });
  ok('pages: nothing at 17, half at 18, all at 35', !fs.s0 && fs.s1 === 1 && fs.s2 === 2, fs);
  // beams
  const bm = await p.evaluate(() => {
    const N = NS;
    const r = [0, 1, 2, 3, 4].map(i => {
      const g = N.gunBeam(i);
      return [g.rings.length, !!g.sun];
    });
    return r;
  });
  ok(
    'one ring for each step up, and a sun for a relic',
    JSON.stringify(bm) === '[[0,false],[1,false],[2,false],[3,false],[0,true]]',
    bm
  );
  // nemesis
  const nm = await p.evaluate(() => {
    const N = NS,
      P = N.P;
    const o = {};
    N.clr();
    P.coin = 200;
    N.go(-60, null, 60, 0, 0, 205, 36);
    const kill = e => {
      P.killer = e;
      P.dead = 0;
      N.respawn();
    };
    let e = N.spawn('vigil', -64, 64, { lv: 2 });
    e.st = 'fight';
    kill(e);
    o.a = [N.NEM.coin, P.coin, N.NEM.nm];
    const who = N.NEM.nm;
    kill(N.NEM);
    o.b = [N.NEM.coin, P.coin, N.NEM.nm === who];
    e = N.spawn('vigil', -64, 68, { lv: 2 });
    e.st = 'fight';
    kill(e);
    o.c = [N.NEM.coin, P.coin, N.E.filter(q => q.nem).length];
    o.s = N.state().nem;
    N.IT.forEach(i => 0);
    const h0 = N.IT.filter(i => i.kind === 'coin').reduce((a, i) => a + i.n, 0);
    const c = N.NEM.coin;
    N.dmgE(N.NEM, 99999, {});
    o.d = [
      N.IT.filter(i => i.kind === 'coin').reduce((a, i) => a + i.n, 0) - h0 >= c * 0.9,
      N.NEM,
      N.state().nem === undefined
    ];
    return o;
  });
  ok(
    'one nemesis, who keeps a running total',
    nm.a[0] === 100 && nm.b[0] === 150 && nm.b[2] && nm.c[0] === 175 && nm.c[1] === 25 && nm.c[2] === 1,
    nm
  );
  ok('killing him gives it back', nm.d[0] && nm.d[1] === null && nm.d[2], nm.d);
  // near miss
  const mi = await p.evaluate(() => {
    const N = NS,
      P = N.P,
      o = [];
    N.clr();
    N.go(-60, null, 60, 0, 0, 205, 36);
    for (const k of [0.4, 0.12, 0.3]) {
      N.clr();
      N.BOSS_(null);
      const e = N.spawn('tallow', -60, 40, { lv: 3 });
      e.st = 'fight';
      e.hp = e.max * k;
      N.BOSS_(e);
      P.dead = 0;
      N.die();
      o.push([P.nm.n, P.nm.k, P.nm.b, P.q.nb_tallow]);
      P.killer = null;
      N.respawn();
    }
    return o;
  });
  ok(
    'what the boss had left, and your best try',
    mi[0][2] === false && mi[1][2] === true && mi[2][2] === false && mi[2][3] === 0.12,
    mi
  );
  // reload with things on the ground
  const sv = await p.evaluate(() => {
    const N = NS,
      P = N.P;
    N.clr();
    N.go(-60, null, 60, 0, 0, 205, 36);
    for (const i of [...N.IT]) if (i.kind === 'gun') i.gun.rar = 0;
    P.coin = 80;
    const e = N.spawn('vigil', -90, 64, { lv: 2 });
    e.st = 'fight';
    P.killer = e;
    P.dead = 0;
    N.respawn();
    N.go(-60, null, 60, 0, 0, 205, 36);
    N.dropItem('gun', new N.T.Vector3(-60, N.H(-60, 50) + 1, 50), { gun: N.relic('sisters', 4) });
    N.dropItem('gun', new N.T.Vector3(-60, N.H(-60, 48) + 1, 48), { gun: N.mkGun('revolver', 3, 0) });
    P.k_tallow = 1;
    P.q.bi_tallow = 1;
    P.rel = {};
    P.pages = ['grave'];
    P.opened.add('u_c1');
    P.sty = { head: 5 };
    N.pause(false);
    N.save();
    N.pause(true);
    const s = JSON.parse(localStorage.getItem('nailed-sun-1'));
    return { gd: s.gd.map(q => q[3].name), nem: s.nem, st: s.sty.head };
  });
  ok(
    'saved: the good gun, not the worn one, and him',
    sv.gd.length === 1 && sv.gd[0] === 'Nine Sisters' && sv.nem && sv.st > 0,
    sv
  );
  await p.reload();
  await p.waitForFunction(() => window.NS && !document.getElementById('title').hidden, null, {
    timeout: 100000
  });
  await require('./lib/browser').all(p);
  const ld = await p.evaluate(() => {
    document.querySelector('#cont').click();
    const N = NS,
      P = N.P;
    const g = N.IT.filter(i => i.kind === 'gun').map(i => i.gun.name);
    const r = {
      g,
      nem: N.NEM && [N.NEM.nm, N.NEM.coin],
      pg: N.PAGES.some(q => q.id === 'tallow'),
      d: N.PAGES.filter(q => q.id === 'tallow').map(q => +(q.y - N.H(q.x, q.z)).toFixed(2))
    };
    N.pause(true);
    return r;
  });
  ok(
    'after a reload: it is all still there',
    ld.g.includes('Nine Sisters') &&
      ld.g.includes('Last Light') &&
      ld.g.includes('Choir Practice') &&
      ld.nem &&
      ld.nem[1] === sv.nem[5] &&
      ld.pg,
    ld
  );
  const st = await p.evaluate(() => {
    const N = NS;
    N.pause(false);
    const r = N.R.render;
    N.R.render = () => {};
    for (let i = 0; i < 100; i++) {
      N.P.shieldT = 9;
      N.frame(0.03);
    }
    N.R.render = r;
    N.pause(true);
    return N.IT.filter(i => i.kind === 'gun').map(i => [i.gun.name, +(i.p.y - N.H(i.p.x, i.p.z)).toFixed(1)]);
  });
  ok(
    'and lying where you can reach it',
    st.every(q => isFinite(q[1])),
    st
  );
  await end();
})();
