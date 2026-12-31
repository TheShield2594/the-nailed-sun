// Every gun, emptied and reloaded by hand.
(async () => {
  const { b, p, bad, ok, end } = await require('./lib/kit').kit({
    t: 1,
    vp: { width: 320, height: 180 },
    n: 8
  });
  const V = await p.evaluate(() => {
    const run = n => {
      const r = NS.R.render;
      NS.R.render = () => {};
      NS.pause(false);
      for (let i = 0; i < n; i++) {
        if (NS.ov) NS.closeOv();
        NS.frame(0.04);
      }
      NS.R.render = r;
      NS.pause(true);
    };
    const o = [];
    for (const t of ['flintlock', 'repeater', 'shotgun', 'revolver', 'longrifle', 'chopper']) {
      NS.P.guns = [NS.mkGun(t, 3, 2)];
      NS.P.cur = 0;
      NS.setGun();
      NS.P.ammo = { long: 9, shell: 9, rifle: 20, belt: 99 };
      run(20);
      const g = NS.P.guns[0];
      g.mag = 0;
      NS.reload();
      run(110);
      o.push([t, g.mag]);
    }
    return o;
  });
  const FULL = { flintlock: 1, repeater: 10, shotgun: 4, revolver: 6, longrifle: 4, chopper: 44 };
  for (const [t, n] of V) ok(t + ' reloads to full', n === FULL[t], n);
  await end();
})();
