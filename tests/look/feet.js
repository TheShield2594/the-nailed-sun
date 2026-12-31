// Feet on a slope (s) and on a step (t), without (0) and with (1) the foot code.
// node tests/look/feet.js s1
(async () => {
  const w = process.argv[2];
  const { p, s, bad } = await require('../lib/kit').kit({ vp: { width: 900, height: 520 } });
  await p.addStyleTag({ content: '#hud{opacity:0}' });
  await s(
    'leg_' + w,
    `(()=>{const N=NS,P=N.P,T=N.T;P.guns=[];N.setGun();const add=(k,x,z,yaw,c,sp,b)=>{const n=new N.Person(k),g=new T.Group();g.add(n.root);N.scene.add(g);g.rotation.y=yaw;let X=x,Z=z;for(let i=0;i<70;i++){if(sp){X-=Math.sin(yaw)*sp*.02;Z-=Math.cos(yaw)*sp*.02}g.position.set(X,b??N.H(X,Z),Z);n.loco(sp||0,.02,c,0,{});g.updateMatrixWorld(true);if(${w[1] === '1'})n.feet(g.position.y,.02)}g.updateMatrixWorld(true);return n};
if('${w[0]}'==='s'){const x=-160,z=144;N.go(x+3.2,null,z-1.6,Math.atan2(3.2,-1.6)*1,-.25,150,50);const d=[-.39,-.135];N.go(x,null,z+1.9,0,-.62,150,50);N.scene.traverse(m=>{if(m.isMesh&&(m.isInstancedMesh&&m.count>400||m.geometry.isInstancedBufferGeometry))m.visible=false});for(let i=0;i<3;i++)add(['gus','abel','cobb'][i],x-.95+i*.95,z,PI_+[.0,1.2,-.6][i],'idle',0)}
else{let c=N.COL.find(c=>{const ok=!c.off&&c.so&&c.y+c.hy-N.H(c.x,c.z)>.16&&c.y+c.hy-N.H(c.x,c.z)<.36&&c.hx>.8&&c.hz>.6&&Math.abs(c.x)<60;if(!ok)return false;const t=c.y+c.hy,ex=c.x+c.c*(c.hx+.0),ez=c.z-c.s*(c.hx+.0);return N.rayCol(ex+c.c*2.5,t+.6,ez-c.s*2.5,-c.c,0,c.s,3.4,'so')<0&&N.H(ex+c.c*2,ez-c.s*2)<t-.15});const t=c.y+c.hy,nx=c.c,nz=-c.s;console.log(1);const ex=c.x+nx*c.hx,ez=c.z+nz*c.hx;window.INF=[c.x,c.z,c.hx,c.hz,t-N.H(ex+nx,ez+nz)];const yaw=Math.atan2(nx,nz);N.go(ex+nx*1.2-nz*1.5,null,ez+nz*1.2+nx*1.5,Math.atan2(nx*1.2-nz*1.5,nz*1.2+nx*1.5),-.62,150,50);add('gus',ex,ez,yaw+1.57,'idle',0,t);add('abel',ex+nz*1,ez-nx*1,yaw+PI_/2+.3,'idle',0,t)}
N.step(3,.01,()=>{while(N.ov)N.closeOv()},3)})()`.replace(/PI_/g, 'Math.PI')
  );
  console.log(w, JSON.stringify(await p.evaluate(() => window.INF || 0)), bad());
  process.exit();
})();
