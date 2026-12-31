// Every side job, start to finish, each in a game of its own. node tests/jobs.js barrel,race   plays only those.
const { kit, ok } = require('./lib/kit');
const play = async id => {
  const { b, p, bad } = await kit({ vp: { width: 320, height: 180 } });
  if (!id) {
    const all = await p.evaluate(() => Object.keys(NS.MS).filter(k => k !== 'board'));
    await b.close();
    return all;
  }
  const r = await p.evaluate(
    IDS => {
      const N = NS,
        P = N.P,
        out = [],
        st = (n, f) => N.step(n, 0.05, f, 0);
      const near = () => {
        const g = N.goal();
        return g;
      };
      N.evq(1e9);
      P.q.free = 1;
      P.q.brief = 1;
      P.nails = 1;
      P.lv = 5;
      P.q.b_edda = 1;
      P.q.b_june = 1;
      P.guns = [N.mkGun('repeater', 5, 2)];
      N.setGun();
      const go = (x, z) => {
        N.go(x, null, z, 0, 0, 215, 36);
      };
      for (const id of IDS) {
        try {
          N.msStart(id);
          for (const e of [...N.E]) N.removeE(e);
          let k = 0;
          const L = [];
          while (P.ms[id] && !P.ms[id].d && k++ < 60) {
            const m = P.ms[id],
              S = N.MS[id].steps[m.s];
            if (S.to) {
              L.push('talk ' + S.to);
              if (id === 'feast') P.bag.meat = 3;
              N.msTalk(S.to);
              while (N.ov === 'say') N.sayN();
              continue;
            }
            st(3);
            const g = N.goal();
            const a = g[1];
            const before = m.s;
            if (a && !['race', 'over', 'courier'].includes(id)) go(a[0] + 1, a[1] + 1);
            st(4);
            // use whatever is here
            const u = N.USE.find(u => u.pr >= 4 && Math.hypot(u.x - P.p.x, u.z - P.p.z) < 6 && u.label());
            if (u && !['over'].includes(id)) {
              u.use();
              st(3);
            }
            for (const e of [...N.E])
              if (!e.dead && e.grp && e.grp.id === 'ms') {
                N.killE(e, {});
              }
            if (id === 'feast') {
              P.bag.meat = 3;
              P.ms[id].v = 1;
            }
            if (id === 'shot') {
              for (const q of [...N.SHT]) if (q.on && !('i' in q)) q.hit(9);
            }
            if (id === 'faces') {
              for (const q of [...N.SHT])
                if (q.on && !('i' in q) && Math.hypot(q.x - P.p.x, q.z - P.p.z) < 9) q.hit(99, 1);
            }
            if (id === 'closing') {
              N.SUN.el = N.SUN.tel = -0.2;
              N.SUN.nightT = 999;
              P.nails = 3;
            }
            if (id === 'race') {
              if (!P.ride) {
                const h = N.FA.find(a => a.t === 'horse' && !a.dead);
                h.mine = 1;
                N.mount(h);
              }
              const q = N.goal()[1];
              if (q) {
                P.p.x = q[0];
                P.p.z = q[1];
                P.ride.p.copy(P.p);
              }
            }
            if (id === 'over') {
              const w = N.RT.over;
              if (m.s === 0) go(a[0], a[1]);
              else if (w && w.W)
                for (const q of w.W) {
                  q.hp = 100;
                }
              st(60);
              for (const e of [...N.E]) if (!e.dead && e.prey) N.killE(e, {});
            }
            if (id === 'courier' && m.s === 0) {
              const r = N.RT.courier;
              if (r && r.e && !r.e.dead) {
                st(20);
                L.push('cour ' + Math.round(r.p.x));
                go(r.p.x + 3, r.p.z);
                st(4);
                N.killE(r.e, {});
              } else if (r && r.bg) go(r.bg[0] + 1, r.bg[1]);
            }
            st(6);
            if (P.ms[id] && P.ms[id].s !== before) L.push('step ' + P.ms[id].s);
            P.hp = P.max;
            P.dead = 0;
          }
          if (P.ride) N.dismount();
          P.nails = 1;
          N.SUN.el = N.SUN.tel = 0.6;
          out.push(
            id +
              ' ' +
              (P.ms[id] && P.ms[id].d ? 'DONE' : 'STUCK s' + (P.ms[id] || {}).s) +
              ' tries ' +
              k +
              ' [' +
              L.join(',') +
              ']'
          );
        } catch (e) {
          out.push(id + ' ERR ' + e.message + ' ' + (e.stack || '').split('\n')[1]);
        }
      }
      return out;
    },
    [id]
  );
  ok(id, / DONE /.test(r[0]), r[0]);
  const x = bad();
  if (x.length) ok(id + ': no errors on the page', false, x);
  await b.close();
};
(async () => {
  for (const id of process.argv[2] ? process.argv[2].split(',') : await play()) await play(id);
  process.exit(process.exitCode || 0);
})();
