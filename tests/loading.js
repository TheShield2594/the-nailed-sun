// The second load: what happens when bosses and far places have not arrived yet, or arrive late.
const fs = require('fs'),
  path = require('path');
(async () => {
  const { open, DIST } = require('./lib/browser'),
    { ends } = require('./lib/kit');
  const late = JSON.parse(fs.readFileSync(path.join(__dirname, '../scripts/late.json'), 'utf8')),
    html = fs.readFileSync(DIST + 'index.html', 'utf8'),
    packs = [...new Set(late.map(n => +new RegExp(`"${n}\\.glb":\\[(\\d+)`).exec(html)[1]))];
  let gate,
    release,
    tries = 0;
  const shut = () => (gate = new Promise(f => (release = f)));
  shut();
  const r = await open({
    early: 1,
    vp: { width: 320, height: 180 },
    before: p =>
      p.route(new RegExp(`_(${packs.join('|')})\\.bin$`), async r => {
        await gate;
        // the line drops once for each
        if (tries++ < packs.length) return r.abort();
        return r.fulfill({ path: path.join(DIST, new URL(r.request().url()).pathname) });
      })
  });
  const { p, ok, end } = ends(r);
  const run = f => p.evaluate(f),
    quiet = () =>
      run(() => {
        // nothing is drawn, except the look from above that finds out what shades the ground
        const draw = NS.R.render.bind(NS.R);
        NS.R.render = (s, c) => c.isOrthographicCamera && s === NS.scene && draw(s, c);
        // drawn for frames nobody sees, the HUD piles up and slows everything after it
        document.getElementById('hud').remove();
        window.S = (n, f) => {
          const t = NS.P.time;
          NS.pause(false);
          for (let i = 0; i < n; i++) {
            f && f();
            NS.frame(0.03);
          }
          NS.pause(true);
          return NS.P.time - t;
        };
        window.at = (x, z) => {
          NS.P.p.set(x, NS.H(x, z) + 0.1, z);
          NS.P.shieldT = 99;
        };
      });
  const st = await run(() => [NS.mode, NS.HAUL.done, !!NS.AS.g.tallow, !!NS.AS.g.cult]);
  ok('the title opens before the bosses arrive', st[0] === 'title' && !st[1] && !st[2] && st[3], st);

  await quiet();
  const grave = await run(() => {
    NS.begin(null);
    if (NS.CUT()) NS.endCut();
    const t = S(20);
    return [t, NS.HAUL.held, NS.E.map(e => e.per.kind)];
  });
  ok(
    'the graveyard plays without them',
    grave[0] > 0.4 && !grave[1] && grave[2].length >= 3 && grave[2].every(k => !late.includes(k)),
    grave
  );
  const odd = await run(() => {
    const o = [];
    for (let i = 0; i < 4; i++)
      for (const q of [{}, { elite: 'Brother Test' }, { nem: 1, elite: 'Brother Nemesis' }])
        for (const t of ['acolyte', 'vigil', 'choir']) {
          const e = NS.spawn(t, 20, -50, q);
          o.push(e.per.kind);
        }
    S(3);
    for (const e of [...NS.E]) NS.removeE(e);
    return [...new Set(o)];
  });
  ok(
    'an enemy whose body is late comes in a plain robe',
    odd.includes('cult') && !odd.includes('knight'),
    odd
  );
  const town = await run(() => {
    at(0, 34);
    return [S(10), NS.HAUL.held];
  });
  ok('Vesper is open', town[0] > 0.2 && !town[1], town);
  const rail = await run(() => {
    // near enough for Tallow, and still inside the ring
    at(-140, 45);
    S(20);
    const near = [NS.HAUL.held, !!NS.boss];
    at(NS.SITES.rail.x + 10, NS.SITES.rail.z + 12);
    S(2);
    return [...near, NS.HAUL.held, S(20), !!NS.boss, document.getElementById('load').hidden];
  });
  ok('no boss before his model', !rail[1] && !rail[4], rail);
  ok('past the edge of town the game waits', !rail[0] && rail[2] && rail[3] === 0 && !rail[5], rail);

  const key = c => {
    dispatchEvent(new KeyboardEvent('keydown', { code: c }));
    dispatchEvent(new KeyboardEvent('keyup', { code: c }));
    return NS.P.tonic;
  };
  const drunk = await p.evaluate(k => {
    window.key = eval(k);
    NS.P.tonic = 2;
    NS.P.hp = 50;
    window.sky0 = NS.SKT.a.slice();
    return [key('KeyH'), NS.P.hp];
  }, key.toString());
  ok('keys do nothing behind the loading screen', drunk[0] === 2 && drunk[1] === 50, drunk);

  release();
  await p.waitForFunction(() => NS.HAUL.bad, null, { timeout: 20000 }).catch(() => {});
  await p.waitForTimeout(200);
  const said = await run(() => document.getElementById('lt').textContent);
  ok('it says so when the connection drops', /connection/.test(said), said);
  await p.waitForFunction(() => NS.HAUL.done && !NS.HAUL.held, null, { timeout: 90000 }).catch(() => {});
  const after = await run(() => [NS.HAUL.done, document.getElementById('load').hidden]);
  const all = await p.evaluate(l => l.filter(n => !NS.AS.g[n]), late);
  ok('it tries again, and everything arrives', after[0] && after[1] && !all.length, [
    after[0],
    after[1],
    all
  ]);
  const sky = await run(() => {
    const a = NS.SKT.a;
    let up = 0,
      down = 0;
    for (let i = 0; i < a.length; i += 4) {
      // an empty picture reads as 0, so only what stands above that counts
      if (a[i] > sky0[i] + 0.05 && a[i] > 0.5) up++;
      if (a[i] < sky0[i] - 0.05) down++;
    }
    return [up, down];
  });
  ok('the new things shade the ground, and nothing old stops doing so', sky[0] > 0 && !sky[1], sky);
  const sip = await run(() => [key('KeyH'), NS.P.hp]);
  ok('and the keys work again', sip[0] === 1, sip);
  ok('the ghosts are in town', (await run(() => NS.GH.length)) >= 4);
  const boss = await run(() => {
    NS.P.hp = NS.P.max = 1e6;
    const t = S(150, () => {
      if (NS.CUT()) NS.endCut();
    });
    return [t, NS.boss && NS.boss.per.kind];
  });
  ok('the game goes on and Tallow is himself', boss[0] > 1 && boss[1] === 'tallow', boss);

  // a saved game can be anywhere, so Continue waits for everything
  const x = await run(() => {
    NS.boss && NS.removeE(NS.boss);
    at(NS.SITES.bone.x, NS.SITES.bone.z);
    NS.save();
    return NS.P.p.x;
  });
  shut();
  await p.reload();
  await p.waitForFunction(() => !document.getElementById('title').hidden, null, { timeout: 90000 });
  await quiet();
  const wait = await run(() => {
    document.getElementById('cont').click();
    return [NS.mode, NS.HAUL.held, document.getElementById('load').hidden];
  });
  ok('Continue waits for the rest', wait[0] === 'title' && wait[1] && !wait[2], wait);
  release();
  await p.waitForFunction(() => NS.mode === 'play', null, { timeout: 90000 }).catch(() => {});
  const back = await run(() => [NS.mode, NS.P.p.x, document.getElementById('load').hidden]);
  ok('and then opens the saved game', back[0] === 'play' && Math.abs(back[1] - x) < 1 && back[2], [back, x]);

  await end();
})();
