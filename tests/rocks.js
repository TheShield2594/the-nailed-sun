// The red rocks: none of them floats, and the walls you bump into are where the rock is.
(async () => {
  const { p, ok, end } = await require('./lib/kit').kit({ vp: { width: 320, height: 180 } });
  const V = await p.evaluate(() => {
    const N = NS,
      { T, V3, H } = N,
      o = { n: 0, float: [], inside: 0, air: 0, bare: 0, bald: 0, rays: 0, kinds: {}, open: [] },
      // the sides of a model at knee height and below, one corner for each eighth of the way around
      feet = g => {
        const a = g.attributes.position,
          q = Array(8).fill(null);
        for (let i = 0; i < a.count; i++) {
          const k = Math.floor(((Math.atan2(a.getZ(i), a.getX(i)) + Math.PI) / (2 * Math.PI)) * 7.999);
          if (!q[k] || a.getY(i) < q[k].y) q[k] = new V3().fromBufferAttribute(a, i);
        }
        return q.filter(Boolean);
      },
      // where a model is cut open: sides of triangles that no other triangle shares
      rim = g => {
        const a = g.attributes.position,
          id = new Map(),
          at = [...Array(a.count).keys()].map(i => {
            const k = [a.getX(i), a.getY(i), a.getZ(i)].map(q => q.toFixed(3)).join();
            if (!id.has(k)) id.set(k, i);
            return id.get(k);
          }),
          n = new Map();
        for (let i = 0; i < g.index.count; i += 3)
          for (let j = 0; j < 3; j++) {
            const e = [at[g.index.getX(i + j)], at[g.index.getX(i + ((j + 1) % 3))]]
              .sort((x, y) => x - y)
              .join();
            n.set(e, (n.get(e) || 0) + 1);
          }
        return [...n]
          .filter(q => q[1] === 1)
          .flatMap(q => q[0].split(',').map(i => new V3().fromBufferAttribute(a, +i)));
      },
      M = new T.Matrix4(),
      inv = new T.Matrix4(),
      rc = new T.Raycaster(),
      v = new V3(),
      to = new V3();
    N.scene.updateMatrixWorld();
    N.scene.traverse(m => {
      const k = m.isInstancedMesh && /^p:((mesa|hoodoo|arch)_\w)$/.exec(m.name)?.[1];
      if (!k) return;
      const F = feet(m.geometry),
        O = rim(m.geometry),
        one = new T.Mesh(m.geometry, new T.MeshBasicMaterial({ side: T.DoubleSide }));
      one.matrixAutoUpdate = false;
      for (let i = 0; i < m.count; i++) {
        m.getMatrixAt(i, M);
        o.n++;
        o.kinds[k] = (o.kinds[k] || 0) + 1;
        const up = Math.max(...F.map(f => (v.copy(f).applyMatrix4(M), v.y - H(v.x, v.z))));
        if (up > 0.05) o.float.push([k, +up.toFixed(1), Math.round(v.x), Math.round(v.z)]);
        const gap = Math.max(...O.map(f => (v.copy(f).applyMatrix4(M), v.y - H(v.x, v.z))));
        if (gap > 0.05)
          o.open.push([k, +gap.toFixed(1), Math.round(v.setFromMatrixPosition(M).x), Math.round(v.z)]);
        // from eight sides towards the middle, at the height of a chest: what is seen first, and what is hit first
        if (i % 3 || k === 'arch_a') continue;
        one.matrixWorld.copy(M);
        inv.copy(M).invert();
        const c = new V3().setFromMatrixPosition(M);
        // its own walls stand in its middle, or along its length and turned the same way
        const yaw = Math.atan2(-M.elements[2], M.elements[0]),
          own = N.COL.filter(w => {
            if (Math.hypot(w.x - c.x, w.z - c.z) < 0.02) return true;
            if (Math.hypot(w.c - Math.cos(yaw), w.s - Math.sin(yaw)) > 0.01) return false;
            v.set(w.x, w.y, w.z).applyMatrix4(inv);
            return Math.abs(v.z) < 1.3 && Math.abs(v.x) < 8 && Math.abs(v.y) < 9;
          }),
          near = N.COL.filter(w => w.so && !w.off && Math.hypot(w.x - c.x, w.z - c.z) < 40),
          hits = (l, x, y, z) =>
            l.some(w => {
              const X = x - w.x,
                Z = z - w.z;
              return (
                Math.abs(y - w.y) < w.hy &&
                Math.abs(X * w.c - Z * w.s) < w.hx &&
                Math.abs(X * w.s + Z * w.c) < w.hz
              );
            });
        if (!own.length) o.bald++;
        for (let j = 0; j < 8; j++) {
          const a = (j / 8) * 2 * Math.PI,
            d = new V3(-Math.cos(a), 0, -Math.sin(a)),
            s = new V3(c.x - d.x * 16, 0, c.z - d.z * 16);
          // walk in along the ground, as far as it is fairly level
          let wall = -1,
            mine = -1,
            rock = -1;
          for (let t = 0; t < 16; t += 0.5) {
            const x = s.x + d.x * t,
              z = s.z + d.z * t,
              y = H(x, z) + 1.1;
            if (rock < 0) {
              // along the slope, or a step up would go over the face without seeing it
              to.set(x + d.x * 0.5, H(x + d.x * 0.5, z + d.z * 0.5) + 1.1, z + d.z * 0.5).sub(v.set(x, y, z));
              rc.far = to.length();
              rc.set(v, to.normalize());
              const h = rc.intersectObject(one)[0];
              if (h) rock = t + (h.distance / rc.far) * 0.5;
            }
            for (let q = 0; q < 0.5 && (wall < 0 || mine < 0); q += 0.1) {
              const X = x + d.x * q,
                Z = z + d.z * q,
                Y = H(X, Z) + 1.1;
              if (wall < 0 && hits(near, X, Y, Z)) wall = t + q;
              if (mine < 0 && hits(own, X, Y, Z)) mine = t + q;
            }
          }
          // past it on this side: neither the rock nor its wall. Other things have walls too, and those are not counted
          if (rock < 0 && mine < 0) continue;
          if (rock < 0) {
            o.bare++;
            rock = 99;
          }
          o.rays++;
          if (rock < 99 && (wall < 0 || wall - rock > 1.5)) o.inside++;
          if (mine >= 0 && rock - mine > 1.5) o.air++;
        }
      }
    });
    // the hut at the mine stands against a rock. None of it may come through the back wall
    o.hut = 0;
    const s = N.SITES.mine;
    N.scene.traverse(m => {
      if (!m.isInstancedMesh || !m.name.startsWith('p:mesa')) return;
      const a = m.geometry.attributes.position;
      for (let i = 0; i < m.count; i++) {
        m.getMatrixAt(i, M);
        v.setFromMatrixPosition(M);
        if (Math.hypot(v.x - s.x, v.z - s.z) > 20) continue;
        for (let j = 0; j < a.count; j++) {
          v.fromBufferAttribute(a, j).applyMatrix4(M);
          // in the hut's own directions: it is 6 by 5.5 and turned, see MINE HEAD in 2sites.js
          const x = v.x - s.x - 11,
            z = v.z - s.z - 8,
            c = Math.cos(-0.9),
            n = Math.sin(-0.9);
          if (Math.abs(x * c - z * n) < 3 && Math.abs(x * n + z * c) < 2.75 && v.y > H(v.x, v.z)) o.hut++;
        }
      }
    });
    return o;
  });
  console.log(JSON.stringify({ ...V, float: V.float.length }));
  ok('all six kinds stand in the desert', Object.keys(V.kinds).length === 6 && V.n > 150, V.kinds);
  ok('no rock hangs over the ground', !V.float.length, V.float.slice(0, 8));
  // what is left of inside is mostly rubble at the foot, which you wade into.
  // The rocks before these: 23 in 100 inside, 6 in 100 air. These: 10 and 2
  ok('no rock is open where you can see it', !V.open.length, V.open.slice(0, 8));
  ok('no rock inside the hut at the mine', V.hut === 0, V.hut);
  ok('every rock has its walls', V.bald === 0, V.bald);
  ok('the walls are where the rock is', V.inside / V.rays < 0.15 && V.air / V.rays < 0.04, [
    V.inside,
    V.air,
    V.rays
  ]);
  await end();
})();
