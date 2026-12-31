// Where the triangles in a view come from, heaviest first.
// node tests/look/triangles.js x z yaw
(async () => {
  const { b, p, s, bad } = await require('../lib/kit').kit({ t: 1, vp: { width: 320, height: 180 } });
  const v = process.argv.slice(2).map(Number);
  console.log(
    JSON.stringify(
      await p.evaluate(v => {
        const N = NS,
          P = N.P,
          R = N.R;
        N.evq(1e9);
        N.go(v[0], null, v[1], v[2], -0.03, 205, 36);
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
        N.grassNow && N.grassNow();
        const L = {},
          D = {},
          rb = R.renderBufferDirect.bind(R),
          I = R.info.render;
        let main = 0;
        const sr = R.shadowMap.render.bind(R.shadowMap);
        let sh = 0;
        R.shadowMap.render = (...a) => {
          sh = 1;
          sr(...a);
          sh = 0;
        };
        R.renderBufferDirect = (c, sc, g, m, o, gr) => {
          const a = I.triangles;
          rb(c, sc, g, m, o, gr);
          const d = I.triangles - a;
          let n = o.name || '';
          let q = o;
          while (!n && q.parent && q.parent !== N.scene) {
            q = q.parent;
            n = q.name;
          }
          const k =
            (sh ? 'S ' : 'M ') +
            (m.name || (o.isInstancedMesh ? 'inst' : o.isSkinnedMesh ? 'skin' : 'mesh')) +
            '|' +
            (n || g.type) +
            '|' +
            (g.index ? (g.index.count / 3) | 0 : (g.attributes.position?.count / 3) | 0) +
            (o.isInstancedMesh ? 'x' + o.count : '');
          L[k] = (L[k] || 0) + d;
          D[k] = (D[k] || 0) + 1;
        };
        N.pause(false);
        N.frame(0.016);
        N.frame(0.016);
        for (const k in L) {
          delete L[k];
        }
        for (const k in D) delete D[k];
        N.frame(0.016);
        N.pause(true);
        const t = Object.entries(L).sort((a, b) => b[1] - a[1]);
        return [
          t.reduce((a, b) => a + b[1], 0),
          t.slice(0, 45).map(([k, n]) => k + ' = ' + ((n / 1000) | 0) + 'k /' + D[k])
        ];
      }, v),
      null,
      0
    ).replace(/","/g, '\n')
  );
  process.exit();
})();
