// Things on show in Vesper that cannot be had yet, and what they do once they can
(async () => {
  const { p, ok, end } = await require('./lib/kit').kit({ t: 1, vp: { width: 320, height: 180 }, n: 10 });
  const o = await p.evaluate(() => {
    const N = NS,
      P = N.P,
      Z = N.PRZ,
      r = {},
      at = re => N.USE.find(u => re.test((typeof u.label === 'function' ? u.label() : u.label) || '')),
      hits = f => {
        N.pause(false);
        P.hp = P.max = 1000;
        P.lastHit = -9;
        P.shieldT = 0;
        N.hurtP(100, null, f);
        const d = 1000 - P.hp;
        P.hp = P.max;
        N.pause(true);
        return d;
      };
    while (N.ov) N.closeOv();
    N.go(0, null, 34, 0, 0, 205, 36);
    P.nails = 0;
    N.updPrizes(1);
    r.shown = [Z.gm.visible, Z.hm.visible, Z.apron.visible];
    // none of them can be taken at the start
    const hat = at(/good hat/),
      cup = at(/Look at the iron/),
      card = at(/card on the glass/);
    r.all = !!(hat && cup && card);
    hat.use();
    cup.use();
    card.use();
    r.early = !P.q.lhat && !P.q.cupb && !P.eq.hat && !P.eq.coat;
    // the glass empties when the sheriff pays up
    P.q.cobb = 2;
    N.updPrizes(1);
    r.gun = !Z.gm.visible && !card.label();
    // Tallow is dead: his hat is yours, and fire hurts half
    P.eq = {};
    const plain = hits(0),
      fire = hits(1);
    P.k_tallow = 1;
    hat.use();
    r.hat = P.eq.hat === 'lhat' && !hat.label();
    r.fire = hits(1) / fire;
    r.notFire = hits(0) / plain;
    // the coat you could always make really does what it says
    P.eq.coat = 'coat';
    r.duster = hits(0) / plain;
    delete P.eq.coat;
    // three nails open the cupboard, and the apron works in the sun only
    P.nails = 2;
    cup.use();
    r.two = !P.q.cupb;
    P.nails = 3;
    cup.use();
    r.open = !!P.q.cupb && !P.q.apron;
    for (let i = 0; i < 60; i++) N.updPrizes(0.1);
    r.swing = Z.door.rotation.y < -1.7 && Z.nail.every(n => n.visible);
    cup.use();
    r.apron = P.eq.coat === 'apron' && !cup.label();
    P.shade = false;
    r.sun = hits(0) / plain;
    P.shade = true;
    r.shade = hits(0) / plain;
    return r;
  });
  console.log(JSON.stringify(o));
  const like = (a, b) => Math.abs(a - b) < 0.01;
  ok('all three are on show from the start', o.shown.every(Boolean) && o.all);
  ok('and none can be taken yet', o.early);
  ok('the glass empties when the sheriff pays up', o.gun);
  ok("Tallow's hat can be taken once he is dead", o.hat);
  ok('it halves fire, and only fire', like(o.fire, 0.5) && like(o.notFire, 1), [o.fire, o.notFire]);
  ok('the hide duster takes off its 15%', like(o.duster, 0.85), o.duster);
  ok('two nails do not open the cupboard, three do', o.two && o.open && o.swing);
  ok('the apron goes on', o.apron);
  ok('it works in the sun and not in the shade', like(o.sun, 0.7) && like(o.shade, 1), [o.sun, o.shade]);
  await end();
})();
