// A boss some frames into a fight, or the siege.
// node tests/look/fight.js tallow.200       vitrine, marrow, meridian, siege
(async () => {
  const m = process.argv[2];
  const { b, p, s, bad } = await require('../lib/kit').kit({ t: 1, vp: { width: 640, height: 360 } });
  if (m === 'siege')
    await s(
      'sg_' + m,
      `(()=>{const N=NS,P=N.P;N.evq(1e9);P.q.free=1;P.q.brief=1;P.lv=8;P.max=P.hp=300;P.guns=[N.mkGun('repeater',9,3)];N.setGun();P.nails=2;P.q.b_gus=P.q.b_abel=P.q.b_wick=P.q.b_lamps=P.q.b_moss=P.q.b_june=1;N.go(0,null,30,Math.PI,0,215,36);N.step(3,.05,0,0);N.startSiege();N.step(60,.05,()=>{P.hp=P.max;if(N.ov)N.closeOv()},0);for(let i=0;i<6;i++)N.step(20,.05,()=>{P.hp=P.max;if(N.ov==='choose')N.closeOv()},0);const e=N.E.filter(e=>!e.dead).sort((a,b)=>a.p.distanceTo(P.p)-b.p.distanceTo(P.p))[0];if(e)P.yaw=Math.atan2(P.p.x-e.p.x,P.p.z-e.p.z);NS.updSky(true);N.step(3,.03,0,3)})()`
    );
  else {
    const [t, at] = m.split('.');
    await s(
      'sg_' + m,
      `(()=>{const N=NS,P=N.P,A=N.ARENA['${t}'];N.evq(1e9);P.q.free=1;P.q.brief=1;P.lv=9;P.max=P.hp=9e5;P.guns=[N.mkGun('repeater',9,3)];N.setGun();N.go(A.x+11,null,A.z+5,0,0,215,38);const e=N.spawn('${t}',A.x,A.z,{lv:5});e.st='fight';N.step(${at || 200},.03,()=>{P.hp=P.max;P.p.set(A.x+11,N.groundY(A.x+11,A.z+5),A.z+5);if(N.ov==='choose')N.closeOv()},0);P.yaw=Math.atan2(P.p.x-e.p.x,P.p.z-e.p.z);NS.updSky(true);N.step(2,.03,0,3)})()`
    );
  }
  console.log(bad());
  process.exit();
})();
