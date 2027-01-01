// The seven who come back: their day, their talk, what they build, what they lost, and things that happen on the road.
(async () => {
  const { b, p, s, bad, ok, end } = await require('./lib/kit').kit({
    t: 1,
    vp: { width: 480, height: 270 },
    n: 8
  });
  const V = {},
    ev = async (n, f) => {
      try {
        V[n] = await p.evaluate(f);
        console.log(n, JSON.stringify(V[n]));
      } catch (e) {
        ok(n + ' runs', false, e.message);
      }
    };
  await p.evaluate(() => {
    window.run = (n, d = 0.05, f) => {
      const r = NS.R.render;
      NS.R.render = () => {};
      NS.pause(false);
      for (let i = 0; i < n; i++) {
        if (NS.ov) NS.closeOv();
        f && f(i);
        NS.P.shieldT = 9;
        NS.P.hp = NS.P.max;
        NS.frame(d);
      }
      NS.R.render = r;
      NS.pause(true);
    };
  });
  await ev('hid', () => {
    NS.go(-15, null, 24, 1.57, 0, 215, 36);
    run(10);
    return [NS.TF.length, NS.TF.map(n => [n.id, n.g.visible, n.st, +n.p.y.toFixed(2)])];
  });
  await ev('free', () => {
    NS.P.q.free = 0;
    NS.P.o_st1 = NS.P.o_st2 = 1;
    run(10);
    return [NS.P.q.free];
  });
  await ev('walk', () => {
    const out = [];
    for (let k = 0; k < 6; k++) {
      run(240);
      out.push(
        NS.TF.map(
          n =>
            n.id[0] +
            n.id[1] +
            ' ' +
            n.st +
            ' ' +
            n.p.x.toFixed(0) +
            ',' +
            n.p.z.toFixed(0) +
            ',' +
            n.p.y.toFixed(1)
        ).join(' | ')
      );
    }
    return out;
  });
  await ev('talk', () => {
    const o = [];
    for (const n of NS.TF) {
      NS.talkTo(n);
      while (NS.ov === 'say') NS.nextOv();
      o.push(
        n.id +
          ':' +
          NS.ov +
          ':' +
          [...document.querySelectorAll('.opts button b')].map(b => b.textContent).join('/')
      );
      NS.closeOv();
    }
    return o;
  });
  await ev('build', () => {
    const o = [];
    for (const k in NS.PRJ) {
      for (const i in NS.PRJ[k].c) NS.P.bag[i] = NS.PRJ[k].c[i];
      NS.build(k);
      run(6);
      o.push(k + NS.P.q['b_' + k]);
    }
    return o;
  });
  await ev('talk2', () => {
    const o = [];
    for (const n of NS.TF) {
      NS.talkTo(n);
      while (NS.ov === 'say') NS.nextOv();
      const L = [...document.querySelectorAll('.opts button')];
      o.push(n.id + ':' + L.map(b => b.querySelector('b').textContent + (b.disabled ? '(x)' : '')).join('/'));
      const q = L.find(b => /left behind/.test(b.textContent));
      q && q.click();
      while (NS.ov === 'say') NS.nextOv();
      NS.closeOv();
    }
    return o;
  });
  await ev('keep', () => {
    for (const k in NS.KEEP) {
      const u = NS.USE.find(u => u.label && String(u.label()) === 'Pick up ' + NS.KEEP[k].n);
      u ? u.use() : console.log('nokeep', k);
    }
    const o = [];
    for (const n of NS.TF) {
      NS.talkTo(n);
      while (NS.ov === 'say') NS.nextOv();
      const q = [...document.querySelectorAll('.opts button')].find(b => /Give back/.test(b.textContent));
      q && q.click();
      while (NS.ov === 'say') NS.nextOv();
      o.push(NS.P.q['kd_' + n.id]);
    }
    return o;
  });
  await ev('night', () => {
    NS.SUN.el = NS.SUN.tel = (-10 * Math.PI) / 180;
    NS.P.ngt = 1;
    run(1500, 0.05, () => {
      NS.SUN.el = NS.SUN.tel = (-10 * Math.PI) / 180;
    });
    return [
      NS.SUN.night,
      NS.TF.map(n => n.id + ' ' + n.st + ' ' + n.p.x.toFixed(1) + ',' + n.p.z.toFixed(1))
    ];
  });
  for (const k of ['star', 'captive', 'duel'])
    await ev(
      k,
      `(()=>{NS.go(100,null,60,0,0,215,36);const ok=NS.startEv('${k}');run(120);const e=NS.EVT();if(!e)return[ok,'none'];for(const q of[...NS.E])NS.killE(q);run(20);if(e.u&&e.u.label()){e.u.use();while(NS.ov==='say')NS.nextOv()}const r=[ok,e.k,NS.ov,e.t];if('${k}'==='duel'){NS.duelGo();for(let i=0;i<400&&NS.DU();i++){run(1,.03,()=>{const D=NS.DU();if(D&&D.st===1){const g=e.a.g.position,c=NS.cam.position,dx=g.x-c.x,dy=g.y+1.15-c.y,dz=g.z-c.z;NS.P.yaw=Math.atan2(-dx,-dz);NS.P.pitch=Math.atan2(dy,Math.hypot(dx,dz));NS.inp.fire=D.t>.2}})}NS.inp.fire=false;r.push(e.won)}while(NS.ov)NS.closeOv();run(200);r.push(!!NS.EVT(),NS.P.q.resc,NS.TF.length);NS.endEv();return r})()`
    );
  await ev('raid', () => {
    NS.go(0, null, 0, 0, 0, 215, 36);
    const ok = NS.startEv('raid');
    run(200);
    const a = [NS.E.length, NS.TF.map(n => n.want + n.st)];
    for (const q of [...NS.E]) NS.killE(q);
    run(400);
    return [ok, a, !!NS.EVT(), NS.P.coin];
  });
  ok('the street empties and people come out', V.free[0] === 1);
  ok('everything can be built', V.build.length === 8 && V.build.every(q => q.endsWith('1')), V.build);
  ok(
    'every lost thing can be found and given back',
    V.keep.length === 7 && V.keep.every(q => q === 1),
    V.keep
  );
  ok(
    'they all go in for the night',
    V.night[1].filter(
      q =>
        Math.hypot(
          ...q
            .split(' ')
            .pop()
            .split(',')
            .map((n, i) => n - [-20, 24][i])
        ) < 14
    ).length >= 6,
    V.night
  );
  ok('the duel can be won', V.duel.includes(true), V.duel);
  // faces: they blink, and the head follows whoever is in front of them without ever winding up
  await ev('faces', () => {
    const n = NS.TF.find(q => q.id === 'gus');
    NS.P.q.free = 1;
    NS.go(0, null, 34, 0, 0, 205, 36);
    n.cut = { x: 0, z: 30, yaw: 0, an: 'idle' };
    run(20);
    n.cut = null;
    let shut = 0,
      open = 0;
    const l = n.per.lid,
      turn = (x, z) => {
        const q = n.per.b.Head;
        for (let i = 0; i < 90; i++) {
          n.p.set(0, NS.H(0, 30), 30);
          n.yaw = 0;
          n.hd.a = n.hd.a || 0;
          NS.P.p.set(x, NS.H(x, z), z);
          n.per.loco(0, 0.05, 'idle', 0, {});
          NS.lookAbout(n, 0.05, 'idle', Math.hypot(x, z - 30));
        }
        n.g.updateMatrixWorld(true);
        const d = new NS.T.Quaternion();
        q.getWorldQuaternion(d);
        return [n.hd.a, d.toArray()];
      };
    const a = turn(-2, 28),
      b = turn(2, 28),
      a2 = turn(-2, 28);
    // walking about is what makes them blink. First a while with none due, then one that is
    const look = (t, s) => {
      l.t = t;
      for (let i = 0; i < s / 0.01; i++) {
        n.per.loco(0, 0.01, 'idle', 0, {});
        if (l.v.x > 0.9) shut++;
        if (l.v.x < 0.1) open++;
      }
      return [shut, open];
    };
    const calm = look(1.5, 1.4),
      due = look(0.05, 0.2);
    const dot = (x, y) => Math.abs(x.reduce((s, v, i) => s + v * y[i], 0));
    return { a: a[0], b: b[0], back: dot(a[1], a2[1]), moved: dot(a[1], b[1]), calm, due };
  });
  const F = V.faces || {};
  ok(
    'a head turns to whoever is on the left, and on the right',
    F.a * F.b < 0 && Math.abs(F.a) > 0.4 && F.moved < 0.95
  );
  ok('and does not wind up', F.back > 0.98, F.back);
  ok('eyes stay open until a blink is due', F.calm && !F.calm[0] && F.calm[1] >= 139, F.calm);
  ok(
    'and then they shut and open again',
    F.due && F.due[0] >= 3 && F.due[0] < 9 && F.due[1] > F.calm[1] + 2,
    F.due
  );
  await end();
})();
