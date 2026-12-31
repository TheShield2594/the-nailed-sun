// The wide shadow, redrawn while the sun is dragged: what it costs, and that it leaves the world as it was
(async () => {
  const { p, ok, end } = await require('./lib/kit').kit({ t: 1, vp: { width: 320, height: 180 }, n: 5 });
  const o = await p.evaluate(() => {
    const N = NS,
      P = N.P,
      each = f => N.scene.traverse(m => m.isMesh && f(m));
    while (N.ov) N.closeOv();
    N.go(0, null, 34, 0, -0.03, 205, 36);
    P.q.free = 1;
    P.stage = 5;
    N.step(10, 0.03, () => ((P.shieldT = 9), N.ov && N.closeOv()), 0);
    let L;
    N.scene.traverse(q => {
      if (q.isDirectionalLight && q.castShadow && (!L || q.shadow.camera.right > L.shadow.camera.right))
        L = q;
    });
    const drag = on => {
      N.FARL.on = on;
      N.SUN.az += 0.05;
      N.SUN.taz = N.SUN.az;
      N.updSky(true);
      L.shadow.needsUpdate = true;
      const a = [];
      let near = 0;
      N.scene.traverse(m => {
        if (m.isMesh)
          m.onBeforeShadow = (r, ob, c, sc, g) => {
            const n =
              ((g.index ? g.index.count : g.attributes.position.count) / 3) *
              (m.isInstancedMesh ? m.count : 1);
            if (sc === L.shadow.camera) a.push(n);
            else near += n;
          };
      });
      N.pause(false);
      N.frame(0.016);
      N.pause(true);
      return { far: Math.round(a.reduce((x, y) => x + y, 0)), near: Math.round(near) };
    };
    N.farList();
    N.farStep(1e5);
    const was = new Map();
    // the lighter far shapes swap as well, for their own reasons (see thin.js). Not while we compare
    N.THIN.on = 0;
    N.THIN.t = -1e9;
    N.thin(performance.now());
    each(m => was.set(m, [m.geometry, m.castShadow]));
    const before = drag(0),
      after = drag(1);
    let changed = 0;
    each(m => {
      const w = was.get(m);
      if (w && (w[0] !== m.geometry || w[1] !== m.castShadow)) changed++;
    });
    // one step of the work must stay short, however big the thing is
    N.FARL.geo.clear();
    N.farList();
    const T = [];
    while (N.FARL.todo.length || N.FARL.job) {
      const t = performance.now();
      N.farStep(0.01);
      T.push(performance.now() - t);
    }
    T.sort((a, b) => a - b);
    return {
      before,
      after,
      changed,
      left: N.FARL.list.length,
      slice: T[Math.floor(T.length * 0.99)],
      steps: T.length
    };
  });
  console.log(JSON.stringify(o));
  ok(
    'the wide shadow costs less than half',
    o.after.far > 1e5 && o.after.far < o.before.far * 0.5,
    o.after.far
  );
  ok('and stays under 3.6 million triangles in town', o.after.far < 3.6e6, o.after.far);
  ok(
    'the near shadow is still drawn in full',
    o.after.near > o.before.near * 0.95 && o.after.near > 1e5,
    o.after.near
  );
  ok('every shape is put back', o.changed === 0, o.changed);
  ok('the coarse shapes are made in short steps', o.steps > 300 && o.slice < 12, o.slice);
  await end();
})();
