// Sound in the real game: walls, doors, rooms, and the limit on how many play at once.
(async () => {
  const { p, bad, ok, end } = await require('./lib/kit').kit({ vp: { width: 300, height: 200 } });
  const st = await p.evaluate(async () => {
    NS.initAudio();
    const a = NS.ACX();
    try {
      await Promise.race([a.resume(), new Promise(f => setTimeout(f, 2000))]);
    } catch (e) {}
    await new Promise(f => setTimeout(f, 6000));
    return [a.state, Object.keys(NS.SMP).length];
  });
  ok('all takes decode', st[1] >= 117, st);
  const r = await p.evaluate(() => {
    const N = NS,
      P = N.P,
      o = {};
    const at = (x, z, y) => {
      N.go(x, y ?? null, z, 0, 0, 205, 36);
      N.step(
        8,
        0.03,
        () => {
          while (N.ov) N.closeOv();
          P.shieldT = 9;
        },
        0
      );
    };
    const q = (x, z, h = 1) => {
      N.SNX.oc.clear();
      N.SNX.rb = 12;
      const a = { x, z, y: N.H(x, z) + h };
      return +N.snMuff(a).toFixed(2);
    };
    at(0, 30);
    o.open = q(0, 15);
    o.behindSaloon = q(-32, 24);
    o.zone = N.zoneNow();
    const t0 = performance.now();
    for (let i = 0; i < 200; i++) q(-32 + i * 0.1, 24);
    o.ms = (performance.now() - t0) / 200;
    at(-20, 24, N.H(-20, 24) + 0.5);
    o.inside = N.zoneNow();
    o.fromInside = q(-26, 40);
    at(0, -60);
    o.church = N.zoneNow();
    at(150, 120);
    o.desert = N.zoneNow();
    N.goUG('mine');
    N.step(
      8,
      0.03,
      () => {
        while (N.ov) N.closeOv();
        P.shieldT = 9;
      },
      0
    );
    o.mine = N.zoneNow();
    const p0 = P.p.clone();
    o.mineAhead = q(p0.x, p0.z - 3);
    let far = 0;
    for (let a = 0; a < 6.28; a += 0.4)
      far = Math.max(
        far,
        (() => {
          N.SNX.oc.clear();
          N.SNX.rb = 12;
          return N.snMuff({ x: p0.x + Math.cos(a) * 14, y: p0.y + 1, z: p0.z + Math.sin(a) * 14 });
        })()
      );
    o.mineRound = +far.toFixed(2);
    return o;
  });
  ok('clear down the street', r.open < 0.2, r.open);
  ok('behind the saloon is muffled', r.behindSaloon >= 1, r.behindSaloon);
  ok('from inside, the street is muffled', r.fromInside > 0.25, r.fromInside);
  ok(
    'rooms',
    r.zone === 'town' &&
      r.inside === 'wood' &&
      r.church === 'church' &&
      r.desert === 'open' &&
      r.mine === 'cave',
    [r.zone, r.inside, r.church, r.desert, r.mine]
  );
  ok('mine: clear ahead, muffled round the bend', r.mineAhead < 0.3 && r.mineRound >= 1, [
    r.mineAhead,
    r.mineRound
  ]);
  ok('cost of a look, ms', r.ms < 0.3, +r.ms.toFixed(3));
  const w = await p.evaluate(() => {
    const N = NS,
      P = N.P;
    N.go(0, null, 30, 0, 0, 205, 36);
    for (let i = 0; i < 300; i++)
      N.smp(N.anyOf(['s_boom', 's_glass', 's_revolver', 's_sand'][i % 4]), 0.4, {
        p: { x: Math.sin(i) * 20, y: 1, z: Math.cos(i) * 20 }
      });
    N.step(
      30,
      0.03,
      () => {
        while (N.ov) N.closeOv();
        P.shieldT = 9;
      },
      0
    );
    return [N.SNX.v.length, N.SNX.er || 0];
  });
  ok('never more than 28 at once, no errors', w[0] <= 28 && !w[1], w);
  await end();
})();
