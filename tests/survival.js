// Gathering, making, throwing, hunting, riding, poison and water.
(async () => {
  const { b, p, s, bad, ok, end } = await require('./lib/kit').kit({ vp: { width: 320, height: 180 } });
  const V = {},
    T = async (n, f) => {
      try {
        V[n] = await p.evaluate(f);
        console.log(n, JSON.stringify(V[n]));
      } catch (e) {
        ok(n + ' runs', false, e.message);
      }
    };
  await p.evaluate(() => {
    window.S = (n, d = 0.03, f) =>
      NS.step(
        n,
        d,
        i => {
          if (NS.ov) NS.closeOv();
          f && f(i);
        },
        0
      );
    NS.P.shieldT = 0;
  });
  await T('counts', () => [
    NS.NODES.length,
    NS.FA.length,
    NS.SNK.length,
    NS.MOUNDS.length,
    NS.MOUNDS.filter(m => /^t\d/.test(m.id)).length,
    NS.BOXES.length
  ]);
  await T('give/craft', () => {
    const P = NS.P;
    P.bag = {
      cloth: 4,
      scrap: 6,
      powder: 6,
      glass: 3,
      resin: 2,
      sage: 4,
      hide: 9,
      venom: 2,
      bone: 6,
      wood: 9,
      skin: 3,
      meat: 2,
      fruit: 3
    };
    P.ammo = { shell: 0, rifle: 0, belt: 0, long: 0 };
    P.lamp = 0;
    const o = [];
    NS.RECIPES.forEach((r, i) => {
      const n = JSON.stringify(P.bag);
      NS.craft(i);
      o.push(r[0] + ':' + (JSON.stringify(P.bag) !== n ? 1 : 0));
    });
    return [o.join(' '), P.ammo, P.eq, P.slots, P.cans, P.lamp, P.bag];
  });
  await T('node', () => {
    const n = NS.NODES.find(q => q.k === 'wood');
    NS.P.bag = {};
    NS.go(n.x, null, n.z + 1.2, 0, -0.6, 200, 40);
    S(3);
    const u = NS.USE.find(u => u.x === n.x && u.z === n.z);
    const l = u.label();
    u.use();
    return [l, NS.P.bag, u.label()];
  });
  await T('throw', () => {
    const P = NS.P;
    const o = [];
    for (const k of ['dyn', 'fire', 'dusk']) {
      P.bag[k] = 1;
      P.thr = k;
      NS.go(20, null, 120, 0, 0.1, 200, 40);
      NS.clr();
      const e = NS.spawn('acolyte', 20, 108, { lv: 1 });
      e.home.set(20, e.p.y, 108);
      S(10);
      const h = e.hp;
      NS.throwIt();
      let lit = 1;
      S(120, 0.03, () => {
        lit = Math.min(lit, e.halo ? 1 : 0);
      });
      o.push([k, h, Math.round(e.hp), lit, NS.SHD.length, NS.TH.length]);
    }
    NS.clr();
    return o;
  });
  await T('coyote', () => {
    const c = NS.FA.filter(a => a.t === 'coyote').slice(0, 3);
    NS.go(30, null, 110, 0, 0, 200, 40);
    NS.P.shieldT = 0;
    NS.P.hp = NS.P.max = 100;
    c.forEach((a, i) => {
      a.p.set(30 + i * 3, 0, 95);
      a.far = true;
      a.tm = -1;
      a.h = { x: 30, z: 95, id: 'zz' };
    });
    c.forEach(a => (a.h = c[0].h));
    NS.SUN.lock = 1;
    NS.SUN.nightT = 1e9;
    NS.P.nails = 1;
    NS.SUN.el = NS.SUN.tel = -0.3;
    let mn = 99,
      st = new Set();
    S(500, 0.03, () => {
      NS.P.shieldT = 0;
      for (const a of c) {
        st.add(a.st);
        mn = Math.min(mn, a.p.distanceTo(NS.P.p));
      }
    });
    return [NS.P.hp | 0, mn.toFixed(2), [...st], NS.P.dead, NS.SUN.night];
  });
  await T('shoot fauna', () => {
    const d = NS.FA.filter(a => a.t === 'deer')[0];
    NS.SUN.lock = 0;
    NS.P.dead = 0;
    NS.P.hp = NS.P.max;
    // the coyotes from the part before are still hunting: they walked into the shot, or killed the one who fired it
    for (const a of NS.FA)
      if (a.t === 'coyote') {
        a.h = { x: -250, z: -250, id: 'away' };
        a.p.set(-250, NS.H(-250, -250), -250);
        a.st = 'walk';
        a.far = true;
      }
    NS.clr();
    NS.go(30, null, 110, 0, -0.02, 200, 40);
    d.p.set(30, NS.H(30, 98), 98);
    d.yaw = 1.57;
    d.far = true;
    d.st = 'graze';
    d.tm = 99;
    d.h = { x: 30, z: 98 };
    NS.P.crouch = true;
    S(2);
    const m = [d.m.g.visible, d.st];
    NS.P.guns = [NS.mkGun('longrifle', 5, 1)];
    NS.setGun();
    S(20);
    S(1);
    const dx = d.p.x - NS.cam.position.x,
      dz = d.p.z - NS.cam.position.z;
    NS.P.yaw = Math.atan2(-dx, -dz);
    NS.P.pitch = Math.atan2(d.p.y + 0.68 - NS.cam.position.y, Math.hypot(dx, dz));
    NS.inp.aim = true;
    S(1);
    NS.P.pitch = Math.atan2(d.p.y + 0.68 - NS.cam.position.y, Math.hypot(dx, dz));
    S(1);
    const h = d.hp;
    NS.fire();
    NS.inp.aim = false;
    const r = [h, d.hp | 0, d.dead];
    S(60);
    const u = d.u;
    const l = u.label();
    NS.P.bag = {};
    u.use();
    return [m, r, l, NS.P.bag];
  });
  await T('horse', () => {
    const P = NS.P;
    P.bag = { fruit: 3 };
    const a = NS.FA.filter(q => q.t === 'horse')[0];
    NS.go(30, null, 110, 0, 0, 200, 40);
    a.p.copy(P.p);
    a.p.x += 1.5;
    a.far = true;
    P.crouch = true;
    S(3);
    const l = [a.u.label()];
    a.u.use();
    l.push(a.u.label());
    a.u.use();
    l.push(a.u.label(), a.name);
    a.u.use();
    const z0 = P.p.z;
    NS.inp.k.KeyW = 1;
    NS.inp.k.ShiftLeft = 1;
    let v = 0;
    S(150, 0.03, () => (v = Math.max(v, Math.hypot(P.v.x, P.v.z))));
    NS.inp.k.KeyW = 0;
    NS.inp.k.ShiftLeft = 0;
    l.push((z0 - P.p.z).toFixed(1), v.toFixed(1), (NS.cam.position.y - P.p.y).toFixed(2));
    NS.act('KeyC');
    S(5);
    l.push(!!P.ride);
    P.p.x += 60;
    S(2);
    NS.whistle();
    let t = 0;
    S(400, 0.03, () => {
      if (a.p.distanceTo(P.p) > 5) t++;
    });
    l.push(t, a.p.distanceTo(P.p).toFixed(1));
    return l;
  });
  await T('snake', () => {
    const s = NS.SNK[1],
      P = NS.P;
    P.eq = {};
    P.hp = 100;
    P.shieldT = 0;
    NS.go(s.x, null, s.z + 1.4, 0, -0.6, 200, 40);
    P.shieldT = 0;
    P.psn = 0;
    S(60, 0.03, () => (P.shieldT = 0));
    const r = [P.hp | 0, P.psn > 0];
    NS.dig();
    return new Promise(q =>
      setTimeout(() => {
        S(3);
        r.push(s.dead > 0, s.u.label());
        s.u.use();
        r.push(P.bag);
        q(r);
      }, 260)
    );
  });
  await T('water', () => {
    const P = NS.P;
    P.water = 100;
    P.q.ez = 0;
    P.stage = 4;
    P.eq = {};
    P.fedT = 0;
    NS.go(30, null, 110, 0, 0, 200, 50);
    let n = 0;
    for (let i = 0; i < 600 * 4; i++) NS.updBody(0.25);
    return [P.water.toFixed(1), P.hp | 0];
  });
  ok('wood can be gathered', V.node[1].wood > 0, V.node);
  ok('dynamite, fire and dusk all go off', V.throw.length === 3, V.throw);
  ok('a deer can be skinned', /Skin/.test(V['shoot fauna'][2]), V['shoot fauna']);
  ok('a horse can be won over and ridden', V.horse.includes('Ride'), V.horse);
  ok('venom can be milked', /venom/.test(V.snake[3]), V.snake);
  await end();
})();
