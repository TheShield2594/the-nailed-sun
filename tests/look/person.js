// People side by side, each in a pose.
// node tests/look/person.js mae,gus,tallow out idle,walk2,run,talk [distance] [turn]
(async () => {
  const { b, p, s, bad } = await require('../lib/kit').kit({ t: 1, vp: { width: 1000, height: 560 } });
  await p.addStyleTag({ content: '#hud{opacity:0}' });
  const k = process.argv[2].split(','),
    o = process.argv[3],
    C = (process.argv[4] || 'idle,walk2,run,talk').split(','),
    D = +(process.argv[5] || 2.7),
    yw = +(process.argv[6] || 0.35);
  await s(
    o,
    `(()=>{const N=NS,P=N.P;P.guns=[];N.setGun();N.go(0,null,40,0,-.22,150,42);const C=${JSON.stringify(C)},K=${JSON.stringify(k)};const L=C.map((c,i)=>{const n=new N.Person(K[i%K.length]);const g=n.root;N.scene.add(g);g.position.set((i-(C.length-1)/2)*1.0,N.H(0,40-${D}),40-${D});g.rotation.y=${yw}+i*${process.argv[7] || 0};for(const a in n.act){n.act[a].setEffectiveWeight(a===c?1:0);n.act[a].time=n.act[a].getClip().duration*.3}return n});if(0)console.log(Object.keys(L[0].act));N.step(8,.03,()=>L.forEach(n=>n.mix.update(.03)),3)})()`
  );
  console.log(await p.evaluate(() => Object.keys(new NS.Person('man').act).join(' ')), bad());
  await b.close();
})();
