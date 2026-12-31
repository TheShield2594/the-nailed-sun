// Loot beams, gun card, death screen, map, Finds and omen cards.
// node tests/look/rewards.js beams        far, card, die, map, finds, omen. Add m for a phone
(async () => {
  const w = process.argv[2],
    m = process.argv[3] === 'm';
  const { p, s, bad } = await require('../lib/kit').kit({
    t: 1,
    vp: m ? { width: 390, height: 780 } : { width: 900, height: 520 }
  });
  await p.evaluate(() => {
    const N = NS,
      P = N.P;
    P.q.free = 1;
    P.q.brief = 1;
    P.nails = 1;
    P.stage = 5;
    N.evq(1e9);
    P.guns = [N.mkGun('repeater', 4, 2)];
    P.cur = 0;
    N.setGun();
    P.pages = [
      'grave',
      'smith1',
      'ruth1',
      'cobb',
      'barkeep',
      'ledger',
      'anselm',
      'child',
      'falk',
      'doctor',
      'glazier',
      'heretic',
      'hymn',
      'ship1',
      'oasis1',
      'guest',
      'digger',
      'neighbor'
    ];
    P.q.fs_pg = 1;
    P.q.fs_pl = 2;
    P.q.fs_gn = 0;
    P.rel = { lastlight: 1, queen: 1, sisters: 1, rattler: 1 };
    P.found = {};
    for (const k of ['town', 'rail', 'farm', 'well', 'oasis', 'glass'])
      P.found[k] = [N.SITES[k].x, N.SITES[k].z];
    P.hint_ = { bone: 1, mine: 1 };
    P.q.kd_gus = 1;
    P.q.ka_mae = 1;
    P.q.lg_stag = 1;
    N.go(-30, null, 60, 2.2, 0, 205, 34);
    N.step(
      20,
      0.03,
      () => {
        N.omens = 0;
        while (N.ov) N.closeOv();
      },
      0
    );
    N.fogSee(0, 0, 190);
    N.fogSee(-120, 40, 110);
  });
  if (w === 'beams')
    await s(
      'f_beams' + (m ? 'm' : ''),
      `(()=>{const N=NS,P=N.P;N.clr();P.guns=[N.mkGun('revolver',2,0)];N.setGun();N.go(0,null,52,0,0.05,205,30);for(let i=0;i<5;i++){const x=-4.4+i*2.2,z=43;const d=N.dropItem('gun',new N.T.Vector3(x,N.H(x,z)+.1,z),{gun:N.mkGun(['flintlock','revolver','repeater','shotgun','longrifle'][i],4,i),still:1});d.rest=1}N.step(12,.03,()=>{N.omens=0;while(N.ov)N.closeOv()},3)})()`
    );
  if (w === 'far')
    await s(
      'f_far',
      `(()=>{const N=NS,P=N.P;N.clr();N.go(0,null,80,0,0.05,205,30);for(let i=0;i<5;i++){const x=-9+i*4.5,z=38;const d=N.dropItem('gun',new N.T.Vector3(x,N.H(x,z)+.1,z),{gun:N.mkGun(['flintlock','revolver','repeater','shotgun','longrifle'][i],4,i),still:1});d.rest=1}N.step(12,.03,()=>{N.omens=0;while(N.ov)N.closeOv()},3)})()`
    );
  if (w === 'card')
    await s(
      'f_card',
      `(()=>{const N=NS,P=N.P;N.clr();N.go(0,null,52,0,-.3,205,30);const d=N.dropItem('gun',new N.T.Vector3(0,N.H(0,50.4)+.1,50.4),{gun:N.mkGun('repeater',4,3),still:1});d.rest=1;N.step(12,.03,()=>{N.omens=0;while(N.ov)N.closeOv()},3)})()`
    );
  if (w === 'die')
    await s(
      'f_die',
      `(()=>{const N=NS,P=N.P;N.clr();N.go(-70,null,40,0,0,205,30);P.q.nb_tallow=.4;const e=N.spawn('tallow',-70,30,{lv:3});e.st='fight';e.hp=e.max*.12;N.BOSS_(e);P.dead=0;N.die();N.step(14,.03,()=>{},2)})()`
    );
  if (w === 'map') {
    await p.evaluate(() => {
      const N = NS,
        P = N.P;
      N.clr();
      P.coin = 300;
      const e = N.spawn('vigil', -60, 30, { lv: 2 });
      e.st = 'fight';
      P.killer = e;
      P.dead = 0;
      N.respawn();
      N.go(-30, null, 60, 2.2, 0, 205, 34);
      N.R.render = () => {};
      N.book('map');
    });
  }
  if (w === 'finds')
    await p.evaluate(() => {
      NS.book('finds');
      NS.R.render = () => {};
    });
  if (w === 'omen')
    await p.evaluate(() => {
      const N = NS,
        P = N.P;
      P.sty = { head: 14, kill: 22, hurt: 6 };
      N.omens = 1;
      N.omenPick();
      N.R.render = () => {};
    });
  if (/map|finds|omen/.test(w)) {
    await p.waitForTimeout(500);
    if (process.argv[4])
      await p.evaluate(y => (document.querySelector('.bb').scrollTop = y), +process.argv[4]);
    await p.screenshot({
      path: require('../lib/kit').S + 'f_' + w + (m ? 'm' : '') + (process.argv[4] || '') + '.png',
      timeout: 120000
    });
  }
  if (w === 'finds')
    console.log(
      await p.evaluate(() => {
        const n = document.querySelector('.bh nav'),
          b = document.querySelector('.bb');
        return [n.scrollWidth, n.clientWidth, b.scrollWidth, b.clientWidth, b.scrollHeight, innerWidth];
      })
    );
  console.log(w, bad());
  process.exit();
})();
