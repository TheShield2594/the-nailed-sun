// Every gun, emptied and reloaded by hand, then aimed with the real mouse button, before and after the spade.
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
  // the spade once left its timer a hair below zero, and nobody could aim again until they reloaded the page
  const held = async t => {
    await p.mouse.down({ button: 'right' });
    const a = await p.evaluate(() => (NS.step(40, 0.03, null, 0), NS.VS_.aim));
    await p.mouse.up({ button: 'right' });
    const b = await p.evaluate(() => (NS.step(40, 0.03, null, 0), NS.VS_.aim));
    ok(t, a > 0.9 && b < 0.1, [a, b]);
  };
  await p.evaluate(() => {
    NS.inp.noLock = true;
  });
  await p.mouse.move(160, 90);
  for (const t of Object.keys(FULL)) {
    await p.evaluate(t => {
      NS.P.guns = [NS.mkGun(t, 3, 2)];
      NS.P.cur = 0;
      NS.setGun();
      NS.VS_.dig = 0;
      NS.step(20, 0.03, null, 0);
    }, t);
    await held(t + ' aims');
    await p.keyboard.press('KeyF');
    const dug = await p.evaluate(() => {
      const was = NS.VS_.dig > 0;
      NS.step(60, 0.03, null, 0);
      return was;
    });
    ok(t + ' was put away for the spade', dug);
    await held(t + ' aims after digging');
  }
  await end();
})();
