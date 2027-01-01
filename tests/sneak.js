// Coming up from behind, and camps that stay empty until the story moves on.
(async () => {
  const { p, ok, end } = await require('./lib/kit').kit({ vp: { width: 320, height: 180 } });
  const T = f => p.evaluate(f);
  await T(() => {
    window.S = (n, f) =>
      NS.step(
        n,
        0.03,
        i => {
          if (NS.ov) NS.closeOv();
          f && f(i);
        },
        0
      );
    // open desert, the sun in the south, so whoever prays looks that way
    window.lone = (t, z = -100) => {
      NS.clr();
      const e = NS.spawn(t, 20, z, { lv: 1 });
      e.home.copy(e.p);
      return e;
    };
    // stand d metres from somebody: in front of him, or behind his back
    window.stand = (e, d, behind) => {
      const k = behind ? 1 : -1,
        x = e.p.x + Math.sin(e.yaw) * d * k,
        z = e.p.z + Math.cos(e.yaw) * d * k;
      NS.P.p.set(x, NS.H(x, z) + 0.05, z);
      NS.P.v.set(0, 0, 0);
      NS.P.yaw = Math.atan2(x - e.p.x, z - e.p.z);
      NS.P.crouch = true;
    };
    window.wait = ms => new Promise(f => setTimeout(f, ms));
  });
  const sun = await T(() => {
    const o = [];
    for (const az of [188, 90]) {
      NS.go(20, null, -30, 0, 0, az, 28);
      const e = lone('acolyte');
      S(90);
      const d = NS.SUN.dir,
        l = Math.hypot(d.x, d.z);
      o.push(+((-Math.sin(e.yaw) * d.x - Math.cos(e.yaw) * d.z) / l).toFixed(2), e.st);
    }
    return o;
  });
  ok('they turn with the sun', sun[0] > 0.95 && sun[1] === 'idle' && sun[2] > 0.95 && sun[3] === 'idle', sun);

  const gun = await T(() => {
    const o = {};
    for (const [k, behind] of [
      ['front', 0],
      ['back', 1]
    ]) {
      const e = lone('glass');
      e.hp = e.max = 1e5;
      e.halo = 0;
      NS.go(20, null, -30, 0, 0, 188, 28);
      S(60);
      stand(e, 8, behind);
      e.st = 'idle';
      const g = NS.mkGun('repeater', 1, 0),
        hit = () => NS.dmgE(e, 10, { gun: g, true: 1 });
      o[k] = [hit(), hit(), e.st];
      // being hit is not the same as being stuck behind something
      o.stuck = e.bk || 0;
      S(2);
      o[k].push(hit());
    }
    return o;
  });
  const n = (a, b) => Math.abs(a - b) < 0.01;
  ok('from the front a shot does what it says', n(gun.front[0], 10) && gun.front[2] === 'fight', gun.front);
  ok('from behind it does double, for every pellet', n(gun.back[0], 20) && n(gun.back[1], 20), gun.back);
  ok('and it does not send him round a wall that is not there', gun.stuck < 0.3, gun.stuck);
  ok('once he knows, no more', n(gun.back[3], 10), gun.back);

  const dig = await T(async () => {
    const o = {};
    for (const [k, behind] of [
      ['front', 0],
      ['back', 1]
    ]) {
      NS.go(20, null, -30, 0, 0, 188, 28);
      const e = lone('acolyte'),
        f = NS.spawn('acolyte', 26, -100, { lv: 1 });
      f.home.copy(f.p);
      e.grp = f.grp = { left: 2 };
      S(60);
      e.hp = e.max = 100;
      stand(e, 1.9, behind);
      S(2);
      const was = e.st;
      NS.dig();
      await wait(500);
      o[k] = [was, e.hp > 0 ? Math.round(e.hp) : 'dead', f.st, +e.ang.toFixed(1)];
      S(40);
    }
    return o;
  });
  ok('the shovel from the front leaves him standing', dig.front[1] > 40, dig.front);
  ok(
    'from behind it is over, and his friend prays on',
    dig.back[1] === 'dead' && dig.back[2] === 'idle',
    dig.back
  );

  // a camp: come, clear it, wait far longer than it used to take
  const camp = await T(() => {
    NS.clr();
    const g = NS.GR.find(q => q.id === 'w2'),
      o = {},
      far = () => {
        NS.go(g.x > 0 ? g.x - 130 : g.x + 130, null, g.z, 0, 0, 188, 28);
        S(4);
      },
      near = () => {
        NS.go(g.x + 45, null, g.z, 0, 0, 188, 28);
        S(4);
        return g.up;
      },
      clear = () => {
        for (const e of [...NS.E]) if (e.grp === g) NS.killE(e, {});
        S(4);
      };
    g.cd = 0;
    far();
    o.first = near();
    clear();
    o.cleared = !g.up;
    S(260, () => (g.cd -= 5));
    o.stays = !g.up;
    far();
    o.back = !near();
    // gone and come back, and standing in it when the story moves on
    // (pulling a nail would do, but it takes you to town)
    NS.P.stage++;
    S(10, () => (NS.P.hp = NS.P.max));
    o.still = Math.round(Math.hypot(g.x - NS.P.p.x, g.z - NS.P.p.z));
    o.notInFront = !g.up && o.still < g.R;
    far();
    o.returns = near();
    clear();
    o.again = !g.up;
    return o;
  });
  ok('a cleared camp stays empty', camp.first && camp.cleared && camp.stays && camp.back, camp);
  ok(
    'it fills again after a story step, but not around you',
    camp.notInFront && camp.returns && camp.again,
    camp
  );
  const kept = await T(() => {
    NS.save();
    return JSON.parse(localStorage['nailed-sun-1']).q.cg_w2;
  });
  ok('and the save remembers', kept > 0, kept);
  await end();
})();
