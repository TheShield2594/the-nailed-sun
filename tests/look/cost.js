// What a place costs to draw: triangles, draw calls, objects, script time.
// node tests/look/cost.js town        townback rail glass bone spire grass mesa saloon mine chapel. One place per run
(async () => {
  const { b, p, s, bad } = await require('../lib/kit').kit({ t: 1, vp: { width: 320, height: 180 } });
  const V = {
    title: null,
    town: [0, 34, 0],
    townback: [0, -30, 3.14],
    rail: [-190, 60, 0.6],
    glass: [190, -10, -2.4],
    bone: [20, 215, -2.6],
    spire: [10, -215, 0.3],
    grass: [-60, 80, 2.2],
    mesa: [90, 150, 0.8],
    saloon: [-20, 24, 1.5],
    mine: 'mine',
    chapel: 'chapel'
  };
  for (const k of (process.argv[2] || 'town,townback,rail,glass,bone,spire,grass,saloon').split(',')) {
    const v = V[k];
    const o = await p
      .evaluate(
        ([k, v]) => {
          const N = NS,
            P = N.P;
          while (N.ov) N.closeOv();
          N.evq && N.evq(1e9);
          if (typeof v === 'string') N.goUG(v);
          else {
            N.go(v[0], null, v[1], v[2], -0.03, 205, 36);
          }
          P.q.free = 1;
          P.stage = 5;
          N.step(
            20,
            0.03,
            () => {
              P.shieldT = 9;
              while (N.ov) N.closeOv();
            },
            0
          );
          N.updSky(true);
          N.grassNow && N.grassNow();
          const R = N.R,
            I = R.info.render,
            r0 = R.render,
            sm = R.shadowMap,
            sr = sm.render,
            CNT = [],
            SHD = [];
          R.render = (sc, c) => {
            const a = [I.calls, I.triangles],
              t0 = performance.now();
            r0.call(R, sc, c);
            if (sc === N.scene) CNT.push([I.calls - a[0], I.triangles - a[1], performance.now() - t0]);
          };
          sm.render = (l, sc, c) => {
            const a = [I.calls, I.triangles];
            sr.call(sm, l, sc, c);
            if (sc === N.scene) SHD.push([I.calls - a[0], I.triangles - a[1]]);
          };
          N.pause(false);
          N.frame(0.016);
          N.frame(0.016);
          N.frame(0.016);
          N.pause(true);
          R.render = r0;
          sm.render = sr;
          const m = CNT[CNT.length - 1],
            sh = SHD.slice(-1)[0] || [0, 0],
            far = SHD[0] || [0, 0];
          let vis = 0,
            sk = 0,
            all = 0;
          N.scene.traverseVisible(o => {
            if (o.isMesh) {
              vis++;
              if (o.isSkinnedMesh) sk++;
            }
          });
          N.scene.traverse(o => {
            if (o.isMesh) all++;
          });
          const rs = N.R.render;
          N.R.render = () => {};
          N.pause(false);
          const t0 = performance.now();
          for (let i = 0; i < 200; i++) N.frame(0.016);
          const js = (performance.now() - t0) / 200;
          N.pause(true);
          N.R.render = rs;
          return {
            k,
            firstShadow: far,
            subMs: CNT.map(q => q[2] | 0),
            mainCalls: m[0] - sh[0],
            mainTri: m[1] - sh[1],
            shCalls: sh[0],
            shTri: sh[1],
            vis,
            sk,
            all,
            js: +js.toFixed(2),
            frameCalls: N.R.info.render.calls,
            prog: N.R.info.programs.length,
            mem: N.R.info.memory,
            heap: (performance.memory.usedJSHeapSize / 1e6) | 0
          };
        },
        [k, v]
      )
      .catch(e => ({ k, e: e.message.slice(0, 200) }));
    console.log(JSON.stringify(o));
  }
  console.log(bad());
  process.exit();
})();
