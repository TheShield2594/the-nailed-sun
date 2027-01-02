// The red rocks: none of them floats, and the walls you bump into are where the rock is.
(async () => {
  const { p, ok, end } = await require('./lib/kit').kit({ vp: { width: 320, height: 180 } });
  const V = await p.evaluate(() => {
    const N = NS,
      { T, V3, H } = N,
      o = { n: 0, float: [], inside: 0, air: 0, bare: 0, rays: 0, kinds: {} },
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
      M = new T.Matrix4(),
      inv = new T.Matrix4(),
      rc = new T.Raycaster(),
      v = new V3();
    N.scene.updateMatrixWorld();
    N.scene.traverse(m => {
      const k = m.isInstancedMesh && /^p:((mesa|hoodoo|arch)_\w)$/.exec(m.name)?.[1];
      if (!k) return;
      const F = feet(m.geometry),
        one = new T.Mesh(m.geometry, new T.MeshBasicMaterial({ side: T.DoubleSide }));
      one.matrixAutoUpdate = false;
      m.geometry.computeBoundingBox();
      const box = m.geometry.boundingBox;
      for (let i = 0; i < m.count; i++) {
        m.getMatrixAt(i, M);
        o.n++;
        o.kinds[k] = (o.kinds[k] || 0) + 1;
        const up = Math.max(...F.map(f => (v.copy(f).applyMatrix4(M), v.y - H(v.x, v.z))));
        if (up > 0.05) o.float.push([k, +up.toFixed(1), Math.round(v.x), Math.round(v.z)]);
        // from eight sides towards the middle, at the height of a chest: what is seen first, and what is hit first
        if (i % 3 || k === 'arch_a') continue;
        one.matrixWorld.copy(M);
        inv.copy(M).invert();
        const c = new V3().setFromMatrixPosition(M);
        for (let j = 0; j < 8; j++) {
          const a = (j / 8) * 2 * Math.PI,
            d = new V3(-Math.cos(a), 0, -Math.sin(a)),
            s = new V3(c.x - d.x * 16, 0, c.z - d.z * 16);
          // walk in along the ground, as far as it is fairly level
          let wall = -1,
            rock = -1;
          for (let t = 0; t < 16 && (wall < 0 || rock < 0); t += 0.5) {
            const x = s.x + d.x * t,
              z = s.z + d.z * t,
              y = H(x, z) + 1.1;
            rc.set(v.set(x, y, z), d);
            rc.far = 0.5;
            if (rock < 0) {
              const h = rc.intersectObject(one)[0];
              if (h) rock = t + h.distance;
            }
            if (wall < 0) {
              const h = N.rayCol(x, y, z, d.x, 0, d.z, 0.5, 'so');
              if (h >= 0) wall = t + h;
            }
          }
          // a wall and no rock: only if the wall stands inside the space this rock takes up. Other things have walls too
          if (rock < 0) {
            if (wall < 0) continue;
            const x = s.x + d.x * wall,
              z = s.z + d.z * wall;
            v.set(x, H(x, z) + 1.1, z).applyMatrix4(inv);
            if (!box.containsPoint(v)) continue;
            rock = 99;
            o.bare++;
          }
          o.rays++;
          if (wall < 0 || wall - rock > 1.5) o.inside++;
          if (wall >= 0 && rock - wall > 1.5) o.air++;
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
  // most of inside is rubble at the foot, which you wade into. Most of air is where a rock leans on a steep cliff.
  // The rocks before these: 38 in 100 inside, 21 in 100 air
  ok('no rock inside the hut at the mine', V.hut === 0, V.hut);
  ok('the walls are where the rock is', V.inside / V.rays < 0.25 && V.air / V.rays < 0.2, [
    V.inside,
    V.air,
    V.rays
  ]);
  await end();
})();
