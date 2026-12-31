// The same eight pictures, before and after a change.
// node tests/look/spots.js before        then change something, build, and     node tests/look/spots.js after
// Add names to take only some: street,back,rail,glass,wash,spire,cactus,mine
(async () => {
  const pre = process.argv[2],
    V = {
      street: [0, 34, 0, -0.02, 205, 36],
      back: [0, -34, 3.14, 0.02, 160, 30],
      rail: [-190, 62, 0.55, -0.02, 215, 38],
      glass: [190, -8, -2.3, 0, 215, 38],
      wash: [22, 214, -2.6, 0.05, 205, 34],
      spire: [8, -214, 0.25, 0.12, 205, 40],
      cactus: [0, 0, 0, 0, 205, 36],
      mine: 'mine'
    };
  for (const k of (process.argv[3] || Object.keys(V).join()).split(',')) {
    const { b, p, s, bad } = await require('../lib/kit').kit({ vp: { width: 640, height: 360 } });
    await p.addStyleTag({ content: '#hud{opacity:0}' });
    await s(
      pre + '_' + k,
      `(()=>{const N=NS,P=N.P,v=${JSON.stringify(V[k])};N.evq(1e9);P.guns=[];N.setGun();P.q.free=1;P.q.brief=1;P.stage=5;P.nails=1;if('${k}'==='mine')N.goUG('mine');else if('${k}'==='cactus'){const q=N.NODES.find(q=>q.k==='cactus');N.go(q.x+2.2,null,q.z+2.2,Math.PI/4,-.2,205,36)}else N.go(...[v[0],null,...v.slice(1)]);N.step(30,.03,()=>{P.shieldT=9;while(N.ov)N.closeOv()},4)})()`
    );
    const x = bad();
    if (x.length) console.log(k, x);
    await b.close();
  }
  process.exit();
})();
