// Lighter far shapes: fewer triangles far away, the full shape up close and through a scope, and bones still work
(async () => {
  const { p, ok, end } = await require('./lib/kit').kit({ t: 1, vp: { width: 960, height: 540 }, n: 5 });
  const o = await p.evaluate(() => {
    const N = NS,
      P = N.P,
      r = {},
      draw = N.R.render;
    N.evq(1e9);
    P.q.free = 1;
    N.go(-60, null, 60, 0, 0, 205, 36);
    N.R.render = () => {};
    N.pause(false);
    const fr = n => {
      for (let i = 0; i < n; i++) {
        while (N.ov) N.closeOv();
        P.hp = P.max;
        P.p.set(-60, N.H(-60, 60) + 0.1, 60);
        P.yaw = P.pitch = 0;
        N.frame(0.0005);
      }
    };
    fr(3);
    while (N.E.length) N.removeE(N.E[0]);
    const e = N.spawn('acolyte', -60, 50, {}),
      tris = () => e.per.mesh.reduce((s, m) => s + m.geometry.index.count / 3, 0),
      at = d => {
        // wait until its shapes are made
        for (let i = 0; i < 400; i++) {
          e.p.set(-60, N.H(-60, 60 - d), 60 - d);
          e.st = 'idle';
          e.aw = 0;
          fr(1);
          N.THIN.t = -1e9;
          N.thin(performance.now());
          if (i > 3 && !N.FARL.todo.length && !N.FARL.job) break;
        }
        return tris();
      };
    r.near = at(4);
    r.mid = at(22);
    r.far = at(60);
    r.bones = e.per.mesh.every(
      m =>
        m.skeleton &&
        m.geometry.attributes.skinIndex &&
        m.geometry.attributes.skinIndex === m.userData.full.attributes.skinIndex
    );
    // every corner it draws exists
    r.inside = e.per.mesh.every(m => {
      const n = m.geometry.attributes.position.count,
        ix = m.geometry.index.array;
      for (let i = 0; i < ix.length; i++) if (ix[i] >= n) return false;
      return true;
    });
    // so does the wheel on the long scope, which enlarges the finished picture
    P.guns = [N.mkGun('longrifle', 1, 0)];
    P.cur = 0;
    N.inp.aim = true;
    e.p.set(-60, N.H(-60, 0), 0);
    fr(3);
    N.VS_.aim = 1;
    const wheel = (n, dy) => {
      for (let i = 0; i < n; i++) dispatchEvent(new WheelEvent('wheel', { deltaY: dy }));
      for (let i = 0; i < 3; i++) (N.frame(0.03), (N.VS_.aim = 1));
      return at(60);
    };
    r.lens = [wheel(9, 1), P.scz, wheel(9, -1), P.scz];
    N.inp.aim = false;
    N.VS_.aim = 0;
    fr(3);
    // a scope brings it back
    const f = N.cam.fov;
    N.cam.fov = 6;
    N.THIN.t = -1e9;
    N.thin(performance.now());
    r.scope = tris();
    N.cam.fov = f;
    r.back = at(4);
    // the whole view
    const all = on => {
      N.THIN.on = on;
      N.THIN.t = -1e9;
      N.thin(performance.now());
      let n = 0;
      N.scene.traverseVisible(m => {
        if (m.userData.full && m.geometry.index)
          n += (m.geometry.index.count / 3) * (m.isInstancedMesh ? m.count : 1);
      });
      return Math.round(n);
    };
    r.all = [all(0), all(1)];
    const t = performance.now();
    for (let i = 0; i < 20; i++) {
      N.THIN.t = -1e9;
      N.thin(performance.now());
    }
    r.ms = (performance.now() - t) / 20;
    all(0);
    r.whole = 0;
    N.scene.traverseVisible(m => {
      if (m.userData.full && m.geometry !== m.userData.full) r.whole++;
    });
    N.THIN.on = 1;
    N.R.render = draw;
    fr(2);
    N.pause(true);
    return r;
  });
  console.log(JSON.stringify(o));
  ok('up close it is whole', o.near > 5000 && o.back === o.near, [o.near, o.back]);
  ok('a little way off it is half', o.mid < o.near * 0.6 && o.mid > o.near * 0.15, o.mid);
  ok('far off it is a tenth or so', o.far < o.near * 0.2 && o.far > 300, o.far);
  ok('a scope brings the whole of it back', o.scope === o.near, o.scope);
  ok('and so does turning its wheel', o.lens[0] < o.near && o.lens[2] === o.near && o.lens[3] === 4, o.lens);
  ok('it still has its bones, and no corner is missing', o.bones && o.inside);
  ok('people, animals and props in the whole county are much lighter', o.all[1] < o.all[0] * 0.6, o.all);
  ok('looking costs little', o.ms < 8, +o.ms.toFixed(2));
  ok('switched off, everything is whole again', o.whole === 0, o.whole);
  // the skin of the great nails closes: the last strip starts where the first one did
  const gap = await p.evaluate(() => {
    let m = 0;
    for (const [k, h] of [
      [1, 1],
      [4.6, 6.4]
    ]) {
      const a = NS.nailMesh(k, h).children[0].geometry.attributes;
      for (let i = 0; i < a.position.count; i += 49)
        for (const q of [a.position, a.color])
          for (const g of ['getX', 'getY', 'getZ']) m = Math.max(m, Math.abs(q[g](i) - q[g](i + 48)));
    }
    return m;
  });
  ok('the great nails have no seam', gap === 0, gap);
  await end();
})();
