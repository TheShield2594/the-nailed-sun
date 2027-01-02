// Rocks up close and far off: node tests/look/rocks.js before      then change something, build, and     ... after
// Finds its own places, so the same rocks are in both sets as long as nothing in the scatter moved.
// Add names to take only some: big,small,face,faceA,arch,hoodoo,stone,mine
(async () => {
  const pre = process.argv[2] || 'rocks',
    want = process.argv[3]?.split(',');
  const { p, s, bad } = await require('../lib/kit').kit({ vp: { width: 960, height: 540 } });
  await p.addStyleTag({ content: '#hud{opacity:0}' });
  const at = await p.evaluate(() => {
    const N = NS,
      P = N.P,
      o = {};
    N.evq(1e9);
    P.guns = [];
    N.setGun();
    P.q.free = P.q.brief = 1;
    P.stage = 5;
    P.nails = 1;
    const all = [];
    N.scene.traverse(m => {
      if (!m.isInstancedMesh || !m.name.startsWith('p:')) return;
      for (let i = 0; i < m.count; i++) {
        const e = m.instanceMatrix.array.subarray(i * 16, i * 16 + 16);
        all.push([m.name.slice(2), e[12], e[13], e[14], Math.hypot(e[4], e[5], e[6])]);
      }
    });
    const flat = (x, z) => N.grad(x, z, 2) < 0.35;
    const pick = (re, lo, hi, n = 0) =>
      all.filter(
        q => re.test(q[0]) && q[4] > lo && q[4] < hi && Math.abs(q[1]) < 300 && Math.abs(q[3]) < 300
      )[n];
    o.big = pick(/boulder_0[34]/, 2, 2.6);
    o.small = pick(/boulder_0[256]/, 1.2, 1.8, 3);
    o.face = pick(/mesa_b/, 1.2, 1.7, 2);
    o.faceA = pick(/mesa_a/, 1, 1.6, 2);
    o.arch = pick(/^arch/, 0, 99);
    o.hoodoo = pick(/^hoodoo/, 0, 99);
    o.stone = N.STN[0] && ['stone', N.STN[0].x, 0, N.STN[0].z, 1];
    o.mine = ['mine', N.SITES.mine.x, 0, N.SITES.mine.z, 1];
    o.n = all.length;
    return o;
  });
  console.log(JSON.stringify(at));
  // stand on the sunny side of it, d metres off, and look at it
  const V = {
    big: [5, 0.02],
    small: [2.2, -0.55],
    face: [13, 0.12],
    faceA: [16, 0.1],
    arch: [20, 0.15],
    hoodoo: [12, 0.2],
    stone: [5, 0.02],
    mine: [26, 0.05]
  };
  for (const k in V)
    if (at[k] && (!want || want.includes(k)))
      await s(
        `${pre}_${k}`,
        k === 'mine'
          ? `(()=>{const N=NS,s=N.SITES.mine;N.go(s.x+4,null,s.z+15,.25,.06,205,36);N.step(30,.03,()=>{N.P.shieldT=9;while(N.ov)N.closeOv()},4)})()`
          : `(()=>{const N=NS,q=${JSON.stringify(at[k])};const a=(205-150)*Math.PI/180;let b=[1e9];for(let i=0;i<16;i++){const t=i/16*6.283,x=q[1]+Math.sin(t)*${V[k][0]},z=q[3]+Math.cos(t)*${V[k][0]},g=Math.abs(N.H(x,z)-N.H(q[1],q[3]))+N.grad(x,z,2)*3+(1-Math.cos(t-a))*1.5;if(g<b[0])b=[g,x,z,t]}
        N.go(b[1],null,b[2],b[3],${V[k][1]},205,36);N.step(30,.03,()=>{N.P.shieldT=9;while(N.ov)N.closeOv()},4)})()`
      );
  console.log(bad());
  process.exit();
})();
