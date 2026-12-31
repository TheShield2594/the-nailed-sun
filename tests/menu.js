// The front page, driven the way a person would.
(async () => {
  const r = await require('./lib/browser').open({
    to: 150000,
    h: 'lowtest2',
    vp: { width: 900, height: 500 }
  });
  const { p } = r;
  const { ok } = require('./lib/kit');
  const st = () =>
    p.evaluate(() => ({
      k: NS.TI.k,
      pane: NS.TI.pane,
      b: NS.TI.b.id,
      az: NS.TI.az,
      el: NS.TI.el,
      mode: NS.mode,
      h: document.getElementById('title').hidden
    }));
  let s = await st();
  ok('opens on New game with no save', s.b === 'new');
  await p.keyboard.press('ArrowDown');
  s = await st();
  ok('down moves', s.b === 'tset');
  await p.keyboard.press('ArrowUp');
  await p.keyboard.press('ArrowUp');
  s = await st();
  ok('wraps to the end', s.b === 'tcred');
  await p.keyboard.press('Enter');
  s = await st();
  ok('enter opens credits', s.pane === 'cred' && s.k === 'cred');
  await p.keyboard.press('Escape');
  s = await st();
  ok('escape goes back', !s.pane && s.k === 'home');
  await p.hover('#tset');
  s = await st();
  ok('hover selects', s.b === 'tset');
  await p.click('#tset');
  await p.waitForTimeout(700);
  await p.locator('#sens').fill('1.7');
  ok(
    'look speed saved',
    await p.evaluate(() => JSON.parse(localStorage.getItem('nailed-sun-set') || '{}').sens === 1.7)
  );
  await p.click('#tp [data-v=tap]');
  ok('aim saved', await p.evaluate(() => localStorage.getItem('nailed-sun-aim') === 'tap'));
  await p.click('#tp [data-v=hold]');
  await p.click('#tp [data-t=x]');
  s = await st();
  ok('back button', !s.pane);
  const a = s;
  await p.mouse.move(500, 150);
  await p.mouse.down();
  await p.mouse.move(700, 60, { steps: 5 });
  await p.mouse.up();
  s = await st();
  ok('drag moves the sun', s.az > a.az + 0.05 && s.el > a.el + 0.03);
  ok('sound woke', await p.evaluate(() => !!NS.TI.aw));
  // the first picture of the game can take a slow machine more than the usual 30 seconds
  await p.click('#new', { timeout: 150000 });
  s = await st();
  ok('new game starts', s.mode === 'play' && s.h);
  ok('people put back', await p.evaluate(() => NS.TF.every(n => !n.lp && n.st === 'at') && !NS.P.q.free));
  const sun = await p.evaluate(() => {
    if (NS.CUT()) NS.endCut();
    NS.updSky();
    const to = q => {
      const [a, e] = [q.az, q.el].map(d => (d * Math.PI) / 180);
      return new NS.V3(Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e));
    };
    return [
      Math.round((NS.SUN.el * 180) / Math.PI),
      Math.min(...NS.PUZ.map(q => to(q).angleTo(NS.SUN.dir))),
      NS.shaded(13, NS.H(13, -54) + 1.2, -54)
    ];
  });
  ok('the day starts late, near 28 degrees', Math.abs(sun[0] - 28) < 2, sun[0]);
  ok('no shadow puzzle gives itself away at the start', sun[1] > 0.16, sun[1]);
  ok('the first three cultists start in the light', !sun[2]);
  const bad = r.errs.filter(e => !/STEP|dress|ERR_FAILED|deprec|ReadPix/.test(e));
  ok('no errors on the page', !bad.length, bad);
  process.exit(process.exitCode || 0);
})();
