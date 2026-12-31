// Stills from a cutscene at the given seconds.
// node tests/look/cutscene.js boss_meridian 2,5,8       boss_tallow, boss_vitrine, boss_marrow, nail, cutIntro, ...
(async () => {
  const [n, ts] = process.argv.slice(2);
  const { b, p, s, bad } = await require('../lib/kit').kit({ t: 1, vp: { width: 640, height: 360 } });
  await p.evaluate(n => {
    window.CUTS = 1;
    const N = NS,
      P = N.P;
    P.q.free = 1;
    N.go(0, null, 34, 0, 0, 205, 34);
    N.step(2, 0.05, 0, 0);
    const F = N.CUTF;
    if (n.startsWith('boss')) {
      const t = n.slice(5),
        A = N.ARENA[t];
      N.go(A.x + 12, null, A.z + 6, 0, 0, 215, 38);
      const e = N.spawn(t, A.x, A.z, { lv: 5 });
      e.st = 'fight';
      N.step(4, 0.03, 0, 0);
      F.cutBoss(
        e,
        { tallow: ['b1', 'b2'], vitrine: ['v1', 'v2'], marrow: ['m1', 'm2'], meridian: ['q1', 'q2'] }[t]
      );
    } else if (n === 'nail') F.cutNail(N.NAILS[0]);
    else F[n]();
  }, n);
  let t = 0;
  const k = n.replace('cut', 'c_');
  for (const T of ts.split(',').map(Number)) {
    await p.evaluate(d => {
      NS.pause(false);
      const r = NS.R.render;
      NS.R.render = () => {};
      for (let i = 0; i < d / 0.05; i++) NS.frame(0.05);
      NS.R.render = r;
      NS.pause(true);
    }, T - t);
    t = T;
    await s(
      k + '_' + T,
      `(()=>{NS.updSky(true);NS.pause(false);NS.reset();for(let i=0;i<4;i++)NS.frame(.004);NS.pause(true)})()`
    );
  }
  console.log(bad());
  process.exit();
})();
