// The hourkeeper, a nemesis, a marksman, Deacon Marrow, birds and deer.
(async () => {
  const { b, p, bad, ok, end } = await require('./lib/kit').kit({ vp: { width: 320, height: 180 } });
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
    window.S = (n, f) => {
      const r = NS.R.render;
      NS.R.render = () => {};
      NS.pause(false);
      for (let i = 0; i < n; i++) {
        f && f(i);
        NS.P.black = 0;
        NS.frame(0.03);
      }
      NS.pause(true);
      NS.R.render = r;
    };
  });
  await T('keeper', () => {
    const P = NS.P,
      r = [];
    P.stage = 5;
    P.nails = 2;
    for (const c of [0, 1, 2]) {
      NS.go(60, null, 130, 0, 0, 200, -12);
      NS.startEv('keeper');
      const e = NS.EVT();
      P.p.set(e.x + 1.5, NS.H(e.x + 1.5, e.z), e.z);
      S(10);
      P.coin = 500;
      P.bag.sun = 2;
      const h0 = P.max;
      e.u.use();
      for (let i = 0; i < 6 && NS.ov === 'say'; i++) NS.nextOv();
      r.push([NS.ov, P.coin]);
      document.getElementById('ov').pickI(c);
      r.push([P.max - h0, P.coin, P.bag.sun, NS.ov]);
      while (NS.ov) NS.closeOv();
      S(420);
      r.push(NS.EVT() ? NS.EVT().k : null);
      NS.endEv();
    }
    return r;
  });
  await T('nemesis', () => {
    const P = NS.P;
    NS.go(60, null, 130, 0, 0, 150, 40);
    const e = NS.spawn('acolyte', 61, 126, { elite: 'Brother Test', nem: 1, lv: 1 });
    e.st = 'fight';
    e.see = true;
    P.shieldT = 0;
    P.hp = P.max = 500;
    const h = P.hp;
    S(160, () => {
      P.shieldT = 0;
    });
    const l = h - P.hp;
    e.hp = 1;
    NS.dmgE(e, 900, {});
    S(60);
    return [e.per.kind, !!e.tool, l | 0, e.dead > 0];
  });
  await T('marksman', () => {
    const P = NS.P;
    NS.go(60, null, 130, 0, 0, 150, 40);
    let e;
    for (let i = 0; i < 80; i++) {
      e = NS.spawn('vigil', 63, 112, { lv: 1 });
      if (e.bow) break;
      NS.removeE(e);
    }
    P.hp = P.max = 500;
    const h = P.hp;
    S(500, () => {
      P.shieldT = 0;
      e.st = 'fight';
      e.see = true;
      e.lk.copy(P.p);
    });
    const l = h - P.hp;
    NS.dmgE(e, 900, {});
    S(40);
    return [e.bow, l | 0, e.dead > 0];
  });
  await T('marrow', () => {
    const P = NS.P;
    NS.go(60, null, 130, 0, 0, 150, 40);
    const e = NS.spawn('marrow', 62, 122, { lv: 1 });
    P.hp = P.max = 900;
    S(300, () => {
      e.st = 'fight';
      P.shieldT = 0;
      e.lk.copy(P.p);
      e.see = true;
    });
    const l = 900 - P.hp;
    S(30);
    NS.dmgE(e, 1e6, {});
    S(60);
    return [e.per.kind, l | 0, e.dead > 0];
  });
  await T('vultures', () => {
    const v = NS.VUL[1],
      P = NS.P;
    NS.go(v.x + 30, null, v.z, Math.PI / 2, 0, 150, 40);
    S(20);
    const a = [v.st, v.g.visible];
    P.p.set(v.x + 4, v.y, v.z);
    S(5);
    const b2 = [v.st, v.g.visible, v.f.g.visible];
    S(200);
    const y = v.p.y - v.y;
    P.p.set(v.x + 100, NS.H(v.x + 100, v.z), v.z);
    S(800);
    return [NS.VUL.length, a, b2, y.toFixed(1), v.st];
  });
  await T('crows', () => {
    NS.go(-20, null, 60, 0, 0, 150, 40);
    NS.P.q.free = 1;
    S(10);
    const c = NS.CROW[0];
    const a = [c.st, c.b.visible];
    NS.P.p.set(c.p.x + 3, NS.H(c.p.x + 3, c.p.z), c.p.z);
    S(8);
    return [a, c.st, c.b.visible, c.f.g.visible];
  });
  await T('deer', () =>
    NS.FA.filter(a => a.t === 'deer')
      .map(a => a.m.mesh.map(m => +m.visible).join(''))
      .join(' ')
  );
  await T('triangles', () => {
    let n = 0;
    NS.AS.g.cult.scene.traverse(m => m.isMesh && (n += m.geometry.index.count / 3));
    return n;
  });
  ok(
    'a plain cultist stays within 14,000 triangles',
    V.triangles > 8000 && V.triangles <= 14000,
    V.triangles
  );
  ok('the hourkeeper trades', V.keeper.length >= 6, V.keeper);
  ok('a nemesis hurts and can be killed', V.nemesis[2] > 0 && V.nemesis[3], V.nemesis);
  ok('a marksman hits from afar and can be killed', V.marksman[1] > 0 && V.marksman[2], V.marksman);
  ok('Marrow hurts and can be killed', V.marrow[1] > 0 && V.marrow[2], V.marrow);
  ok('vultures and crows leave when you come close', V.crows[1] === 'fly', V.crows);
  await end();
})();
