// Pages of the book, the weapon wheel, and the screen in play. VW and VH set the size.
// node tests/look/book.js pack,craft,map,jobs,finds,pages,wheel,hud        VW=390 VH=780 for a phone
(async () => {
  const { b, p, s, bad } = await require('../lib/kit').kit({
    t: 1,
    vp: { width: +(process.env.VW || 1100), height: +(process.env.VH || 620) }
  });
  await p.evaluate(() => {
    const N = NS,
      P = N.P;
    P.q.free = 1;
    P.q.brief = 1;
    P.nails = 1;
    P.stage = 5;
    N.evq(1e9);
    P.guns = [N.mkGun('repeater', 4, 2), N.mkGun('shotgun', 4, 3), N.mkGun('chopper', 5, 1)];
    P.cur = 0;
    N.setGun();
    P.ammo = { shell: 20, rifle: 64, belt: 180, long: 9 };
    P.bag = { cloth: 12, scrap: 9, wood: 7, dyn: 3, fruit: 4, bandage: 2, sun: 1, meat: 2, fire: 1 };
    P.pages = ['grave', 'smith1', 'ruth1', 'cobb'];
    for (const k of ['town', 'rail', 'farm', 'well', 'oasis']) P.found[k] = [N.SITES[k].x, N.SITES[k].z];
    P.hint_ = { glass: 1, bone: 1, mine: 1 };
    N.msStart('barrel', { q: 1 });
    N.msStart('faces', { q: 1 });
    P.trk = 'barrel';
    P.wp = [60, -80];
    N.go(-30, null, 60, 2.2, 0, 205, 34);
    N.step(20, 0.03, 0, 2);
    N.fogSee(0, 0, 150);
    N.fogSee(-120, 40, 110);
    N.fogSee(-120, 150, 60);
    N.fogSee(-130, -130, 60);
    N.fogSee(-70, 250, 60);
  });
  for (const k of process.argv[2].split(','))
    if (k === 'wheel')
      await s(
        'b_wheel',
        `(()=>{while(NS.ov)NS.closeOv();NS.pause(false);NS.inp.wh={t:1,tap(){}};const rr=NS.R.render;NS.R.render=()=>{};NS.frame(.03);for(let i=0;i<14;i++){NS.inp.mx=${process.argv[3] || 60};NS.inp.my=${process.argv[4] || -60};NS.frame(.03)}NS.R.render=rr;NS.frame(.004);NS.pause(true)})()`
      );
    else if (k === 'hud') await s('b_hud', `(()=>{while(NS.ov)NS.closeOv();NS.step(6,.03,0,3)})()`);
    else await s('b_' + k, `NS.book('${k}')`);
  console.log(bad());
  process.exit();
})();
