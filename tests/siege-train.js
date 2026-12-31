// The night siege and the 4:10, played by a robot. node tests/siege-train.js s   or   t   for one of them.
(async () => {
  const { b, p, s, bad, ok, end } = await require('./lib/kit').kit({ t: 1, vp: { width: 320, height: 180 } });
  p.on('console', m => {
    const t = m.text();
    if (t.startsWith('@')) console.log(t);
  });
  const r = await p.evaluate(W => {
    const N = NS,
      P = N.P,
      o = [];
    N.evq(1e9);
    P.q.free = 1;
    P.q.brief = 1;
    P.lv = 8;
    P.max = P.hp = 300;
    P.guns = [N.mkGun('repeater', 9, 3)];
    N.setGun();
    const no = () => {
      if (N.ov === 'choose') {
        N.closeOv();
      }
    };
    if (W.includes('s')) {
      P.nails = 2;
      P.q.b_gus = P.q.b_abel = P.q.b_wick = P.q.b_lamps = P.q.b_moss = P.q.b_june = 1;
      N.go(0, null, 30, 0, 0, 215, 36);
      N.step(3, 0.05, 0, 0);
      o.push(JSON.stringify(N.goal().slice(0, 3)));
      N.startSiege();
      for (let i = 0; i < 70 && N.SG(); i++) {
        N.step(
          60,
          0.05,
          () => {
            no();
            P.hp = P.max;
            for (const e of [...N.E]) if (!e.dead && Math.random() < 0.004) N.killE(e, {});
          },
          0
        );
        const S = N.SG();
        if (S && i % 4 === 0)
          o.push(
            i +
              ' w' +
              S.w +
              ' ' +
              S.sub +
              ' W ' +
              S.W.map(w => Math.round(w.hp)).join('/') +
              ' E' +
              N.E.filter(e => !e.dead).length
          );
      }
      o.push('siege ' + P.q.siege + ' ' + JSON.stringify(N.goal().slice(0, 3)));
      console.log('@' + o.join('\n@'));
      o.length = 0;
    }
    if (W.includes('t')) {
      P.nails = 3;
      P.q.siege = 1;
      P.q.trk_ = 1;
      for (const e of [...N.E]) N.removeE(e);
      N.go(-207, null, 13, 0, 0, 215, 36);
      N.step(3, 0.05, 0, 0);
      N.trainGo();
      for (let i = 0; i < 90 && N.TRN(); i++) {
        N.step(
          40,
          0.05,
          () => {
            no();
            P.hp = P.max;
            for (const e of [...N.E]) if (!e.dead && Math.random() < 0.006) N.killE(e, {});
          },
          0
        );
        const D = N.TRN();
        if (D && i % 4 === 0)
          o.push(
            i +
              ' s' +
              Math.round(D.s) +
              '/' +
              Math.round(N.TRKL) +
              ' v' +
              D.v.toFixed(1) +
              ' tr ' +
              (P.tr ? P.tr.j + ':' + P.tr.x.toFixed(1) + ',' + P.tr.z.toFixed(1) : '-') +
              ' y' +
              (P.p.y - D.cars[1].p.y).toFixed(2) +
              ' E' +
              N.E.filter(e => !e.dead).length +
              ' R' +
              D.R.length
          );
      }
      o.push(
        'train ' +
          P.q.train +
          ' ' +
          P.p.toArray().map(Math.round) +
          ' ' +
          JSON.stringify(N.goal().slice(0, 3))
      );
      console.log('@' + o.join('\n@'));
    }
    return [P.q.siege, P.q.train];
  }, process.argv[2] || 'st');
  if (!process.argv[2] || /s/.test(process.argv[2])) ok('the siege can be won', r[0] === 1, r);
  if (!process.argv[2] || /t/.test(process.argv[2])) ok('the train gets to the First Nail', r[1] === 1, r);
  await end();
})();
