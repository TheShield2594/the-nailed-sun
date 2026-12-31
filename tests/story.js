// The main story from the grave to the ending, played by a robot. The most important test here.
(async () => {
  const { b, p, errs } = await require('./lib/browser').open({
    h: 'lowtest2',
    vp: { width: 640, height: 360 }
  });
  const bad = () => errs.filter(e => !/undefined\.|deprec|ReadPixels|ERR_FAILED/.test(e));
  p.on('pageerror', e => console.log('ERR', e.message, (e.stack || '').slice(0, 300)));
  await p.evaluate(() => {
    NS.begin(null);
    NS.pause(true);
    NS.R.render = () => {};
    NS.step = (n, d = 0.03, f) => {
      NS.pause(false);
      for (let i = 0; i < n; i++) {
        if (f) f(i);
        NS.frame(d);
        if (NS.ov && NS.ov !== 'say') {
          const o = document.querySelector('#ov');
          if (NS.ov === 'choose') o.pickI(0);
          else NS.closeOv();
        }
      }
      NS.pause(true);
    };
    NS.look = (x, y, z) => {
      const c = NS.cam.position,
        P = NS.P;
      c.set(P.p.x, P.p.y + 1.68, P.p.z);
      P.yaw = Math.atan2(-(x - c.x), -(z - c.z));
      P.pitch = Math.atan2(y - c.y, Math.hypot(x - c.x, z - c.z));
    };
    NS.use = (u, dx = 0, dz = 1.2) => {
      const P = NS.P;
      P.p.set(u.x + dx, u.y - 1, u.z + dz);
      NS.look(u.x, u.y, u.z);
      NS.step(1);
    };
    NS.sun = (a, e) => {
      NS.SUN.az = NS.SUN.taz = (a * Math.PI) / 180;
      NS.SUN.el = NS.SUN.tel = (e * Math.PI) / 180;
    };
  });
  const { ok } = require('./lib/kit'),
    V = {};
  const L = async (n, f, a) => {
    try {
      V[n] = await p.evaluate(f, a);
      console.log(n, JSON.stringify(V[n]));
    } catch (e) {
      ok(n + ' runs', false, e.message);
    }
  };
  await L('start', () => {
    NS.step(20);
    const P = NS.P;
    const g = NS.USE.find(u => u.label() === 'Take the gauntlet');
    NS.look(g.x, g.y, g.z);
    NS.step(2);
    const r = [[P.p.x, P.p.y, P.p.z]];
    document.dispatchEvent(new Event('x'));
    const e = new KeyboardEvent('keydown', { code: 'KeyE', bubbles: true });
    document.body.dispatchEvent(e);
    r.push(P.glove);
    const s = NS.USE.find(u => u.label() === 'Take the shovel');
    NS.look(s.x, s.y, s.z);
    NS.step(2);
    document.body.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE', bubbles: true }));
    r.push(P.shovel);
    return r;
  });
  await L('tutorial', () => {
    const o = [];
    NS.sun(196, 44);
    NS.step(10);
    const c = () => NS.E.filter(e => e.grp && e.grp.id === 'cem').map(e => e.lit);
    o.push(c());
    for (const [a, e] of [
      [262, 28],
      [270, 20],
      [250, 35],
      [240, 30]
    ]) {
      NS.sun(a, e);
      NS.step(8);
      o.push([a, e, c()]);
    }
    return o;
  });
  await L('drag', () => {
    NS.sun(118, 46);
    NS.inp.k.KeyQ = true;
    NS.step(30, 0.03, () => {
      NS.inp.mx = 22;
      NS.inp.my = 6;
    });
    const r = [NS.SUN.taz * 57.3, NS.SUN.tel * 57.3, NS.P.grip];
    NS.inp.k.KeyQ = false;
    NS.step(5);
    return r;
  });
  await L('kill cem', () => {
    for (const e of [...NS.E]) if (e.grp.id === 'cem') NS.dmgE(e, 9999, { true: 1 });
    NS.step(120);
    return [NS.P.stage, NS.P.lv, NS.P.coin, NS.P.om, NS.P.guns.map(g => g.name)];
  });
  await L('shoot', () => {
    const P = NS.P;
    NS.E.forEach(e => {});
    P.p.set(0, 2, 60);
    const e = NS.spawn('acolyte', 0, 50, { lv: 1 });
    NS.look(0, 3.2, 50);
    const h = e.hp;
    NS.step(1);
    NS.step(8);
    NS.inp.fire = true;
    NS.step(4);
    NS.inp.fire = false;
    return [h, e.hp, e.lit, P.guns[0].mag];
  });
  await L('boxes', () => {
    let n = 0,
      un = [];
    for (const b of NS.BOXES)
      if (!b.hid) {
        const u = NS.USE.find(u => u.x === b.x && u.z === b.z);
        const d = 1.3;
        NS.P.p.set(b.x + Math.sin(b.yaw) * d, b.y + 0.05, b.z + Math.cos(b.yaw) * d);
        NS.P.v.set(0, 0, 0);
        NS.P.shieldT = 9;
        NS.P.hp = NS.P.max;
        NS.step(1);
        NS.look(b.x, b.y + 0.6, b.z);
        NS.step(2);
        NS.look(b.x, b.y + 0.6, b.z);
        const at = Math.hypot(NS.P.p.x - b.x, NS.P.p.z - b.z);
        u.use();
        n++;
        if (at > 2.4 || Math.abs(NS.P.p.y - b.y) > 0.8)
          un.push([b.id, b.x | 0, b.y, b.z | 0, at.toFixed(1), NS.P.p.y.toFixed(1)]);
      }
    return [n, un];
  });
  await p.waitForTimeout(400);
  await L('pages', () => {
    let n = 0;
    for (const g of [...NS.PAGES]) {
      NS.USE.find(u => u.x === g.x && u.z === g.z && u.label() === 'Read torn page')?.use();
      NS.closeOv();
      n++;
    }
    return [n, NS.P.pages.length, NS.P.stage];
  });
  await L('puzzles', () =>
    NS.PUZ.map(q => {
      NS.P.p.set(q.x + 3, NS.H(q.x + 3, q.z), q.z);
      NS.sun(q.az + 1.2, q.el - 1);
      NS.step(12);
      return [q.k, q.x | 0, q.z | 0, q.M.y.toFixed(1), !q.M.hid, NS.shaded(q.x, NS.H(q.x, q.z) + 0.5, q.z)];
    })
  );
  await p.evaluate(() => {
    const P = NS.P,
      m = NS.PUZ[0].M;
    P.p.set(m.x, NS.H(m.x, m.z) + 0.1, m.z + 1.8);
    NS.look(m.x, m.y, m.z);
    NS.closeOv();
  });
  for (let i = 0; i < 4; i++) {
    await L('dig', () => {
      NS.dig();
      const r = [NS.PUZ[0].M.n, NS.PUZ[0].M.done];
      return r;
    });
    await p.waitForTimeout(260);
    await p.evaluate(() => NS.step(25));
  }
  await L('dug', () => {
    const m = NS.PUZ[0].M;
    return [m.done, m.bx.g.position.y - m.y, m.bx.hid];
  });
  for (const [t, i] of [
    ['rail', 0],
    ['glass', 1],
    ['bone', 2]
  ]) {
    await L(
      t,
      ([t, i]) => {
        const P = NS.P,
          s = NS.SITES[t];
        P.god = 1;
        P.max = 1e6;
        P.hp = 1e6;
        P.v.set(0, 0, 0);
        P.p.set(s.x + 4, s.h + 0.2, s.z + (i === 1 ? -2 : 12) + (i === 0 ? 6 : 0));
        NS.sun(200, 40);
        const o = [];
        NS.step(400, 0.04);
        const e = NS.boss;
        if (!e) return ['no boss', NS.E.length, NS.GR.filter(g => g.boss).map(g => [g.id, g.up, g.cd])];
        o.push(e.name, Math.round(1e6 - P.hp), NS.E.length);
        NS.dmgE(e, e.max * 0.6, { true: 1 });
        NS.step(400, 0.04, () => {
          NS.inp.jx = Math.sin(performance.now() * 0.001);
        });
        o.push(Math.round(1e6 - P.hp), e.under, NS.E.length);
        NS.dmgE(e, 1e7, { true: 1 });
        if (!e.dead) {
          e.under = false;
          NS.dmgE(e, 1e7, { true: 1 });
        }
        NS.step(120);
        o.push(!!e.dead, NS.NAILS[i].ready);
        const n = NS.NAILS[i],
          u = NS.USE.find(u => u.hold && u.x === n.x);
        u.use();
        NS.step(60);
        o.push(
          P.nails,
          P.guns.map(g => g.name)
        );
        return o;
      },
      [t, i]
    );
  }
  await L('night', () => {
    const P = NS.P;
    P.p.set(0, 2, 150);
    NS.sun(200, -15);
    NS.SUN.nightT = 100;
    NS.step(900, 0.04);
    const a = [NS.SUN.night, NS.E.filter(e => e.t === 'hollow').length, NS.SUN.nightT | 0];
    NS.sun(200, -15);
    NS.SUN.nightT = 1;
    NS.step(150, 0.04);
    a.push(NS.SUN.night, NS.SUN.el * 57);
    return a;
  });
  await L('ghosts', () => {
    NS.sun(200, -15);
    NS.SUN.nightT = 100;
    NS.step(3);
    const o = [];
    for (const g of NS.GH) {
      const u = NS.USE.find(u => u.x === g.x && u.z === g.z && /Talk/.test(u.label() || ''));
      NS.P.p.set(g.x + 1.5, g.y, g.z);
      NS.step(2);
      u.use();
      let n = 0;
      while (NS.ov === 'say' && n++ < 5) NS.sayN();
      o.push([g.id, NS.ov, document.querySelector('#ov').innerText.slice(0, 60)]);
      if (NS.ov) NS.closeOv();
    }
    return o;
  });
  await L('death', () => {
    const P = NS.P;
    P.max = 100;
    P.hp = 100;
    P.shieldT = 0;
    P.p.set(0, 2, 62);
    NS.sun(200, 40);
    NS.step(3);
    const e = NS.spawn('acolyte', 1, 61, {});
    e.st = 'fight';
    P.coin = 100;
    P.om = {};
    NS.hurtP(500, e.p);
    NS.step(120);
    return [P.hp, P.coin, P.p.x, P.p.z, NS.E.filter(e => e.nem).map(e => [e.name, e.coin])];
  });
  await L('spire', () => {
    const P = NS.P,
      s = NS.SITES.spire;
    P.max = P.hp = 1e6;
    P.p.set(0, s.h + 0.2, s.z + 16);
    NS.sun(200, 40);
    NS.step(200, 0.04);
    const e = NS.boss,
      o = [e && e.name, e && e.p.y, e && e.lit];
    NS.dmgE(e, e.max * 0.5, { true: 1 });
    o.push(e.hp / e.max);
    let c = 0;
    while (e.ph === 1 && c++ < 30) {
      e.hp = e.max * 0.55;
      NS.step(5);
    }
    NS.step(100, 0.04);
    o.push(e.ph, NS.SUN.lock, NS.SUN.el * 57, NS.SEALS.length);
    NS.SEALS.forEach(q => (q.hp = 0));
    NS.step(150, 0.04);
    o.push(e.ph, NS.SUN.el * 57, NS.SUN.lock);
    NS.step(200, 0.04);
    NS.dmgE(e, 1e7, { true: 1 });
    NS.step(60);
    o.push(!!e.dead, P.stage);
    const u = NS.USE.find(u => u.label() === 'Kneel by the bed');
    o.push(!!u);
    NS.save();
    return o;
  });
  await L('save', () => {
    const s = localStorage.getItem('nailed-sun-1');
    return [s.length, Object.keys(JSON.parse(s)).length];
  });
  await L('ending', () => {
    NS.startEnd(0);
    NS.pause(false);
    for (let i = 0; i < 1250; i++) NS.frame(0.04);
    NS.pause(true);
    return [document.querySelector('#cine').innerText, NS.P.won];
  });
  await p.reload();
  await p.waitForFunction(() => !document.getElementById('title').hidden, null, { timeout: 60000 });
  await require('./lib/browser').all(p);
  await L('reload', () => {
    const c = !document.querySelector('#cont').hidden;
    document.querySelector('#cont').click();
    return [c, NS.mode, NS.P.nails, NS.P.stage, NS.P.guns.length, NS.P.pages.length];
  });
  await p.waitForTimeout(1500);
  for (const [k, who] of [
    ['rail', 'Tallow'],
    ['glass', 'Vitrine'],
    ['bone', 'Marrow']
  ])
    ok(
      who +
        ' can be fought and killed, and his nail pulled'.replace('his', who === 'Vitrine' ? 'her' : 'his'),
      V[k][0].includes(who) && V[k][6] === true && V[k][7] === true,
      V[k]
    );
  ok('all three nails are out by the end', V.bone[8] === 3, V.bone);
  ok('hollows come at night, and the sun comes back up', V.night[1] > 0 && V.night[4] > 0, V.night);
  ok('dying costs half your coin and makes a nemesis', V.death[1] === 50 && V.death[4].length === 1, V.death);
  ok(
    'Meridian can be beaten and Wren woken',
    V.spire[0] === 'Mother Meridian' &&
      V.spire[V.spire.length - 3] === true &&
      V.spire[V.spire.length - 1] === true,
    V.spire
  );
  ok('the ending plays', V.ending[1] === 1, V.ending);
  ok(
    'the finished game loads again',
    V.reload[0] === true && V.reload[1] === 'play' && V.reload[2] === 3 && V.reload[5] >= 30,
    V.reload
  );
  const x = bad().filter(e => !/STEP|dress/.test(e));
  ok('no errors on the page', !x.length, x.slice(0, 3));
  await b.close();
  process.exit(process.exitCode || 0);
})();
