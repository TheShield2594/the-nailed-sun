// The town from anywhere.
// node tests/look/town.js name x z yaw pitch night(0/1) [height] [hud|gun]
(async () => {
  const [k, x, z, dy, pi, nt, yy, ex] = process.argv.slice(2);
  const { b, p, s, bad } = await require('../lib/kit').kit({ t: 1, vp: { width: 800, height: 450 } });
  await p.addStyleTag({ content: '#hud{opacity:' + (ex === 'hud' ? 1 : 0) + '}' }).catch(() => {});
  await s(
    't_' + k,
    `(()=>{const P=NS.P;P.q.free=1;for(const k in NS.PRJ){P.q['b_'+k]=1;NS.raise(k)}NS.P.guns.length=${ex === 'gun' || ex === 'hud' ? 1 : 0};
const az=215,el=${+nt}?-12:36;const T=()=>{NS.SUN.az=NS.SUN.taz=az*Math.PI/180;NS.SUN.el=NS.SUN.tel=el*Math.PI/180};T();NS.SUN.night=${+nt};
for(const n of NS.TF){const S=${+nt}?n.night:n.day[0];n.S=S;n.st='at';n.want=${+nt}?'night':'day';n.dl=0;n.p.set(S.x,NS.H(S.x,S.z)+.3,S.z);n.yaw=S.yaw;n.path=[];n.tm=99;n.wv=99}
NS.go(${x},${+yy ? `NS.H(${x},${z})+${yy}` : 'null'},${z},${dy},${pi},az,el);NS.step(${+nt ? 70 : 40},.03,()=>{if(${+nt})T()},4)})()`
  );
  console.log(bad());
  await b.close();
})();
