/* ---------- materials ---------- */
const MAT = {};
// rock wrapped from three sides, so it stays sharp up close and never stretches
function triRock(sc, ns) {
  const m = new T.MeshStandardMaterial({
    map: AS.t.cliff.map,
    normalMap: AS.t.cliff.nor,
    vertexColors: true,
    roughness: 0.93,
    envMapIntensity: 0.6
  });
  m.onBeforeCompile = q => {
    T.GHOOK.call(m, q);
    q.vertexShader = q.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vW,vWn;')
      .replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nmat4 mI=modelMatrix;\n#ifdef USE_INSTANCING\nmI=modelMatrix*instanceMatrix;\n#endif\nvW=(mI*vec4(position,1.)).xyz;vWn=mat3(mI)*normal;'
      );
    const S = sc.toFixed(3);
    q.fragmentShader = q.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vW,vWn;')
      .replace(
        '#include <map_fragment>',
        'vec3 tw=pow(abs(normalize(vWn)),vec3(5.));tw/=tw.x+tw.y+tw.z;vec3 qq=vW*' +
          S +
          ';vec3 tA=texture2D(map,qq.zy).rgb*tw.x+texture2D(map,qq.xz).rgb*tw.y+texture2D(map,qq.xy).rgb*tw.z;vec3 qb=vW*' +
          S +
          '*.23+.37;vec3 tB=texture2D(map,qb.zy).rgb*tw.x+texture2D(map,qb.xz).rgb*tw.y+texture2D(map,qb.xy).rgb*tw.z;float bd=sin(vW.y*1.1+sin(vW.x*.13)*1.3+sin(vW.z*.11)*1.1);diffuseColor.rgb*=tA*(tB*1.5+.42)*(1.+.13*bd)*1.5;'
      )
      .replace(
        '#include <normal_fragment_maps>',
        '{vec3 Ng=normalize(vWn);vec3 nx=texture2D(normalMap,qq.zy).xyz*2.-1.,ny=texture2D(normalMap,qq.xz).xyz*2.-1.,nz=texture2D(normalMap,qq.xy).xyz*2.-1.;vec3 wn=normalize(Ng+' +
          ns.toFixed(2) +
          '*(vec3(0.,nx.y,nx.x)*tw.x+vec3(ny.x,0.,ny.y)*tw.y+vec3(nz.xy,0.)*tw.z));normal=normalize((viewMatrix*vec4(wn,0.)).xyz);}'
      );
  };
  return m;
}
function buildMats() {
  const m = (k, tx, o = {}, ns = 1) => {
    const t = AS.t[tx];
    MAT[k] = new T.MeshStandardMaterial({
      map: t?.map || null,
      normalMap: t?.nor || null,
      roughnessMap: t?.arm || null,
      vertexColors: true,
      roughness: 1,
      metalness: 0,
      envMapIntensity: 0.7,
      ...o
    });
    if (t) MAT[k].normalScale.set(ns, ns);
    return MAT[k];
  };
  m('wood', 'planks', {}, 1.3);
  m('siding', 'siding', {}, 1.5);
  m('floor', 'floor', {}, 1.2);
  m('rock', 'rock', {}, 1.4);
  m('cliff', 'cliff', {}, 1.6);
  m('iron', 'metal', { metalness: 0.55, roughness: 0.85, envMapIntensity: 1 }, 0.8);
  m('cloth', 'linen', { side: T.DoubleSide }, 1.2);
  m('adobe', 'adobe', {}, 1.3);
  m('leather', 'leather');
  m('tin', 'tin', { metalness: 0.45, side: T.DoubleSide }, 1.3);
  m('shake', 'shake', {}, 1.5);
  m('pane', '', {
    color: 0x8fb0b0,
    roughness: 0.12,
    metalness: 0.3,
    transparent: true,
    opacity: 0.34,
    side: T.DoubleSide,
    envMapIntensity: 1.6,
    depthWrite: false
  });
  m(
    'gold',
    'metal',
    { color: 0xffc060, metalness: 1, roughness: 0.55, envMapIntensity: 1.25, map: null, roughnessMap: null },
    0.45
  );
  m('mirror', '', { metalness: 1, roughness: 0.13, envMapIntensity: 1.5 });
  m('bone', 'adobe', { roughness: 0.85 }, 0.7);
  m('plain', '');
  m('glass', '', { roughness: 0.15, metalness: 0.1 });
  m('leaf', '', { side: T.DoubleSide });
  for (const [k, g, pl] of [
    ['wood', 0.55, 0],
    ['siding', 0.95, 0.9],
    ['floor', 0.9, 0],
    ['adobe', 0.9, 0],
    ['tin', 0.6, 0],
    ['iron', 0.45, 0],
    ['shake', 0.4, 0]
  ]) {
    MAT[k].grime = g;
    MAT[k].peel = pl;
  }
  m('mound', 'dirt', {}, 1.6);
  m('paper', 'paper', {}, 0.8);
  m('stone', 'stone', {}, 1.5);
  m('brick', 'brick', {}, 1.4);
  m('rug', 'rug', {}, 1);
  for (const k of ['paper', 'stone', 'brick']) MAT[k].grime = 0.9;
  MAT.rug.grime = 0.7;
  MAT.mesa = triRock(0.21, 1.55);
  MAT.mesa.dust = 0.5;
  MAT.mound.color.setRGB(0.86, 0.7, 0.53);
  for (const k of ['wood', 'siding', 'rock', 'iron', 'tin', 'shake', 'adobe', 'bone', 'floor'])
    if (MAT[k]) MAT[k].dust = { rock: 0.75, tin: 0.6, shake: 0.55, floor: 0.35 }[k] || 0.5;
  MAT.glow = new T.MeshBasicMaterial({ color: C(0xffc050).multiplyScalar(4) });
  MAT.win = new T.MeshBasicMaterial({
    color: 0x000000,
    transparent: true,
    opacity: 0,
    side: T.DoubleSide,
    depthWrite: false
  });
  // ground: scanned sand, wind ripples, gravel on the roads and cliff rock where it is steep
  const g = (MAT.sand = new T.MeshStandardMaterial({
    map: AS.t.sand.map,
    normalMap: AS.t.sand.nor,
    vertexColors: true,
    roughness: 0.97,
    envMapIntensity: 0.55
  }));
  g.onBeforeCompile = q => {
    T.GHOOK.call(g, q);
    Object.assign(q.uniforms, {
      tG: { value: AS.gnd },
      tGn: { value: AS.gndN },
      tR: { value: AS.t.ripple.nor },
      tD: { value: AS.t.dirt.map },
      tDn: { value: AS.t.dirt.nor },
      tC: { value: AS.t.cliff.map },
      tCn: { value: AS.t.cliff.nor }
    });
    q.vertexShader = q.vertexShader
      .replace(
        '#include <common>',
        '#include <common>\nattribute vec2 spl;attribute vec4 spm;varying vec2 vS;varying vec4 vM;varying vec3 vW,vWn;'
      )
      .replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nvS=spl;vM=spm;vW=(modelMatrix*vec4(position,1.)).xyz;vWn=normal;'
      );
    q.fragmentShader = q.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec2 vS;varying vec4 vM;varying vec3 vW,vWn;uniform highp sampler2DArray tG,tGn;uniform sampler2D tR,tD,tDn,tC,tCn;float hh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float vv(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
vec2 rot(vec2 p){return vec2(p.x*.8-p.y*.6,p.x*.6+p.y*.8);}`
      )
      .replace(
        '#include <map_fragment>',
        `float dst=length(vViewPosition);float far=smoothstep(12.,70.,dst);vec2 uw=vW.xz;float n1=vv(uw*.05),n2=vv(uw*.31+7.);
vec3 sA=texture2D(map,uw*.42).rgb,sB=texture2D(map,rot(uw)*.071).rgb;vec3 sc=mix(sA,sB,.35+.5*far)*(.86+.28*n1);
vec3 dA=texture2D(tD,uw*.36).rgb,dB=texture2D(tD,rot(uw)*.09).rgb;vec3 dc=mix(dA,dB,.3+.4*far)*(.85+.3*n2);
float wd=clamp(vS.x*1.5-.35+(n2-.5)*.7+(dot(dA,vec3(.33))-.4)*.8,0.,1.);
vec3 aw=abs(vWn);float wc=smoothstep(.35,.75,vS.y+(n2-.5)*.35);float wx=pow(aw.x,5.);wx=wx/(wx+pow(aw.z,5.)+1e-4);vec3 cc=vec3(0.);float cdt=1.;if(wc>.004){vec2 o1=vec2((n1-.5)*.5,(n2-.5)*.12);cc=mix(texture2D(tC,vW.xy*vec2(.062,.075)+o1).rgb,texture2D(tC,vW.zy*vec2(.062,.075)+o1.yx).rgb,wx);vec3 c2=mix(texture2D(tC,vW.xy*.29).rgb,texture2D(tC,vW.zy*.29).rgb,wx);cdt=dot(c2,vec3(.4,.4,.2));cc=mix(cc,c2,.20+.55*smoothstep(26.,5.,dst))*(.42+1.55*mix(cdt,.38,far*.8));
 float st=texture2D(gNz,vec2(vW.y*.052+n1*.12,.37)).r;cc*=vec3(1.10,.94,.84)*(.80+.44*st);{float wy=smoothstep(.38,.62,aw.y+(n2-.5)*.26+(cdt-.4)*.35);if(wy>.01){vec3 tg=texture(tG,vec3(uw*.27,0.)).rgb*(.82+.3*n1);tg=mix(tg,texture(tG,vec3(rot(uw)*.06,0.)).rgb,.25+.5*far);cc=mix(cc,tg*vec3(1.16,.90,.70),wy);}}cc=mix(cc,cc*vec3(.62,.56,.56),smoothstep(.62,.80,texture2D(gNz,vec2((vW.x+vW.z)*.021,vW.y*.004)).r)*.55);}
vec4 gA=texture2D(gNz,uw*.0061),gB=texture2D(gNz,uw*.029+.2),gC2=texture2D(gNz,uw*.17);
// dark crust, cracked pans and wheel-packed earth break up the sand
float crust=smoothstep(.50,.78,gA.r*.6+gB.r*.45)*(1.-wc);float pan=smoothstep(.52,.72,gA.g*.55+gB.g*.5)*(1.-wd)*(1.-wc);float crk=(1.-smoothstep(.02,.16,texture2D(gNz,uw*.052).b))*pan*(1.-far);
vec3 base=mix(sc,dc*vec3(.92,.90,.90),wd);base=mix(base,dc*vec3(.80,.74,.70),crust*.62);base=mix(base,sB*vec3(1.10,1.07,1.02),pan*.45)*(1.-crk*.55);
vec4 gw=vec4(0.);vec2 ug[4];ug[0]=uw*.27;ug[1]=rot(uw)*.17;ug[2]=uw*.36;ug[3]=uw*.22;{float nb=(gB.r-.5)*.5+(n2-.5)*.45;for(int i=0;i<4;i++){float w=vM[i];if(w>.02){vec4 q=texture(tG,vec3(ug[i],float(i)));vec3 q2=texture(tG,vec3(rot(ug[i])*.21,float(i))).rgb;float hh_=q.a*2.-1.;float k=clamp((w*1.5+nb+(hh_-.5)*.8*(1.-far)-.55)*2.6+.5,0.,1.);gw[i]=k;base=mix(base,mix(q.rgb,q2,.18+.55*far)*(.92+.22*n1)*1.12,k);}}wd*=1.-max(max(gw.x,gw.y),max(gw.z,gw.w));}
// the wagons kept to the same two lines for forty years, down the street and out along the road
{float cx=uw.x+sin(uw.y*.045)*1.5+(gA.r-.5)*1.2,sm=smoothstep(8.8,6.5,abs(uw.x))*smoothstep(-50.,-44.,uw.y)*smoothstep(76.,60.,uw.y);float a1=abs(abs(cx)-.78),a2=abs(abs(cx-3.1)-.74),a3=abs(abs(cx+2.9)-.80);float rt=max(max(smoothstep(.26,.07,a1),smoothstep(.22,.06,a2)*step(.42,gB.g)),smoothstep(.22,.06,a3)*step(.40,gB.r));float lip=max(smoothstep(.16,.0,abs(a1-.31)),smoothstep(.14,.0,abs(a3-.28))*step(.40,gB.r));rt*=sm*(.45+.55*gB.r)*(1.-far);base*=1.-.42*rt;base+=base*lip*sm*.16*(1.-far);float hoofs=smoothstep(.70,.80,gC2.b)*sm*smoothstep(3.5,1.,abs(cx));base*=1.-.18*hoofs;float edge=sm*0.+smoothstep(6.5,10.5,abs(uw.x))*smoothstep(13.5,11.,abs(uw.x))*smoothstep(-50.,-44.,uw.y)*smoothstep(76.,60.,uw.y);base=mix(base,dc*vec3(.62,.56,.52),edge*.55*smoothstep(.35,.7,gB.g));}
float pack=wd*smoothstep(.35,.75,gB.r*.55+gC2.g*.5);base*=1.-.34*pack;base*=.80+.36*gC2.r;diffuseColor.rgb*=mix(base,cc,wc);`
      )
      .replace(
        '#include <roughnessmap_fragment>',
        '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.42,gw.w*.85);'
      )
      .replace(
        '#include <normal_fragment_maps>',
        `vec3 rp=texture2D(tR,vec2(uw.x*.13+n1*.4,uw.y*.19)).xyz*2.-1.,rp2=texture2D(tR,rot(uw)*.047).xyz*2.-1.,sn=texture2D(normalMap,uw*.42).xyz*2.-1.,dn=texture2D(tDn,uw*.36).xyz*2.-1.;
vec2 mm=rp.xy*.8*(1.-.7*far)*(1.-wd)+rp2.xy*.55*(1.-.5*far)*(1.-wd)+mix(sn.xy*1.0,dn.xy*2.1,max(wd,crust*.8))*(1.-far*.7);for(int i=0;i<4;i++)if(gw[i]>.01){vec2 q=texture(tGn,vec3(ug[i],float(i))).xy*2.-1.;if(i==1)q=vec2(q.x*.8+q.y*.6,-q.x*.6+q.y*.8);mm=mix(mm,q*vec4(1.9,1.8,1.5,1.6)[i]*(1.-far*.65),gw[i]);}vec3 mapN=normalize(vec3(mm,1.));vec3 Ng=normalize(vWn),Tg=normalize(vec3(1.,0.,0.)-Ng*Ng.x),Bg=-cross(Ng,Tg);vec3 wn=normalize(Tg*mapN.x-Bg*-mapN.y+Ng*mapN.z);
if(wc>.01){vec3 c1=texture2D(tCn,vW.xy*vec2(.062,.075)).xyz*2.-1.,c3=texture2D(tCn,vW.xy*.29).xyz*2.-1.,z1=texture2D(tCn,vW.zy*vec2(.062,.075)).xyz*2.-1.,z3=texture2D(tCn,vW.zy*.29).xyz*2.-1.;float nk=1.-far*.6;vec3 cv=mix(vec3(c1.x*1.3+c3.x*nk,c1.y*1.3+c3.y*nk,0.),vec3(0.,z1.y*1.3+z3.y*nk,z1.x*1.3+z3.x*nk),wx);wn=normalize(mix(wn,normalize(Ng+cv),wc));}normal=normalize((viewMatrix*vec4(wn,0.)).xyz);`
      );
  };
}
/* ---------- batcher ---------- */
class Batch {
  constructor() {
    this.b = {};
    this.x = 0;
    this.y = 0;
    this.z = 0;
    this.a = 0;
    this.dim = 1;
  }
  g(m) {
    return this.b[m] || (this.b[m] = { p: [], n: [], u: [], c: [], i: [] });
  }
  at(x, y, z, a, f) {
    const s = [this.x, this.y, this.z, this.a];
    const w = this.w(x, y, z);
    [this.x, this.y, this.z] = w;
    this.a += a;
    f();
    [this.x, this.y, this.z, this.a] = s;
  }
  w(x, y, z) {
    const c = Math.cos(this.a),
      s = Math.sin(this.a);
    return [this.x + x * c + z * s, this.y + y, this.z - x * s + z * c];
  }
  // solid box; o: ry local yaw, inn:[x,z] darkens faces that look at that point, rot swaps the grain
  box(m, w, h, d, x, y, z, col = 0xffffff, o = {}) {
    const g = this.g(m),
      k = C(col),
      hx = w / 2,
      hy = h / 2,
      hz = d / 2,
      ry = o.ry || 0,
      cr = Math.cos(ry),
      sr = Math.sin(ry),
      rz = o.rz || 0,
      cz = Math.cos(rz),
      sz = Math.sin(rz),
      rx = o.rx || 0,
      cx = Math.cos(rx),
      sx = Math.sin(rx),
      sc = o.uv || 0.5,
      ou = hsh((x * 7) | 0, (z * 9) | 0),
      ov = hsh((z * 5) | 0, (y * 11) | 0);
    const F = [
      [1, 0, 0, d, h],
      [-1, 0, 0, d, h],
      [0, 1, 0, w, d],
      [0, -1, 0, w, d],
      [0, 0, 1, w, h],
      [0, 0, -1, w, h]
    ];
    const rot = (a, b, c) => {
      let y1 = b * cx - c * sx,
        z1 = b * sx + c * cx,
        x2 = a * cz - y1 * sz,
        y2 = a * sz + y1 * cz;
      return [x2 * cr + z1 * sr, y2, -x2 * sr + z1 * cr];
    };
    const CA = Math.cos(this.a),
      SA = Math.sin(this.a);
    for (const [nx, ny, nz, fu, fv] of F) {
      const b = g.p.length / 3;
      let sh = this.dim;
      const n = rot(nx, ny, nz);
      if (o.inn) {
        const fx = x + nx * hx,
          fz = z + nz * hz;
        if (n[0] * (o.inn[0] - fx) + n[2] * (o.inn[1] - fz) > 0.2) sh *= 0.74;
      }
      if (ny < 0) sh *= 0.6;
      for (let q = 0; q < 4; q++) {
        const a = q === 1 || q === 2 ? 1 : -1,
          e = q > 1 ? 1 : -1;
        let P;
        if (nx) P = [nx * hx, e * hy, -nx * a * hz];
        else if (ny) P = [a * hx, ny * hy, -ny * e * hz];
        else P = [nz * a * hx, e * hy, nz * hz];
        const r = rot(...P),
          wp = this.w(x + r[0], y + r[1], z + r[2]);
        g.p.push(...wp);
        g.n.push(n[0] * CA + n[2] * SA, n[1], -n[0] * SA + n[2] * CA);
        let U = ((a + 1) / 2) * fu * sc + ou,
          V = ((e + 1) / 2) * fv * sc + ov;
        if (o.rot) [U, V] = [V, U];
        if (m === 'siding') {
          U = U * 0.3 + ov * 0.4;
          V *= 0.8;
        }
        g.u.push(U, V);
        const ao = !ny && e < 0 && o.ao ? 0.62 : 1;
        g.c.push(k.r * sh * ao, k.g * sh * ao, k.b * sh * ao);
      }
      g.i.push(b, b + 1, b + 2, b, b + 2, b + 3);
    }
    if (o.col !== false && !rx && !rz) {
      const p = this.w(x, y, z);
      return addCol(p[0], p[1], p[2], hx, hy, hz, this.a + ry, { so: o.so, sh: o.sh, wood: m === 'wood', m });
    }
  }
  geo(m, geo, x, y, z, col = 0xffffff, o = {}) {
    const g = this.g(m),
      k = C(col),
      P = geo.attributes.position,
      N = geo.attributes.normal,
      U = geo.attributes.uv,
      b = g.p.length / 3,
      M = new T.Matrix4().compose(
        new V3(),
        new T.Quaternion().setFromEuler(new T.Euler(o.rx || 0, o.ry || 0, o.rz || 0, 'YXZ')),
        new V3(o.sx || o.s || 1, o.sy || o.s || 1, o.sz || o.s || 1)
      ),
      nm = new T.Matrix3().getNormalMatrix(M),
      v = new V3(),
      CA = Math.cos(this.a),
      SA = Math.sin(this.a),
      ud = o.uv || [1, 1];
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i).applyMatrix4(M);
      g.p.push(...this.w(x + v.x, y + v.y, z + v.z));
      v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize();
      g.n.push(v.x * CA + v.z * SA, v.y, -v.x * SA + v.z * CA);
      g.u.push(U ? U.getX(i) * ud[0] : 0, U ? U.getY(i) * ud[1] : 0);
      g.c.push(k.r * this.dim, k.g * this.dim, k.b * this.dim);
    }
    if (geo.index) for (let i = 0; i < geo.index.count; i++) g.i.push(b + geo.index.getX(i));
    else for (let i = 0; i < P.count; i++) g.i.push(b + i);
  }
  cyl(m, r0, r1, h, x, y, z, col, o = {}) {
    this.geo(m, cylG(r0, r1, h, o.seg || 12, o.open), x, y, z, col, {
      ...o,
      uv: [Math.max(1, Math.round(r1 * 4)), h * 0.5]
    });
    if (o.col) {
      const p = this.w(x, y, z),
        r = Math.max(r0, r1) * 0.85;
      addCol(p[0], p[1], p[2], r, h / 2, r, this.a, { so: o.so });
    }
  }
  col(x, y, z, hx, hy, hz, o = {}) {
    const p = this.w(x, y, z);
    return addCol(p[0], p[1], p[2], hx, hy, hz, this.a + (o.ry || 0), o);
  }
  done() {
    for (const m in this.b) {
      const g = this.b[m],
        G = new T.BufferGeometry();
      G.setAttribute('position', new T.Float32BufferAttribute(g.p, 3));
      G.setAttribute('normal', new T.Float32BufferAttribute(g.n, 3));
      G.setAttribute('uv', new T.Float32BufferAttribute(g.u, 2));
      G.setAttribute('color', new T.Float32BufferAttribute(g.c, 3));
      G.setIndex(g.i);
      const M = new T.Mesh(G, MAT[m]);
      M.castShadow = m !== 'win' && m !== 'glow' && m !== 'pane';
      M.receiveShadow = true;
      M.matrixAutoUpdate = false;
      scene.add(M);
    }
    this.b = {};
  }
}
const _cy = {};
// the railway water tower, see 9tower
const TWR = { col: [] };
function cylG(a, b, h, s = 12, open = false) {
  const k = [a, b, h, s, open].join();
  return _cy[k] || (_cy[k] = new T.CylinderGeometry(a, b, h, s, 1, open));
}
const SPH = new T.SphereGeometry(1, 20, 14);
/* ---------- interactables ---------- */
const USE = []; // {x,y,z,r,label:()=>str|null,use()}
const DOORS = [],
  BOXES = [],
  MOUNDS = [],
  PAGES = [],
  LAMPS = [],
  SPIN = [],
  SHADOWP = [];
let boxId = 0;
const BR = rng(4242);
function mkDoor(B, x, y, z, w, h, a, col, o = {}) {
  const p = B.w(x - (w / 2) * Math.cos(a), y, z + (w / 2) * Math.sin(a)),
    g = new T.Group();
  g.position.set(...p);
  g.rotation.y = B.a + a;
  const b = new Batch();
  b.box('wood', w, h, 0.07, w / 2, h / 2, 0, col, { col: false });
  b.box('wood', w * 0.94, 0.14, 0.1, w / 2, h * 0.2, 0, col, { col: false, rot: 1 });
  b.box('wood', w * 0.94, 0.14, 0.1, w / 2, h * 0.78, 0, col, { col: false, rot: 1 });
  b.geo('iron', SPH, w * 0.88, h * 0.48, 0.07, 0x8a7a60, { s: 0.045 });
  b.geo('iron', SPH, w * 0.88, h * 0.48, -0.07, 0x8a7a60, { s: 0.045 });
  const s0 = scene.add;
  const tmp = [];
  scene.add = m => tmp.push(m);
  b.done();
  scene.add = s0;
  tmp.forEach(m => {
    m.matrixAutoUpdate = true;
    g.add(m);
  });
  scene.add(g);
  const cp = B.w(x, y + h / 2, z),
    c = addCol(cp[0], cp[1], cp[2], w / 2, h / 2, 0.06, B.a + a, { wood: true });
  const d = { g, base: B.a + a, open: 0, t: 0, c, x: cp[0], y: cp[1], z: cp[2] };
  DOORS.push(d);
  USE.push({
    x: cp[0],
    y: cp[1] - 0.1,
    z: cp[2],
    r: 2.5,
    pr: -1,
    label: () => (d.t ? 'Close door' : 'Open door'),
    use() {
      const lx = (P.p.x - d.x) * Math.sin(d.base) + (P.p.z - d.z) * Math.cos(d.base);
      if (d.t) d.t = 0;
      else d.t = lx > 0 ? 1 : -1;
      SFX.creak(d);
      d.c.off = !!d.t;
    }
  });
  return d;
}
const BOXN = { chest: 'Strongbox', crate: 'Crate', drawer: 'Dresser', safe: 'Bank safe', coffin: 'Coffin' };
function mkBox(B, kind, x, y, z, a = 0, o = {}) {
  const p = B ? B.w(x, y, z) : [x, y, z],
    g = new T.Group();
  g.position.set(...p);
  g.rotation.y = (B ? B.a : 0) + a;
  const D = o.dim || 1,
    mk = f => {
      const b = new Batch();
      b.dim = D;
      const tmp = [],
        s0 = scene.add;
      scene.add = m => tmp.push(m);
      f(b);
      b.done();
      scene.add = s0;
      const q = new T.Group();
      tmp.forEach(m => {
        m.matrixAutoUpdate = true;
        q.add(m);
      });
      g.add(q);
      return q;
    };
  let lid,
    hx = 0.5,
    hy = 0.35,
    hz = 0.32;
  const N = { col: false };
  const M3 = (n, sc) => {
    const q = T.skClone(AS.g[n].scene);
    q.scale.setScalar(sc);
    q.traverse(m => {
      if (m.isMesh) m.castShadow = m.receiveShadow = true;
    });
    g.add(q);
    let L = null;
    q.traverse(m => {
      if (/__lid$/.test(m.name)) L = m;
    });
    return L || new T.Object3D();
  };
  if (kind === 'chest') lid = M3('treasure_chest', 1.08);
  else if (kind === 'crate') {
    hx = 0.47;
    hz = 0.26;
    hy = 0.24;
    lid = M3('wooden_crate_01', 1.2);
  } else if (kind === 'drawer') {
    hx = 0.56;
    hz = 0.28;
    hy = 0.55;
    lid = M3('GothicCommode_01', 0.92);
    lid.userData.sl = 1;
  } else if (kind === 'safe') {
    hy = 0.7;
    hx = 0.46;
    hz = 0.4;
    lid = M3('safe', 1);
    lid.userData.sw = -1;
  } else if (kind === 'oldsafe') {
    hy = 0.7;
    hx = 0.55;
    hz = 0.45;
    mk(b => b.box('iron', 1.1, 1.4, 0.9, 0, 0.7, 0, 0x55606a, N));
    lid = mk(b => {
      b.box('iron', 0.96, 1.24, 0.1, 0.48, 0, 0, 0x6b7780, N);
      b.cyl('gold', 0.13, 0.13, 0.06, 0.7, 0, 0.08, 0xffffff, { rx: PI / 2 });
    });
    lid.position.set(-0.48, 0.7, 0.48);
    lid.userData.sw = 1;
  } else {
    hx = 0.45;
    hz = 1;
    hy = 0.25;
    mk(b => b.box('wood', 0.8, 0.45, 2, 0, 0.2, 0, 0x5d4634, N));
    lid = mk(b => {
      b.box('wood', 0.86, 0.08, 2.06, 0.43, 0, 0, 0x6d5440, N);
      b.box('gold', 0.08, 0.02, 0.9, 0.43, 0.05, 0, 0xffffff, N);
      b.box('gold', 0.4, 0.02, 0.08, 0.43, 0.05, -0.2, 0xffffff, N);
    });
    lid.position.set(-0.43, 0.46, 0);
    lid.userData.cf = 1;
  }
  scene.add(g);
  const c = addCol(p[0], p[1] + hy, p[2], hx, hy, hz, g.rotation.y, { wood: true, sh: false });
  const bx = {
    id: o.id || 'b' + boxId++,
    g,
    lid,
    kind,
    open: false,
    t: 0,
    tier: o.tier || 0,
    x: p[0],
    y: p[1],
    z: p[2],
    c,
    yaw: g.rotation.y,
    item: o.item
  };
  BOXES.push(bx);
  USE.push({
    x: p[0],
    y: p[1] + 0.6,
    z: p[2],
    r: 2.4,
    label: () => (bx.open || bx.hid ? null : 'Loot ' + BOXN[kind].toLowerCase()),
    use() {
      if (bx.lk && bx.lk()) return;
      openBox(bx);
    }
  });
  if (o.hid) {
    bx.hid = true;
    g.visible = false;
    c.off = true;
  }
  return bx;
}
const pageG = new T.PlaneGeometry(0.34, 0.44, 6, 6);
{
  const p = pageG.attributes.position;
  for (let i = 0; i < p.count; i++)
    p.setZ(i, 0.03 * Math.sin(p.getX(i) * 9) + 0.05 * p.getY(i) * p.getY(i) * 4);
  pageG.computeVertexNormals();
}
let pageMat;
function mkPage(id, x, y, z, flat = true) {
  if (!pageMat) {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#efe0b8';
    g.fillRect(0, 0, 256, 256);
    g.strokeStyle = '#5a4028';
    g.lineWidth = 3;
    for (let i = 0; i < 11; i++) {
      g.beginPath();
      g.moveTo(24, 34 + i * 19);
      let X = 24;
      while (X < 220 - (i % 4) * 22) {
        X += 7;
        g.lineTo(X, 34 + i * 19 + Math.sin(X * 1.7 + i * 3) * 4);
      }
      g.stroke();
    }
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    pageMat = new T.MeshStandardMaterial({
      map: t,
      side: T.DoubleSide,
      roughness: 0.9,
      emissive: 0xffd98a,
      emissiveIntensity: 0.25,
      emissiveMap: t
    });
  }
  const m = new T.Mesh(pageG, pageMat);
  m.position.set(x, y + 0.04, z);
  if (flat) m.rotation.set(-PI / 2, 0, rand(-0.5, 0.5));
  m.castShadow = true;
  scene.add(m);
  const pg = { id, m, x, y, z, got: false };
  PAGES.push(pg);
  USE.push({
    x,
    y: y + 0.1,
    z,
    r: 2.6,
    pr: 2,
    label: () => (pg.got ? null : 'Read torn page'),
    use() {
      takePage(pg);
    }
  });
  return pg;
}
function mkMound(x, z, o = {}) {
  const y = H(x, z),
    g = new T.Group();
  g.position.set(x, y, z);
  const m = new T.Mesh(moundG, MAT.mound);
  m.scale.set(1.15, 0.34, 1.5);
  m.receiveShadow = m.castShadow = true;
  g.add(m);
  const b = new Batch(),
    tmp = [],
    s0 = scene.add;
  scene.add = q => tmp.push(q);
  b.box('wood', 0.12, 1, 0.07, 0, 0.55, -1.5, 0xa08a70, { col: false, rz: 0.1 });
  b.box('wood', 0.6, 0.12, 0.07, 0.03, 0.75, -1.5, 0xa08a70, { col: false, rot: 1, rz: 0.16 });
  b.done();
  scene.add = s0;
  const cr = new T.Group();
  tmp.forEach(q => {
    q.matrixAutoUpdate = true;
    cr.add(q);
  });
  g.add(cr);
  cr.visible = o.cross !== false;
  g.rotation.y = o.a ?? rand(TAU);
  scene.add(g);
  const id = o.id || 'm' + MOUNDS.length,
    bx = mkBox(null, o.kind || 'chest', x, y - 0.75, z, g.rotation.y, {
      id: 'mb' + id,
      tier: o.tier ?? 1,
      hid: true,
      item: o.item
    });
  const M = { id, g, m, x, y, z, n: 0, done: false, bx, hid: !!o.hid, sp: o.sp };
  if (o.hid) g.visible = false;
  MOUNDS.push(M);
  return M;
}
let moundG;
/* ---------- signs ---------- */
function sign(B, txt, w, h, x, y, z, o = {}) {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = Math.round((1024 * h) / w);
  const g = c.getContext('2d');
  g.fillStyle = o.bg || '#3b2a1e';
  g.fillRect(0, 0, c.width, c.height);
  for (let i = 0; i < 260; i++) {
    g.fillStyle = `rgba(${i % 2 ? '255,230,190' : '0,0,0'},${Math.random() * 0.07})`;
    g.fillRect(Math.random() * 1024, Math.random() * c.height, Math.random() * 300, 1 + Math.random() * 3);
  }
  g.fillStyle = o.fg || '#e9d3a0';
  let s = c.height * 0.66;
  g.font = `${s}px "Grenze Gotisch",Georgia,serif`;
  const tw = g.measureText(txt).width;
  if (tw > 940) {
    s *= 940 / tw;
    g.font = `${s}px "Grenze Gotisch",Georgia,serif`;
  }
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(txt, 512, c.height * 0.53);
  g.strokeStyle = g.fillStyle;
  g.lineWidth = 5;
  g.strokeRect(16, 16, 992, c.height - 32);
  g.globalCompositeOperation = 'destination-out';
  g.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 90; i++) {
    g.fillStyle = 'rgba(60,42,30,.5)';
    g.beginPath();
    g.arc(Math.random() * 1024, Math.random() * c.height, Math.random() * 7, 0, 7);
    g.fill();
  }
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: t, roughness: 0.9 }));
  const p = B.w(x, y, z);
  m.position.set(...p);
  m.rotation.y = B.a + (o.ry || 0);
  m.receiveShadow = true;
  scene.add(m);
  return m;
}
/* ---------- buildings ---------- */
function wall(B, ax, f, a, b, y0, h, ops, col, inn, o = {}) {
  o = { m: 'siding', ...o };
  const th = 0.16,
    put = (p, q, y1, y2) => {
      if (q - p < 0.02 || y2 - y1 < 0.02) return;
      const c = (p + q) / 2,
        L = q - p,
        hh = y2 - y1,
        yy = (y1 + y2) / 2;
      ax === 'x'
        ? B.box(o.m || 'siding', L, hh, th, c, yy, f, col, { inn, ao: y1 <= y0 + 0.01 })
        : B.box(o.m || 'wood', th, hh, L, f, yy, c, col, { inn, ao: y1 <= y0 + 0.01 });
    };
  let k = a;
  ops = [...ops].sort((p, q) => p.p - q.p);
  for (const w of ops) {
    const l = w.p - w.w / 2,
      r = w.p + w.w / 2;
    put(k, l, y0, y0 + h);
    put(l, r, y0, y0 + (w.a || 0));
    put(l, r, y0 + w.b, y0 + h);
    k = r;
    const tr = o.trim || 0x6b4a34,
      t = 0.09;
    const bar = (L, hh, c, y) =>
      ax === 'x'
        ? B.box('wood', L, hh, 0.26, c, y, f, tr, { col: false, rot: L > hh })
        : B.box('wood', 0.26, hh, L, f, y, c, tr, { col: false, rot: 0 });
    bar(w.w + 0.2, t, w.p, y0 + w.b);
    bar(t, w.b - (w.a || 0), l, y0 + (w.b + (w.a || 0)) / 2);
    bar(t, w.b - (w.a || 0), r, y0 + (w.b + (w.a || 0)) / 2);
    if (w.a) {
      bar(w.w + 0.24, t, w.p, y0 + w.a);
      bar(0.05, w.b - w.a, w.p, y0 + (w.a + w.b) / 2);
      bar(w.w, 0.05, w.p, y0 + (w.a + w.b) / 2);
      const pg = new T.PlaneGeometry(w.w, w.b - w.a);
      B.geo('win', pg, ax === 'x' ? w.p : f, y0 + (w.a + w.b) / 2, ax === 'x' ? f : w.p, 0xffffff, {
        ry: ax === 'x' ? 0 : PI / 2
      });
      {
        const s = Math.sign(f) || 1,
          mid = y0 + (w.a + w.b) / 2,
          wh = w.b - w.a,
          at = (u, y, dd, fn) => (ax === 'x' ? fn(u, y, f + s * dd, 0) : fn(f + s * dd, y, u, PI / 2));
        at(w.p, y0 + w.a - 0.05, 0.14, (X, Y, Z, r) =>
          B.box('wood', w.w + 0.36, 0.08, 0.26, X, Y, Z, tr, { col: false, ry: r, rot: 1 })
        );
        at(w.p, y0 + w.b + 0.11, 0.13, (X, Y, Z, r) =>
          B.box('wood', w.w + 0.42, 0.16, 0.2, X, Y, Z, tr, { col: false, ry: r, rot: 1 })
        );
        if (!o.nosh)
          for (const q of [-1, 1]) {
            const k = hsh((w.p * 7 + f * 3) | 0, (q + 3 + w.a * 5) | 0);
            if (k < 0.14) continue;
            const hang = k < 0.3 ? 0.13 * q : 0;
            at(w.p + q * (w.w * 0.5 + w.w * 0.26 + 0.05), mid - (hang ? 0.07 : 0), 0.12, (X, Y, Z, r) => {
              B.box('siding', w.w * 0.5, wh + 0.08, 0.04, X, Y, Z, o.shc || 0x5f7a70, {
                col: false,
                ry: r,
                rz: hang
              });
              for (const v of [-1, 1])
                B.box('wood', w.w * 0.5, 0.09, 0.065, X, Y + v * wh * 0.32, Z, o.shc || 0x5f7a70, {
                  col: false,
                  ry: r,
                  rz: hang,
                  rot: 1
                });
            });
          }
        for (let i = 0; i < 4; i++) {
          const k = hsh((w.p * 11 + i) | 0, (f * 7 + i) | 0);
          if (k < 0.3) continue;
          const cw = w.w / 2,
            ch = wh / 2,
            cxx = w.p + ((i % 2 ? 1 : -1) * cw) / 2,
            cyy = mid + ((i > 1 ? 1 : -1) * ch) / 2,
            sh = new T.Shape(),
            R0 = rng((i * 7 + w.p * 13 + f) | 0);
          if (k > 0.72) {
            sh.moveTo(-cw / 2, -ch / 2);
            sh.lineTo(cw / 2, -ch / 2);
            sh.lineTo(cw / 2, ch / 2);
            sh.lineTo(-cw / 2, ch / 2);
          } else {
            const c = R0() < 0.5 ? 1 : -1,
              e = R0() < 0.5 ? 1 : -1;
            sh.moveTo((-cw / 2) * c, (-ch / 2) * e);
            sh.lineTo((cw / 2) * c * (0.2 + R0() * 0.8), (-ch / 2) * e);
            sh.lineTo(-cw * c * (0.1 + R0() * 0.2), -ch * e * (0.1 + R0() * 0.15));
            sh.lineTo((-cw / 2) * c + cw * 0.2 * R0() * c, ch * e * (0.1 + 0.3 * R0()));
            sh.lineTo((-cw / 2) * c, (ch / 2) * e * (0.2 + 0.8 * R0()));
          }
          B.geo('pane', new T.ShapeGeometry(sh), ax === 'x' ? cxx : f, cyy, ax === 'x' ? f : cxx, 0xffffff, {
            ry: ax === 'x' ? 0 : PI / 2
          });
        }
      }
      if (w.bd) {
        for (let i = 0; i < 2; i++) {
          const yy = y0 + w.a + 0.3 + i * 0.5;
          ax === 'x'
            ? B.box('wood', w.w + 0.5, 0.17, 0.05, w.p, yy, f + w.bd * 0.12, 0x9a8468, {
                col: false,
                rz: i ? 0.12 : -0.09
              })
            : B.box('wood', 0.05, 0.17, w.w + 0.5, f + w.bd * 0.12, yy, w.p, 0x9a8468, {
                col: false,
                rx: i ? 0.12 : -0.09
              });
        }
      }
    }
  }
  put(k, b, y0, y0 + h);
}
function gable(B, w, d, h, y, col, wc, over = 0.45) {
  const s = Math.hypot(w / 2 + over, h),
    an = Math.atan2(h, w / 2);
  for (const k of [-1, 1]) {
    B.box(
      'shake',
      s + 0.1,
      0.12,
      d + over * 2,
      k * (w / 4 + over / 2),
      y + h / 2 - 0.0 - (over * h) / w / 1,
      0,
      col,
      { col: false, rz: -k * an, rot: 0, uv: 0.42 }
    );
    for (let i = 0; i <= Math.ceil(d / 0.9); i++)
      B.box(
        'wood',
        s * 0.98,
        0.13,
        0.08,
        k * (w / 4 + over / 2),
        y + h / 2 - (over * h) / w - 0.12,
        -d / 2 - over + 0.1 + (i * (d + over * 2 - 0.2)) / Math.ceil(d / 0.9),
        wc,
        { col: false, rz: -k * an, rot: 1 }
      );
    for (const e of [-1, 1])
      B.box(
        'wood',
        s + 0.14,
        0.24,
        0.05,
        k * (w / 4 + over / 2),
        y + h / 2 - (over * h) / w - 0.02,
        e * (d / 2 + over + 0.02),
        0x8a7560,
        { col: false, rz: -k * an, rot: 1 }
      );
  }
  B.box('wood', 0.3, 0.07, d + over * 2 + 0.1, 0, y + h + 0.09, 0, 0x7a6656, { col: false, rot: 0 });
  const sh = new T.Shape([new T.Vector2(-w / 2, 0), new T.Vector2(w / 2, 0), new T.Vector2(0, h)]),
    g = new T.ExtrudeGeometry(sh, { depth: 0.14, bevelEnabled: false });
  {
    const u = g.attributes.uv;
    for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 0.15, u.getY(i) * 0.4);
  }
  B.geo('siding', g, 0, y, d / 2 - 0.14, wc);
  B.geo('siding', g, 0, y, -d / 2, wc);
  for (let i = 0; i < 4; i++) {
    const t = (i + 0.5) / 4;
    B.col(0, y + h * t, 0, (w / 2 + over) * (1 - t), h / 8, d / 2 + over, { so: false });
  }
}
let drI = 0,
  drL = 0;
function trimOut(B, o, w, d, fy, top, h) {
  const hw = w / 2,
    hd = d / 2,
    tr = o.trim || 0x8a7560,
    ad = o.m === 'adobe',
    R0 = rng((w * 31 + d * 17 + ++drI * 7) | 0),
    bx = (m, ...a) => {
      const q = a.pop();
      B.box(m, ...a, { col: false, ...q });
    };
  // skirting, belt and cornice
  if (!ad) {
    for (const k of [-1, 1]) {
      bx('wood', 0.05, 0.26, d + 0.2, k * (hw + 0.1), fy + 0.13, 0, tr, { rot: 1 });
      bx('wood', 0.06, 0.24, d + 0.25, k * (hw + 0.1), fy + top - 0.14, 0, tr, { rot: 1 });
      for (const e of [-1, 1])
        bx('wood', 0.07, top, 0.2, k * (hw + 0.12), fy + top / 2, e * (hd - 0.02), tr, {});
      for (let i = 0; i < Math.floor(d / 1.2); i++)
        bx('wood', 0.24, 0.12, 0.09, k * (hw + 0.2), fy + top - 0.32, -hd + 0.6 + i * 1.2, tr, {});
      if (o.up) bx('wood', 0.05, 0.18, d + 0.2, k * (hw + 0.1), fy + h, 0, tr, { rot: 1 });
    }
    bx('wood', w + 0.2, 0.26, 0.05, 0, fy + 0.13, -hd - 0.1, tr, { rot: 1 });
    bx('wood', w + 0.2, 0.24, 0.06, 0, fy + top - 0.14, -hd - 0.1, tr, { rot: 1 });
    // boards that have let go of the wall
    for (let i = 0; i < 5; i++) {
      const k = R0() < 0.5 ? -1 : 1;
      bx(
        'wood',
        0.035,
        0.17,
        0.9 + R0() * 1.2,
        k * (hw + 0.11),
        fy + 0.7 + R0() * (top - 1.4),
        (R0() - 0.5) * d * 0.8,
        0x9a8a76,
        { rx: (R0() - 0.5) * 0.35, rot: 1 }
      );
    }
  } else {
    for (let i = 0; i < Math.floor(w / 1.15); i++)
      for (const e of [-1, 1])
        if (e < 0 || !o.porch)
          B.cyl('wood', 0.085, 0.095, 0.62, -hw + 0.6 + i * 1.15, fy + top - 0.32, e * (hd + 0.2), 0x8a6a4c, {
            rx: PI / 2,
            seg: 12
          });
    for (let i = 0; i < Math.floor(d / 1.15); i++)
      for (const k of [-1, 1])
        B.cyl('wood', 0.085, 0.095, 0.62, k * (hw + 0.2), fy + top - 0.32, -hd + 0.6 + i * 1.15, 0x8a6a4c, {
          rz: PI / 2,
          seg: 12
        });
    for (const k of [-1, 1]) {
      B.geo('adobe', new T.CylinderGeometry(0.17, 0.17, d + 0.4, 14), k * hw, fy + top + 0.22, 0, o.col, {
        rx: PI / 2,
        uv: [1, 3]
      });
      B.geo('adobe', new T.ConeGeometry(0.62, 2.1, 10), k * (hw + 0.02), fy + 0.75, -hd + 0.1, o.col, {
        uv: [2, 2]
      });
      B.geo('adobe', new T.ConeGeometry(0.62, 2.1, 10), k * (hw + 0.02), fy + 0.75, hd - 0.1, o.col, {
        uv: [2, 2]
      });
    }
    B.geo('adobe', new T.CylinderGeometry(0.17, 0.17, w + 0.4, 14), 0, fy + top + 0.22, -hd, o.col, {
      rz: PI / 2,
      uv: [1, 3]
    });
    for (let i = 0; i < 4; i++) {
      const k = R0() < 0.5 ? -1 : 1,
        z = (R0() - 0.5) * d * 0.7,
        y = fy + 0.4 + R0() * 1.2;
      for (let r = 0; r < 4; r++)
        for (let c = 0; c < 4 - Math.abs(r - 1); c++)
          bx(
            'rock',
            0.05,
            0.1,
            0.24,
            k * (hw + 0.075),
            y + r * 0.115,
            z + c * 0.26 + (r % 2) * 0.13,
            0xb0705a,
            { uv: 1.4 }
          );
    }
  }
  // shuttered blind windows upstairs
  if (o.up)
    for (const k of [-1, 1])
      for (const z of [-d * 0.27, d * 0.22]) {
        const y = fy + h + 1.5;
        bx('wood', 0.09, 1.7, 1.36, k * (hw + 0.1), y, z, tr, {});
        for (const e of [-1, 1]) {
          bx('siding', 0.07, 1.46, 0.54, k * (hw + 0.14), y, z + e * 0.29, o.shc || 0x5f7a70, {});
          for (const v of [-0.45, 0.45])
            bx('wood', 0.09, 0.09, 0.54, k * (hw + 0.15), y + v, z + e * 0.29, o.shc || 0x5f7a70, { rot: 1 });
        }
      }
  // stovepipe
  {
    const x = hw * (R0() < 0.5 ? -0.55 : 0.55),
      z = -hd * 0.45,
      y0 = fy + top + (o.gable ? o.gable * 0.4 : 0.2);
    B.cyl('tin', 0.13, 0.13, 1.9, x, y0 + 0.95, z, 0x9a8a80, { seg: 18 });
    B.cyl('tin', 0.2, 0.2, 0.05, x, y0 + 1.93, z, 0x9a8a80, { seg: 18 });
    B.cyl('tin', 0.02, 0.24, 0.2, x, y0 + 2.1, z, 0x9a8a80, { seg: 18 });
    B.cyl('tin', 0.24, 0.3, 0.12, x, y0 + 0.18, z, 0x7a6a60, { seg: 18 });
  }
  // porch dressing: hanging board, lamp, bench, things left behind
  if (o.porch) {
    const pz = hd + 1.1;
    PW(B, 'painted_wooden_bench', -hw * 0.62, 0.23, hd + 0.42, 0, 1.05);
    PW(B, 'Lantern_01', hw * 0.72, 2.72, hd + 2.1, 1, 1.3);
    B.cyl('iron', 0.008, 0.008, 0.2, hw * 0.72, 3.1, hd + 2.1, 0x333333);
    if (R0() < 0.7) PW(B, 'wooden_bucket_01', hw * 0.86, 0.23, hd + 0.6, R0() * 6, 1);
    if (R0() < 0.6) PW(B, 'wine_barrel_01', hw * 0.9, 0.23, hd + 1.5, R0() * 6, 0.95);
    bx('tin', w + 1, 0.03, 2.75, 0, 3.33, hd + 1.2, 0xb09a86, { rx: 0.05, uv: 0.6 });
    if (o.name) {
      bx('wood', 0.07, 0.07, 1.1, hw + 0.35, 3.0, hd + 1.5, tr, { ry: PI / 2 });
      sign(B, o.name, 1.25, 0.42, hw + 0.35, 2.62, hd + 1.56, { bg: '#4a3322' });
      sign(B, o.name, 1.25, 0.42, hw + 0.35, 2.62, hd + 1.5, { bg: '#4a3322', ry: PI });
      for (const e of [-0.5, 0.5]) B.cyl('iron', 0.006, 0.006, 0.2, hw + 0.35 + e, 2.9, hd + 1.53, 0x333333);
    }
  } else if (!o.gable && o.name) {
    for (const q of o.fw || []) {
      bx('tin', 1.8, 0.03, 1, q, fy + 2.75, hd + 0.5, 0xa85a40, { rx: 0.42, uv: 0.6 });
      for (const e of [-1, 1])
        bx('wood', 0.05, 0.05, 1.1, q + e * 0.8, fy + 2.5, hd + 0.42, tr, { rx: -0.35 });
    }
  }
  // the desert, coming back in: sand banked against the walls
  for (let i = 0; i < 7; i++) {
    const side = i % 4,
      a = R0(),
      L = 1.2 + R0() * 2.4,
      k = side < 2 ? (side ? 1 : -1) : 0,
      e = side === 2 ? -1 : side === 3 ? (o.porch ? 0 : 1) : 0;
    if (!k && !e) continue;
    const x = k ? k * (hw + 0.25) : (a - 0.5) * w * 0.8,
      z = k ? (a - 0.5) * d * 0.8 : e * (hd + 0.25);
    if (e > 0 && Math.abs(x - (o.door || 0)) < L + 0.8) continue;
    B.geo('mound', moundG, x, -0.06, z, 0xe0d0b8, {
      sx: k ? 0.8 + R0() * 0.7 : L,
      sy: 0.25 + R0() * 0.5,
      sz: k ? L : 0.8 + R0() * 0.7
    });
  }
}
function house(B, o) {
  const { w, d } = o,
    h = o.h || 3.6,
    fy = 0.28,
    col = o.col || 0xc9a57a,
    inn = [0, 0],
    hw = w / 2,
    hd = d / 2;
  B.box('wood', w, 0.3, d, 0, fy - 0.15, 0, 0x8a6a4a, { rot: 1 });
  B.dim = 0.9;
  B.box(
    'floor',
    w - 0.2,
    0.02,
    d - 0.2,
    0,
    fy + 0.012,
    0,
    [0xa08468, 0x8a705a, 0x9a8a74, 0x7c6450][(drL + 1) % 4],
    { col: false }
  );
  B.dim = 1;
  const dr = o.door || 0,
    front = [{ p: dr, w: 1.35, b: 2.4 }];
  for (const x of o.fw || [])
    front.push({ p: x, w: 1.3, a: 0.95, b: 2.35, bd: o.bd && hsh((x * 3) | 0, w | 0) > 0.45 ? 1 : 0 });
  const top = h + (o.up ? 3 : 0);
  if (o.up) for (const x of [-hw * 0.6, 0, hw * 0.6]) front.push();
  wall(B, 'x', hd, -hw, hw, fy, h, front, col, inn, o);
  if (o.up) {
    wall(
      B,
      'x',
      hd,
      -hw,
      hw,
      fy + h,
      3,
      [-hw * 0.62, 0, hw * 0.62].map(p => ({ p, w: 1.2, a: 0.8, b: 2.2 })),
      col,
      inn,
      o
    );
  }
  const back = (o.bw || []).map(p => ({ p, w: 1.2, a: 1, b: 2.3 }));
  if (o.bd2 !== undefined) back.push({ p: o.bd2, w: 1.25, b: 2.3 });
  wall(B, 'x', -hd, -hw, hw, fy, top, back, col, inn, o);
  const sw = (
    o.sw && o.sw.length > 2
      ? o.sw
      : o.sw && !o.sw.length
        ? []
        : d > 8.5
          ? [-d * 0.27, d * 0.22]
          : [o.sw ? o.sw[0] : 0]
  ).map(p => ({ p, w: 1.2, a: 1, b: 2.3 }));
  wall(B, 'z', -hw, -hd, hd, fy, top, sw, col, inn, o);
  wall(B, 'z', hw, -hd, hd, fy, top, sw, col, inn, o);
  if (o.lin)
    lining(B, o, w, d, fy, h, top, [
      front,
      back,
      sw,
      [-hw * 0.62, 0, hw * 0.62].map(p => ({ p, w: 1.2, a: h + 0.8, b: h + 2.2 }))
    ]);
  if (o.fill) litter(B, w - 0.2, d - 0.2, fy, ++drL);
  for (const x of [-1, 1])
    for (const z of [-1, 1])
      B.box('wood', 0.24, top, 0.24, x * hw, fy + top / 2, z * hd, 0x6b4a34, { col: false });
  if (o.bat) mkBat(B, dr, fy, hd);
  else mkDoor(B, dr, fy, hd, 1.3, 2.35, 0, o.dc || 0x6e5640);
  if (o.bd2 !== undefined) mkDoor(B, o.bd2, fy, -hd, 1.2, 2.25, 0, 0x6e5640);
  if (o.gable) gable(B, w, d, o.gable, fy + top, o.rc || 0x7a5a48, col);
  else {
    B.box('wood', w + 0.3, 0.18, d + 0.3, 0, fy + top + 0.02, 0, 0x5d4a3c, { rot: 1, inn: [0, 0] });
    B.box(o.rf || 'tin', w + 0.7, 0.05, d + 0.3, 0, fy + top + 0.32, -0.32, o.rc || 0xb09a86, {
      col: false,
      rx: -0.045,
      uv: 0.6
    });
    B.box('siding', w + 0.1, 0.36, 0.12, 0, fy + top + 0.2, -hd, col, { col: false });
    for (const k of [-1, 1]) B.box('siding', 0.12, 0.4, d, k * hw, fy + top + 0.2, 0, col, { col: false });
    if (o.ff !== false) {
      const H2 = o.ff || 1.7;
      B.box(o.m || 'siding', w + 0.4, H2, 0.2, 0, fy + top + H2 / 2, hd + 0.02, col, {});
      B.box('wood', w + 0.8, 0.18, 0.5, 0, fy + top + H2, hd + 0.05, 0x6b4a34, { col: false, rot: 1 });
      for (let i = 0; i <= Math.floor(w / 1.1); i++)
        B.box(
          'wood',
          0.12,
          0.3,
          0.36,
          -hw + (i * w) / Math.floor(w / 1.1),
          fy + top + H2 - 0.22,
          hd + 0.1,
          0x6b4a34,
          { col: false }
        );
      if (o.name) sign(B, o.name, Math.min(w * 0.8, 8), H2 * 0.62, 0, fy + top + H2 * 0.46, hd + 0.14, o.sg);
    }
  }
  if (o.porch) {
    const pd = 2.4;
    B.box('floor', w + 0.4, 0.22, pd, 0, 0.12, hd + pd / 2, 0xb89a78, {});
    B.box('wood', w + 0.8, 0.1, pd + 0.3, 0, 3.2, hd + pd / 2, 0x6d5544, { rz: 0, rot: 1 });
    const n = Math.max(2, Math.round(w / 3.4));
    for (let i = 0; i <= n; i++) {
      const x = -hw + 0.05 + (i * (w - 0.1)) / n;
      if (Math.abs(x - dr) < 0.9) continue;
      B.box('wood', 0.16, 3, 0.16, x, 1.7, hd + pd - 0.15, 0x8a6a4c, {});
      for (const s of [-1, 1])
        B.box('wood', 0.08, 0.7, 0.08, x + s * 0.25, 2.9, hd + pd - 0.15, 0x8a6a4c, {
          col: false,
          rz: s * 0.8
        });
    }
    for (let i = 0; i < n; i++) {
      const x = -hw + ((i + 0.5) * w) / n;
      if (Math.abs(x - dr) < (w / n) * 0.75) continue;
      B.box('wood', w / n, 0.07, 0.07, x, 1.1, hd + pd - 0.15, 0x8a6a4c, { col: false, rot: 1 });
      B.box('wood', w / n, 0.07, 0.07, x, 0.6, hd + pd - 0.15, 0x8a6a4c, { col: false, rot: 1 });
      B.col(x, 0.75, hd + pd - 0.15, w / n / 2, 0.45, 0.06, { sh: false });
    }
  } else B.box('wood', 1.8, 0.15, 0.8, dr, 0.07, hd + 0.4, 0x9a7a56, { rot: 1 });
  if (o.up) {
    const my = fy + h;
    B.dim = 0.8;
    B.box('wood', w - 0.3, 0.18, d * 0.55, 0, my - 0.09, -hd + d * 0.275 + 0.08, 0xa58058, { rot: 1 });
    for (let i = 0; i < 14; i++)
      B.box(
        'wood',
        1.3,
        h / 14 + 0.04,
        0.36,
        hw - 0.85,
        fy + ((i + 0.5) * h) / 14,
        hd - 0.8 - i * 0.31 + (d > 12 ? 0 : 0.5) - 0.2,
        0x8d6a48,
        {}
      );
    {
      const n = Math.round((w - 2.1) / 1.38),
        L = (w - 2.1) / n;
      for (let i = 0; i < n; i++)
        PW(B, KT('rail'), -hw + 0.2 + (i + 0.5) * L, my, -hd + d * 0.55, 0, [L / 1.38, 1.06, 1.1]);
      for (let i = 0; i <= n; i += 2)
        B.box('wood', 0.12, 1.16, 0.12, -hw + 0.2 + i * L, my + 0.58, -hd + d * 0.55, 0x5a3a26, {
          col: false
        });
    }
    B.col(-0.95, my + 0.5, -hd + d * 0.55, (w - 2.1) / 2, 0.5, 0.05, { sh: false });
    B.dim = 1;
  }
  trimOut(B, o, w, d, fy, top, h);
  const lp = B.w(0, fy + 2.7, 0);
  LAMPS.push({ x: lp[0], y: lp[1], z: lp[2], r: Math.max(w, d) });
  {
    const hc = (y, z, s, t) => {
      PW(B, 'lantern_chandelier_01', 0, y, z, 0.4, s);
      B.cyl('iron', 0.012, 0.012, t - y - 0.86 * s, 0, (t + y + 0.86 * s) / 2, z, 0x2a2420, { seg: 6 });
    };
    if (o.up && d > 11) hc(fy + 2.75, hd * 0.45, 1.5, fy + h + 2.95);
    if (d === 20) for (const z of [5.6, -1.4]) hc(fy + 3, z, 1.9, fy + h + 1.5);
    PW(B, 'wooden_broom', hw - 0.42, fy + 0.02, hd - 0.3, 0.2, [1, 1, 1], { rx: 0.14 });
  }
  {
    B.cyl('iron', 0.008, 0.008, 0.42, 0, fy + h - 0.2, 0, 0x333333, { seg: 6 });
    PW(B, KT('lamp'), 0, fy + h - 0.9, 0, 0.5, 1);
    B.geo('glow', SPH, 0, fy + h - 0.6, 0, 0xffffff, { sx: 0.03, sy: 0.055, sz: 0.03 });
  }
  B.dim = 0.9;
  o.fill && o.fill(fy, h);
  B.dim = 1;
}
const PW = (B, n, x, y, z, a = 0, s = 1, o) => {
  const p = B.w(x, y, z);
  put(n, p[0], p[1], p[2], B.a + a, s, o);
};
const F = {
  table(B, x, y, z, r = 0.6) {
    const s = r / 0.78,
      k = r / 0.47;
    if (hsh((x * 5) | 0, (z * 3) | 0) < 0.6)
      PW(B, KT('table'), x, y, z, hsh((x * 9) | 0, (z * 9) | 0) * 3, [k, 1.15, k]);
    else PW(B, 'round_wooden_table_01', x, y, z, hsh((x * 9) | 0, (z * 9) | 0) * 3, [s, 0.8, s]);
    B.col(x, y + 0.42, z, r * 0.75, 0.42, r * 0.75, { sh: false });
  },
  chair(B, x, y, z, a = 0) {
    PW(
      B,
      hsh((x * 7) | 0, (z * 7) | 0) < 0.12 ? 'wooden_stool_01' : KT('chair'),
      x,
      y,
      z,
      a + (BR() - 0.5) * 0.5,
      1
    );
  },
  shelf(B, x, y, z, a, w = 2, h_ = 0, kd = '') {
    B.at(x, y, z, a, () => {
      const n = Math.max(1, Math.round(w / 1.4)),
        s = w / n / 1.371;
      for (let k = 0; k < n; k++) {
        const X = -w / 2 + ((k + 0.5) * w) / n;
        PW(B, 'wooden_bookshelf_worn', X, 0, 0.06, 0, [s, 0.98, 0.8]);
        if (kd === 'b') {
          for (let r = 0; r < 5; r++)
            for (let i = 0; i < 2; i++)
              if (BR() < 0.72)
                PW(
                  B,
                  'book_encyclopedia_set_01',
                  X - 0.3 * s + i * 0.55 * s,
                  0.155 + r * 0.345,
                  0.1,
                  (BR() - 0.5) * 0.2,
                  0.75 * s,
                  { sh: false }
                );
        } else if (kd === 't') {
          for (let r = 0; r < 5; r++)
            for (let i = 0; i < 4; i++)
              if (BR() < 0.72) {
                const q = (BR() * 6) | 0;
                PW(
                  B,
                  [
                    'jug_01',
                    'wooden_bowl_01',
                    'ceramic_pot',
                    'brass_goblets',
                    'wooden_lantern_01',
                    'medical_box'
                  ][q],
                  X - 0.48 * s + (i + BR() * 0.3) * 0.28 * s,
                  0.155 + r * 0.345,
                  0.1,
                  BR() * 6,
                  [0.8, 0.7, 0.38, 0.6, 0.5, 0.4][q],
                  { sh: false }
                );
              }
        } else
          for (let r = 0; r < 5; r++)
            for (let i = 0; i < 5; i++)
              if (BR() < 0.62)
                PW(
                  B,
                  'wine_bottles_01#' + ((BR() * 4) | 0),
                  X - 0.5 * s + (i + BR() * 0.4) * 0.22 * s,
                  0.16 + r * 0.345,
                  0.12 + BR() * 0.12,
                  BR() * 6,
                  0.82,
                  { sh: false }
                );
      }
      B.col(0, 1, 0, w / 2, 1, 0.24);
    });
  },
  counter(B, x, y, z, a, w) {
    B.at(x, y, z, a, () => {
      B.box('siding', w, 1, 0.6, 0, 0.5, 0, 0xa9805c, {});
      B.box('floor', w + 0.16, 0.07, 0.8, 0, 1.03, 0.03, 0xc49a70, { col: false });
      for (const s of [-1, 1])
        B.box('floor', 0.12, 1, 0.1, s * (w / 2 - 0.06), 0.5, 0.31, 0x8a6040, { col: false, rot: 1 });
      B.box('floor', w, 0.12, 0.06, 0, 0.12, 0.32, 0x8a6040, { col: false });
      if (hsh((x * 7) | 0, (z * 11) | 0) < 0.62)
        PW(B, 'book_encyclopedia_set_01', w * 0.36, 1.065, -0.05, 0.2, 0.9);
      for (let i = 0; i < 3; i++) candle(B, -w * 0.43 + i * 0.075, 1.065, -0.12 + (i % 2) * 0.1, 1);
    });
  },
  bed(B, x, y, z, a) {
    B.at(x, y, z, a, () => {
      PW(B, 'old_bed_frame', 0, 0, 0, PI, 1);
      B.box('cloth', 0.84, 0.17, 1.84, 0, 0.6, 0.0, 0xb8ab90, { col: false, uv: 1.5 });
      B.box('cloth', 0.9, 0.09, 1.15, 0, 0.68, 0.32, 0x7b4a3a, { col: false, uv: 1.5 });
      B.geo('cloth', SPH, 0, 0.73, -0.66, 0xd8ccb0, { sx: 0.34, sy: 0.09, sz: 0.2 });
      B.col(0, 0.35, 0, 0.46, 0.35, 1);
    });
  },
  barrel(B, x, y, z) {
    PW(B, 'wine_barrel_01', x, y, z, hsh((x * 5) | 0, (z * 5) | 0) * 6, 1.05);
    B.col(x, y + 0.46, z, 0.33, 0.46, 0.33);
  },
  lantern(B, x, y, z) {
    PW(B, 'Lantern_01', x, y, z, hsh((x * 5) | 0, (z * 3) | 0) * 6, 1.15);
    B.geo('glow', SPH, x, y + 0.15, z, 0xffffff, { sx: 0.018, sy: 0.034, sz: 0.018 });
  }
};
let barrelG;
function town() {
  const B = new Batch(),
    s = SITES.town;
  B.y = s.h;
  const pg = (id, x, y, z) => {
    const p = B.w(x, y, z);
    mkPage(id, ...p);
  };
  // SALOON
  B.at(-20, 0, 24, PI / 2, () =>
    house(B, {
      w: 15,
      d: 13,
      h: 3.6,
      up: 1,
      ff: 2,
      name: 'The Last Call',
      bat: 1,
      col: 0xb98a62,
      porch: 1,
      fw: [-5, -2.4, 2.4, 5],
      sw: [-2],
      bd2: -5,
      lin: { m: 'paper', c: 0xd8b0a0, w: 0x5a3a26, ws: 1.1, uv: 0.45 },
      fill(y) {
        ROOM.saloon(B, y);
        mkBox(B, 'crate', 1.4, y, -5.7, 0.2, { dim: 0.9 });
        mkBox(B, 'drawer', -5.4, y + 3.6, -5.9, 0, { tier: 1, dim: 0.9 });
        mkBox(B, 'chest', 4.6, y + 3.6, -4.4, -0.3, { tier: 1, dim: 0.9 });
        pg('barkeep', -4, y + 1.07, -3.5);
        GHOSTPOS.odile = B.w(-3, y, -4.7);
      }
    })
  );
  // GENERAL STORE
  B.at(-19, 0, 6, PI / 2, () =>
    house(B, {
      w: 11,
      d: 10,
      name: 'Dry Goods',
      col: 0x9fb0a0,
      porch: 1,
      fw: [-3.6, 3.6],
      bd: 1,
      sw: [1],
      lin: { m: 'paper', c: 0xb8c8b0, w: 0x6a5a44, ws: 0.95, uv: 0.45 },
      fill(y) {
        ROOM.store(B, y);
        mkBox(B, 'crate', -3, y, 3.4, 0.3, { dim: 0.9 });
        mkBox(B, 'crate', 4.5, y, -3.5, 0, { dim: 0.9 });
        pg('ledger', 1, y + 1.07, -1.5);
      }
    })
  );
  // BANK
  B.at(-19, 0, -11, PI / 2, () =>
    house(B, {
      w: 11,
      d: 10,
      m: 'adobe',
      name: 'Bank of Vesper',
      col: 0xcfae8c,
      ff: 2.1,
      fw: [-3.4, 3.4],
      sw: [1.5],
      lin: { m: 'stone', c: 0xd8ccb8, w: 0x5d3c26, ws: 1.2, uv: 0.45 },
      fill(y) {
        ROOM.bank(B, y);
        {
          const b = mkBox(B, 'safe', 3.4, y, -4.2, 0, { tier: 2, dim: 0.9 });
          b.lk = () => (P.q.safe ? false : (dial(b, []), true));
        }
        mkBox(B, 'drawer', 4.7, y, -1.9, -PI / 2, { dim: 0.9 });
        pg('doctor', -2, y + 1.07, -0.5);
      }
    })
  );
  // TELEGRAPH
  B.at(-18, 0, -27, PI / 2, () =>
    house(B, {
      w: 9,
      d: 8,
      name: 'Telegraph',
      col: 0xa88a6a,
      ff: 1.5,
      fw: [-2.7, 2.7],
      porch: 1,
      sw: [0],
      lin: { m: 'paper', c: 0xa8b8b8, w: 0x5a4a3a, ws: 0.95, uv: 0.45 },
      fill(y) {
        ROOM.telegraph(B, y);
        mkBox(B, 'drawer', 4, y, 0.6, -PI / 2, { dim: 0.9 });
        pg('ruth1', -0.4, y + 1.07, -2.7);
        GHOSTPOS.ruth = B.w(-1.2, y, -1.7);
      }
    })
  );
  // SHERIFF
  B.at(19, 0, 25, -PI / 2, () =>
    house(B, {
      w: 10,
      d: 10,
      m: 'adobe',
      name: 'Sheriff',
      col: 0xbf9a78,
      ff: 1.6,
      porch: 1,
      fw: [-3.2, 3.2],
      sw: [2],
      lin: { m: 'stone', c: 0xc0a890, w: 0x5a4632, ws: 0, uv: 0.45 },
      fill(y) {
        ROOM.sheriff(B, y);
        mkBox(B, 'chest', 3.6, y, -4.3, 0, { tier: 1, dim: 0.9 });
        mkBox(B, 'drawer', 4.4, y, 0.8, -PI / 2, { dim: 0.9 });
        pg('cobb', -2.3, y + 0.81, 1.5);
        GHOSTPOS.cobb = B.w(0.4, y, 0.6);
      }
    })
  );
  // SMITHY (yours)
  B.at(19, 0, 9, -PI / 2, () => {
    house(B, {
      w: 10,
      d: 9,
      name: 'Smith',
      col: 0x8f6f58,
      ff: 1.4,
      fw: [3],
      door: -1,
      sw: [],
      lin: { m: 'brick', c: 0xb89888, w: 0x5a4632, ws: 0, uv: 0.45 },
      fill(y) {
        ROOM.smith(B, y);
        mkBox(B, 'crate', 3.7, y, 2.6, 0.2, { dim: 0.9 });
        pg('smith1', 3.7, y + 0.82, -0.4);
      }
    });
  });
  // HOTEL
  B.at(20, 0, -8, -PI / 2, () =>
    house(B, {
      w: 14,
      d: 12,
      up: 1,
      name: 'Hotel Solace',
      col: 0xb7a48c,
      ff: 1.8,
      porch: 1,
      fw: [-4.8, -2.3, 2.3, 4.8],
      sw: [-1.5],
      bd: 1,
      lin: { m: 'paper', c: 0xc8a8a0, w: 0x6a4630, ws: 1, uv: 0.45 },
      fill(y) {
        ROOM.hotel(B, y);
        mkBox(B, 'drawer', -4.7, y + 3.6, -5.5, 0, { tier: 1, dim: 0.9 });
        mkBox(B, 'drawer', -1.8, y + 3.6, -5.5, 0, { dim: 0.9 });
        mkBox(B, 'crate', 2.4, y, -5.2, 0, { dim: 0.9 });
        pg('guest', -4.4, y + 1.07, -3);
      }
    })
  );
  // DOCTOR
  B.at(18, 0, -25, -PI / 2, () =>
    house(B, {
      w: 10,
      d: 9,
      name: 'Dr. Imre Falk',
      col: 0xd6c8ac,
      ff: 1.5,
      fw: [-3, 3],
      sw: [0],
      lin: { m: 'paper', c: 0xd0d8cc, w: 0x8a8a78, ws: 1, uv: 0.45 },
      fill(y) {
        ROOM.doctor(B, y);
        mkBox(B, 'drawer', 4.3, y, -1.5, -PI / 2, { dim: 0.9 });
        pg('falk', 2.7, y + 0.86, 1.2);
      }
    })
  );
  // houses
  const hs = [
    [-40, 40, 0.5, 0xa9927a],
    [-46, 18, 1.4, 0x9a8b7b],
    [42, 44, -0.7, 0xb99a74],
    [45, 20, -1.7, 0xa08a78],
    [40, -4, -1.5, 0xb09078]
  ];
  hs.forEach(([x, z, a, c], i) =>
    B.at(x, 0, z, a, () =>
      house(B, {
        w: 7.4,
        d: 6.6,
        h: 3,
        gable: 2.1,
        col: i === 4 ? 0x3a302a : c,
        rc: i === 4 ? 0x2a2320 : undefined,
        fw: [2.4],
        door: -1,
        sw: [0],
        bd: 1,
        lin: [
          { m: 'paper', c: 0xb0c8d0, w: 0x8a7860 },
          { m: 'paper', c: 0xd8b8b0, w: 0x7a5a48 },
          { m: 'siding', c: 0xc8b090, w: 0x5a4030 },
          { m: 'paper', c: 0xd8cc9c, w: 0x7a5a3e },
          { m: 'wood', c: 0x1c1714, w: 0x14100e }
        ][i],
        fill(y) {
          ROOM['h' + i](B, y);
          mkBox(B, i % 2 ? 'drawer' : 'chest', i === 3 ? 2.6 : i === 4 ? 2 : 2.4, y, -2.7, 0, {
            dim: 0.9,
            tier: i === 2 ? 1 : 0
          });
          if (i === 0) pg('child', 1.8, y + 0.8, 0.6);
          if (i === 3) pg('neighbor', 0.9, y + 0.86, 0.1);
        }
      })
    )
  );
  // CHURCH
  B.at(0, 0, -60, 0, () => {
    house(B, {
      w: 12,
      d: 20,
      h: 5.4,
      gable: 4,
      col: 0xd9cfbb,
      rc: 0x5d5048,
      fw: [],
      sw: [-6, -2, 2, 6],
      dc: 0x4a2a1c,
      fill(y) {
        for (let i = 0; i < 5; i++)
          for (const s of [-1, 1])
            if (hsh(i, s + 4) > 0.15)
              B.at(s * 2.9, y, 5.5 - i * 2.3, s * (hsh(i, 2) - 0.5) * 0.3, () => {
                for (let k = 0; k < 3; k++) PW(B, 'painted_wooden_bench', -1.18 + k * 1.18, 0, 0, PI, 1);
                B.col(0, 0.5, 0, 1.8, 0.5, 0.28, { sh: false });
              });
        for (const q of [-1, 1])
          (PW(B, 'gothic_statue', q * 4.6, y, -6, 0, 1.15), B.col(q * 4.6, y + 0.9, -6, 0.7, 0.9, 0.7));
        B.box('floor', 7, 0.3, 4, 0, y + 0.15, -7.6, 0x9a7050, {});
        B.box('wood', 2.4, 1, 0.8, 0, y + 0.8, -7.6, 0x5d3c26, {});
        B.geo('gold', new T.TorusGeometry(1.1, 0.09, 10, 40), 0, y + 4, -9.7, 0xffffff);
        for (let i = 0; i < 12; i++) {
          const a = (i * TAU) / 12;
          B.box('gold', 0.08, 0.7, 0.05, Math.cos(a) * 1.6, y + 4 + Math.sin(a) * 1.6, -9.7, 0xffffff, {
            col: false,
            rz: a + PI / 2
          });
        }
        B.geo('iron', new T.ConeGeometry(0.22, 1.9, 10), 0, y + 4, -9.4, 0x222222, { rx: PI / 2 });
        F.lantern(B, -0.8, y + 1.3, -7.6);
        F.lantern(B, 0.8, y + 1.3, -7.6);
        mkBox(B, 'chest', 3.6, y + 0.3, -8.4, -0.4, { tier: 2, dim: 0.9 });
        pg('hymn', 0, y + 1.33, -7.6);
      }
    });
    for (const k of [-1, 1])
      for (let i = 0; i < 5; i++)
        B.box('wood', 0.34, 5.2, 0.4, k * 6.2, 2.9, -9 + i * 4.5, 0x9a8c78, { col: false });
    B.geo('gold', new T.TorusGeometry(1.05, 0.09, 10, 48), 0, 4.4, 10.18, 0xffffff);
    B.geo('pane', new T.CircleGeometry(1, 40), 0, 4.4, 10.16, 0xffd890);
    for (let i = 0; i < 12; i++) {
      const a = (i * PI) / 6;
      B.box('gold', 0.05, 2, 0.05, 0, 4.4, 10.17, 0xffffff, { col: false, rz: a });
    }
    B.box('wood', 3.4, 0.24, 1.3, 0, 3.05, 10.7, 0x8a7a68, { col: false, rot: 1 });
    for (const k of [-1, 1]) B.box('wood', 0.18, 2.9, 0.18, k * 1.45, 1.5, 11.2, 0x8a7a68, {});
    B.box('shake', 3.9, 0.07, 1.7, 0, 3.35, 10.75, 0x8a7a70, { col: false, rx: 0.22, uv: 0.42 });
    for (const s of [1, -1])
      for (let i = 0; i < 7; i++)
        B.box('wood', 1.5, 0.05, 0.2, 0, 12.2 + i * 0.24, 7.6 + s * 2.02, 0x8a7c6c, {
          col: false,
          rx: s * 0.6,
          rot: 1
        });
    for (const s of [1, -1])
      for (let i = 0; i < 7; i++)
        B.box('wood', 0.2, 0.05, 1.5, s * 2.02, 12.2 + i * 0.24, 7.6, 0x8a7c6c, { col: false, rz: -s * 0.6 });
    for (const y of [6.1, 9.2, 15.3]) B.box('wood', 4.35, 0.2, 4.35, 0, y, 7.6, 0x9a8c78, { col: false });
    for (const x of [-1, 1])
      for (const z of [-1, 1])
        B.box('wood', 0.24, 9.6, 0.24, x * 2, 10.4, 7.6 + z * 2, 0x9a8c78, { col: false });
    // steeple
    B.box('wood', 4, 10, 4, 0, 10.4, 7.6, 0xd9cfbb, {});
    B.box('wood', 4.5, 0.25, 4.5, 0, 15.5, 7.6, 0x5d5048, {});
    for (const x of [-1, 1])
      for (const z of [-1, 1]) B.box('wood', 0.35, 3, 0.35, x * 1.7, 17, 7.6 + z * 1.7, 0xd9cfbb, {});
    B.box('wood', 4.5, 0.25, 4.5, 0, 18.6, 7.6, 0x5d5048, {});
    B.geo('shake', new T.ConeGeometry(2.9, 7, 4), 0, 22.2, 7.6, 0x8a7a6c, { ry: PI / 4, uv: [8, 4] });
    for (let i = 0; i < 5; i++)
      B.col(0, 19.4 + i * 1.4, 7.6, 1.9 * (1 - i / 5), 0.7, 1.9 * (1 - i / 5), { so: false });
    B.geo(
      'gold',
      new T.LatheGeometry(
        [
          [0, 0],
          [0.5, 0.1],
          [0.62, 0.5],
          [0.42, 0.8],
          [0.36, 1],
          [0, 1.05]
        ].map(p => new T.Vector2(...p)),
        18
      ),
      0,
      16.6,
      7.6,
      0xffffff
    );
    B.box('gold', 0.12, 1.8, 0.12, 0, 26.4, 7.6, 0xffffff, { col: false });
    B.box('gold', 0.9, 0.12, 0.12, 0, 26.6, 7.6, 0xffffff, { col: false });
    SHADOWP.push({ k: 'steeple', tip: new V3(...B.w(0, 25.7, 7.6)) });
  });
  // cemetery — the open grave you wake in is at the origin of this block
  B.at(30, 0, -62, 0, () => {
    const r = rng(9);
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 4; j++) {
        if (i === 2 && j === 1) continue;
        const x = (i - 2) * 3.6,
          z = (j - 1) * 4.6,
          k = r();
        if (k < 0.5) {
          B.box('rock', 0.8, 1.05, 0.16, x, 0.5, z, 0xb0a89c, { rx: 0, ry: (r() - 0.5) * 0.3 });
          B.geo('rock', cylG(0.4, 0.4, 0.16, 18), x, 1.02, z, 0xb0a89c, { rx: PI / 2 });
        } else {
          B.box('wood', 0.13, 1.3, 0.08, x, 0.6, z, 0xa08a70, { col: false, rz: (r() - 0.5) * 0.3 });
          B.box('wood', 0.75, 0.13, 0.08, x, 0.85, z, 0xa08a70, {
            col: false,
            rot: 1,
            rz: (r() - 0.5) * 0.3
          });
        }
        B.geo('mound', moundG, x, -0.03, z + 1.3, 0xd8c4a4, { sx: 0.6, sy: 0.16, sz: 1.1 });
      }
    for (let i = 0; i < 30; i++) {
      const t = (i / 30) * 4,
        sd = t | 0,
        f = t - sd,
        x = [lerp(-10.5, 10.5, f), 10.5, lerp(10.5, -10.5, f), -10.5][sd],
        z = [-8.5, lerp(-8.5, 13, f), 13, lerp(13, -8.5, f)][sd];
      if (sd === 3 && f > 0.3 && f < 0.65) continue;
      B.box('iron', 0.05, 1.3, 0.05, x, 0.6, z, 0x3a332e, { col: false, rz: (r() - 0.5) * 0.2 });
    }
    PW(B, 'large_iron_gate', -10.5, 0, 1.2, PI / 2, 1.05);
    PW(B, 'gothic_statue', 7.4, 0, -5.6, -0.5, 1.1);
    B.col(7.4, 1, -5.6, 0.7, 1, 0.7);
    // your grave
    B.box('rock', 1.1, 1.5, 0.2, 0, 0.7, -1.15, 0x9a9288, {});
    sign(B, 'The Smith', 0.95, 0.42, 0, 0.95, -1.04, { bg: '#8d857b', fg: '#2b2622' });
    for (const s of [-1, 1])
      B.geo('mound', moundG, s * 1.25, -0.03, 0.6, 0xc8b090, { sx: 0.55, sy: 0.4, sz: 1.2 });
    B.box('plain', 0.9, 0.03, 2, 0, 0.012, 0.4, 0x2a1a10, { col: false });
    B.dim = 0.8;
    B.box('wood', 0.8, 0.06, 1.9, 1.9, 0.35, 0.7, 0x5d4634, { col: false, rz: 0.7, ry: 0.3 });
    B.dim = 1;
    pg('grave', 0.55, 0.02, -0.6);
  });
  // three more fronts on the street. Nobody is in, but they left in a hurry
  B.at(-19.6, 0, 43.4, PI / 2, () => {
    PW(B, 'boarding', 0, 0, 0, 0, 1);
    B.col(0, 3.4, -1, 3.7, 3.4, 4);
    B.col(0, 0.18, 0, 4, 0.18, 5.1);
    B.col(-3.4, 4.2, 4, 0.25, 4.2, 0.3, { sh: false });
    B.col(3.4, 4.2, 4, 0.25, 4.2, 0.3, { sh: false });
    for (const k of [-1, 1]) B.col(k * 2.4, 0.7, 4.5, 1.1, 0.5, 0.08, { sh: false });
    sign(B, 'Rooms by the Day', 2.9, 0.92, 0, 5.62, 3.52, { bg: '#3a2a1c' });
    PW(B, 'Rockingchair_01', 2.2, 0.36, 3.6, 0.3, 1);
    PW(B, 'wine_barrel_01', -2.9, 0.36, 3.4, 1, 0.9);
    srch(
      B,
      'bd_reg',
      'Read the slate by the door',
      0.95,
      1.5,
      3.7,
      '"Rooms by the day." Somebody has rubbed out the price and written "HA".',
      { coin: 7 }
    );
    srch(B, 'bd_ch', 'Look under the rocking chair', 2.2, 0.9, 3.7, 'A tobacco tin. No tobacco.', {
      coin: 12,
      scrap: 1
    });
  });
  B.at(19.4, 0, 43.4, -PI / 2, () => {
    PW(B, 'apothecary', 0, 0, 0, 0, 1);
    B.col(0.42, 3.5, -0.35, 3.1, 3.5, 3.3);
    B.col(-3.7, 1.3, -0.6, 1.1, 1.3, 2.4);
    B.col(0.42, 0.18, 3.2, 3.1, 0.18, 0.72);
    B.col(4.3, 1.6, -0.2, 0.5, 1.6, 2.4, { sh: false });
    PW(B, 'potted_plant_02', -2, 0.36, 3.4, 1, 0.8);
    PW(B, 'jug_01', 2.7, 0.36, 3.4, 1, 1.3);
    srch(
      B,
      'ap_mail',
      'Reach through the letter slot',
      0.3,
      1.4,
      3.5,
      'Forty years of final notices, and one small bottle somebody posted back.',
      { tonic: 1, cloth: 1 }
    );
    srch(
      B,
      'ap_win',
      'Look in at the window',
      2.4,
      1.6,
      3.5,
      'Jars, floor to ceiling. One of them moves over so it can see you better.',
      { sage: 2, glass: 2 }
    );
  });
  B.at(18.8, 0, -41, -PI / 2, () => {
    PW(B, 'yellowshop', 0, 0, 0, 0, 1);
    B.col(0.2, 3.4, -1, 2.4, 3.4, 2.9);
    B.col(0, 0.12, 0, 2.9, 0.12, 3.9);
    B.col(-2.7, 1.8, -0.6, 0.3, 1.8, 2.6, { sh: false });
    sign(B, 'Hats', 1.7, 0.62, 0.2, 5.75, 2.02, { bg: '#2a2030' });
    PW(B, 'wooden_display_shelves_01', 1.6, 0.24, 2.4, 0, 0.9);
    srch(B, 'ha_box', 'Open the hat box', 1.4, 1.1, 2.8, 'A very good hat, for a very small head.', {
      cloth: 3,
      coin: 5
    });
    srch(B, 'ha_sgn', 'Read the card in the window', -0.7, 1.6, 2.6, '"BACK AT 4:15."', {});
  });
  // water tower
  B.at(-42, 0, -14, 0, () => {
    PW(B, 'watertower', 0, 0, 0, 0, 1);
    for (const x of [-1, 1]) for (const z of [-1, 1]) B.col(x * 1.9, 4.4, z * 1.9, 0.2, 4.4, 0.2, {});
    B.col(0, 9.3, 0, 2.3, 0.2, 2.2);
    B.col(0, 11.6, 0, 1.75, 2.2, 1.75);
    SHADOWP.push({ k: 'tower', tip: new V3(...B.w(0, 14.6, 0)) });
  });
  // windmill
  B.at(56, 0, -30, 0, () => {
    for (const x of [-1, 1])
      for (const z of [-1, 1])
        B.box('wood', 0.16, 11.4, 0.16, x * 0.95, 5.6, z * 0.95, 0x8a7a68, {
          col: false,
          rz: x * 0.13,
          rx: -z * 0.13
        });
    for (let i = 0; i < 5; i++) {
      const w = 3 - i * 0.52;
      for (const s of [-1, 1]) {
        B.box('wood', w, 0.09, 0.07, 0, 1.4 + i * 2, (s * w) / 2, 0x8a7a68, { col: false });
        B.box('wood', 0.07, 0.09, w, (s * w) / 2, 1.4 + i * 2, 0, 0x8a7a68, { col: false });
      }
    }
    B.col(0, 5.5, 0, 1, 5.5, 1);
    const g = new T.Group();
    g.position.set(...B.w(0, 11.4, 0.5));
    for (let i = 0; i < 14; i++) {
      const m = new T.Mesh(new T.BoxGeometry(0.42, 1.9, 0.03).translate(0, 1.35, 0), MAT.iron2);
      m.rotation.set(0, 0, (i * TAU) / 14);
      const q = new T.Group();
      q.rotation.z = (i * TAU) / 14;
      m.rotation.set(0, 0.45, 0);
      q.add(m);
      m.castShadow = true;
      g.add(q);
    }
    scene.add(g);
    SPIN.push(g);
    SHADOWP.push({ k: 'mill', tip: new V3(...B.w(0, 11.4, 0)) });
  });
  // well, troughs, posts, clutter
  B.cyl('rock', 1.1, 1.2, 0.9, 3, 0.45, -34, 0x9a8d80, { seg: 20, col: 1, uv: [4, 1] });
  B.cyl('plain', 0.9, 0.9, 0.02, 3, 0.905, -34, 0x060505, { seg: 20 });
  for (const s of [-1, 1]) B.box('wood', 0.14, 2.4, 0.14, 3 + s * 1.1, 1.3, -34, 0x7a5a40, {});
  B.box('wood', 2.8, 0.12, 1.4, 3, 2.5, -34, 0x6a5548, { rot: 1 });
  B.cyl('wood', 0.09, 0.09, 2.2, 3, 1.9, -34, 0x6a4428, { rz: PI / 2 });
  for (const [x, z] of [
    [-10, 14],
    [10.4, -2],
    [-10, -20],
    [10, 17]
  ]) {
    B.box('wood', 0.5, 0.5, 2, x, 0.3, z, 0x8a6a4c, {});
    B.box('wood', 0.12, 1.1, 0.12, x, 0.5, z + 2, 0x8a6a4c, { col: false });
    B.box('wood', 0.12, 1.1, 0.12, x, 0.5, z + 4, 0x8a6a4c, { col: false });
    B.box('wood', 0.1, 0.1, 2.3, x, 1.02, z + 3, 0x8a6a4c, { col: false });
  }
  for (const [x, z] of [
    [-11.4, 31],
    [-11.6, 30.2],
    [11.5, 13.5],
    [12, -16],
    [-12, -3],
    [27, 2],
    [-27, 14],
    [-27, 15]
  ])
    F.barrel(B, x, 0, z);
  [
    [-29, 30, 1],
    [29, 18, 0],
    [-28, -8, 0],
    [28, -30, 1],
    [-30, -30, 0]
  ].forEach(([x, z, t], i) => mkBox(B, 'crate', x, 0, z, i, { tier: t }));
  const wagon = (x, z, a) =>
    B.at(x, 0, z, a, () => {
      B.box('wood', 1.8, 0.12, 3.6, 0, 1, 0, 0x9a7a56, {});
      for (const s of [-1, 1]) {
        B.box('wood', 0.08, 0.55, 3.6, s * 0.9, 1.3, 0, 0x8a6a4c, { col: false, rot: 1 });
        for (const q of [-1.2, 1.2]) {
          B.geo('wood', new T.TorusGeometry(0.62, 0.06, 8, 24), s * 1.05, 0.62, q, 0x6a4e38, { ry: PI / 2 });
          for (let i = 0; i < 4; i++)
            B.box('wood', 0.05, 1.2, 0.05, s * 1.05, 0.62, q, 0x6a4e38, { col: false, rx: (i * PI) / 4 });
        }
      }
      B.box('wood', 0.1, 0.1, 2.4, 0, 0.7, 2.8, 0x6a4e38, { col: false, rx: -0.2 });
    });
  B.wagon = wagon;
  B.at(9.2, 0, 56, 0.5, () => {
    PW(B, 'cwagon', 0, -0.03, 1, 0, 1);
    B.col(0, 1.3, 0, 0.95, 1.3, 1.9);
  });
  wagon(8, 38, 0.4);
  wagon(-34, 4, 1.2);
  sign(B, 'Welcome to Vesper', 5, 1.1, -7, 3.4, 72, {});
  for (const s of [-1, 1]) B.box('wood', 0.2, 4, 0.2, -7 + s * 2.4, 2, 71.9, 0x7a5a40, {});
  sign(B, 'pop. 212  211  0', 3.4, 0.5, -7, 2.55, 72, { bg: '#5b4634' });
  B.done();
  return wagon;
}
function nailGeo() {
  return new T.LatheGeometry(
    [
      [0, 0],
      [0.04, 0],
      [0.5, 6],
      [0.62, 8],
      [0.62, 12.2],
      [1.5, 12.5],
      [1.65, 13],
      [1.4, 13.6],
      [0.6, 13.9],
      [0, 13.9]
    ].map(p => new T.Vector2(p[0], p[1])),
    6
  );
}
const NAILS = [];
function mkNail(i, k, ox = 0, oz = 0) {
  const s = SITES[k],
    x = s.x + ox,
    z = s.z + oz,
    g = new T.Group();
  const m = new T.Mesh(
    nailGeo(),
    new T.MeshStandardMaterial({
      color: 0x1c1a1e,
      metalness: 0.85,
      roughness: 0.38,
      envMapIntensity: 1.2,
      flatShading: true
    })
  );
  m.castShadow = m.receiveShadow = true;
  g.add(m);
  const v = new T.Mesh(new T.TorusGeometry(0.7, 0.07, 6, 6), MAT.glow);
  v.rotation.x = PI / 2;
  v.position.y = 8.2;
  g.add(v);
  const v2 = v.clone();
  v2.position.y = 11.8;
  g.add(v2);
  g.position.set(x, s.h - 3, z);
  scene.add(g);
  const c = addCol(x, s.h + 5, z, 0.55, 6, 0.55, 0.3);
  const n = { i, k, g, x, z, y0: s.h - 3, out: false, t: 0, c, name: s.name };
  NAILS.push(n);
  USE.push({
    x,
    y: s.h + 1.2,
    z,
    r: 3.4,
    pr: 3,
    hold: 2.6,
    label: () =>
      n.out || SUN.lock
        ? null
        : n.ready
          ? 'Hold to pull the nail'
          : 'The nail will not move while its keeper lives',
    use() {
      if (n.ready) pullNail(n);
    }
  });
}
function outer(wagon) {
  let B;
  // RAIL
  B = new Batch();
  {
    const s = SITES.rail;
    B.x = s.x;
    B.y = s.h;
    B.z = s.z;
    const pg = (id, x, y, z) => mkPage(id, ...B.w(x, y, z));
    for (let i = -46; i < 60; i++) {
      B.box('wood', 2.6, 0.14, 0.28, 0, 0.0, i * 0.9, 0x6a5548, { col: false, rot: 1 });
    }
    for (const q of [-0.75, 0.75]) B.box('iron', 0.09, 0.14, 95, q, 0.12, 6, 0x8a7a6c, { col: false });
    const car = (x, y, z, a, o = {}) =>
      B.at(x, y, z, a, () => {
        const c = o.c || 0x8d4632;
        B.box('iron', 2.7, 0.25, 9, 0, 0.95, 0, 0x4a4440, {});
        wall(B, 'z', -1.35, -4.5, 4.5, 1.08, 2.6, [{ p: 0, w: 2.2, b: 2.3 }], c, [0, 0]);
        wall(B, 'z', 1.35, -4.5, 4.5, 1.08, 2.6, o.shut ? [] : [{ p: 0, w: 2.2, b: 2.3 }], c, [0, 0]);
        wall(B, 'x', -4.5, -1.35, 1.35, 1.08, 2.6, [], c, [0, 0]);
        wall(B, 'x', 4.5, -1.35, 1.35, 1.08, 2.6, [], c, [0, 0]);
        B.box('wood', 3, 0.14, 9.3, 0, 3.72, 0, 0x5d4a40, {});
        B.box('wood', 0.5, 0.1, 9.3, 0, 3.84, 0, 0x6d5a50, { col: false });
        for (const q of [-3.2, -2.2, 2.2, 3.2])
          for (const s of [-1, 1])
            B.cyl('iron', 0.45, 0.45, 0.14, s * 0.78, 0.5, q, 0x5a5048, { rz: PI / 2, seg: 18 });
        for (const s of [-1, 1]) B.box('wood', 0.5, 0.1, 1.4, -1.75 + 0 * s, 0.5 + 0.0, 0, 0x8a6a4c, {});
        B.box('wood', 0.5, 0.5, 1.4, -1.9, 0.25, 0, 0x8a6a4c, {});
        o.f && o.f();
      });
    car(0, 0.1, -14, 0, {
      f() {
        mkBox(B, 'crate', 0.2, 1.08, -3.5, 0, { dim: 0.9 });
        mkBox(B, 'crate', -0.3, 1.08, 3.6, 0.3, { tier: 1, dim: 0.9 });
      }
    });
    car(0, 0.1, -24.5, 0, {
      c: 0x5a6a5c,
      f() {
        mkBox(B, 'chest', 0, 1.08, 3.6, PI, { tier: 2, dim: 0.9 });
        pg('conductor', 0.3, 1.1, -2);
      }
    });
    car(7, 0, -6, 1.1, {
      c: 0x7a5a3c,
      f() {
        mkBox(B, 'crate', 0.4, 1.08, -3.4, 0, { dim: 0.9 });
      }
    });
    PW(B, 'wcrane', 2.7, 0.02, -5, PI / 2, 1);
    B.col(3.7, 2.3, -5, 0.34, 2.3, 0.34);
    B.at(0, 0.16, 0, 0, () => {
      PW(B, 'loco', 0, 0, 0, 0, 1);
      B.col(0, 1.6, 4.2, 0.95, 1.6, 2.9);
      B.col(0, 1.9, -0.4, 1.3, 1.9, 1.7);
      B.col(0, 1.35, -4.7, 1.25, 1.2, 2.6);
      B.geo('glow', SPH, 0, 2.72, 5.75, 0xffffff, { s: 0.1 });
    });
    // freight that never got where it was going
    const box = (x, y, z, a, rz = 0) =>
      B.at(x, y, z, a, () => {
        PW(B, 'boxcar', 0, 1.02, 0, 0, 1, { rz });
        B.box('iron', 2.3, 0.2, 9.2, 0, 0.92, 0, 0x3a3430, { col: false, rz });
        if (!rz)
          for (const q of [-3.3, -2.4, 2.4, 3.3])
            for (const s of [-1, 1]) {
              B.cyl('iron', 0.42, 0.42, 0.13, s * 0.78, 0.45, q, 0x4a423c, { rz: PI / 2, seg: 20 });
              B.cyl('iron', 0.1, 0.1, 0.2, s * 0.8, 0.45, q, 0x6a5a4c, { rz: PI / 2, seg: 12 });
            }
        B.col(0, 2.1, 0, 1.25, 1.65, 4.75);
      });
    box(0, 0.1, 20, 0);
    box(0, 0.1, 30.4, 0);
    box(-9.4, -0.5, 19, 0.55, 0.12);
    box(9.6, -0.35, -19, -1.25, -0.07);
    B.at(-17, 0, -6, PI / 2, () =>
      house(B, {
        w: 13,
        d: 8,
        h: 3.6,
        gable: 2,
        name: 'x',
        col: 0xb0906c,
        porch: 1,
        fw: [-4, -2, 2, 4],
        sw: [0],
        bd: 1,
        lin: { m: 'paper', c: 0xb0b0a0, w: 0x5a4a3a, ws: 1.1, uv: 0.45 },
        fill(y) {
          ROOM.rail(B, y);
          mkBox(B, 'safe', 5.4, y, -3.2, 0, { tier: 1, dim: 0.9 });
          mkBox(B, 'drawer', -5.5, y, -3.4, 0, { dim: 0.9 });
          pg('ruth2', -3, y + 1.07, -1.4);
        }
      })
    );
    // the water tower is made of pieces, in 9tower: here only what is solid, the tank first and then the legs
    TWR.col.push(B.col(-15, 5.4, 14, 1.75, 1.7, 1.75, { wood: true }));
    for (const [x, z] of [
      [1, 1],
      [1, -1],
      [-1, -1],
      [-1, 1]
    ])
      TWR.col.push(B.col(-15 + x * 1.4, 1.85, 14 + z * 1.4, 0.14, 1.85, 0.14, { wood: true }));
    for (const [x, z] of [
      [9, 8],
      [10, 9],
      [-12, -17],
      [5, -20]
    ])
      F.barrel(B, x, 0, z);
    for (let i = 0; i < 7; i++)
      B.box('rock', 1.6 + hsh(i, 1), 1.2 + hsh(i, 2), 1.4, 14 + hsh(i, 3) * 7, 0.5, -18 + i * 5.5, 0x55504c, {
        ry: i
      });
    mkBox(B, 'crate', 12, 0, 14, 0.5, { tier: 1 });
    mkNail(0, 'rail', 14, 22);
  }
  B.done();
  // GLASS
  B = new Batch();
  {
    const s = SITES.glass;
    B.x = s.x;
    B.y = s.h;
    B.z = s.z;
    const pg = (id, x, y, z) => mkPage(id, ...B.w(x, y, z));
    B.cyl('adobe', 2.6, 4, 13, 0, 6.5, 0, 0xc9ab8a, { seg: 28 });
    B.col(0, 6.5, 0, 2.7, 6.5, 2.7);
    B.cyl('gold', 3.4, 3, 0.5, 0, 13.2, 0, 0xffffff, { seg: 28 });
    B.geo('mirror', new T.IcosahedronGeometry(1.7, 1), 0, 15.4, 0, 0xffe0a0);
    for (let i = 0; i < 6; i++)
      B.box(
        'gold',
        0.14,
        3,
        0.14,
        Math.cos((i * TAU) / 6) * 2.2,
        14.6,
        Math.sin((i * TAU) / 6) * 2.2,
        0xffffff,
        { col: false }
      );
    for (let r = 0; r < 3; r++)
      for (let i = 0; i < 8 + r * 4; i++) {
        if (hsh(i, r) < 0.12) continue;
        const n = 8 + r * 4,
          a = (i / n) * TAU + r * 0.3,
          d = 15 + r * 11,
          x = Math.cos(a) * d,
          z = Math.sin(a) * d;
        B.at(x, 0, z, Math.atan2(-x, -z), () => {
          B.cyl('iron', 0.09, 0.14, 1.6, 0, 0.8, 0, 0x6a5a4c);
          for (const s of [-1, 1]) {
            B.box('gold', 0.09, 2.1, 0.1, s * 1.26, 2.21, 0, 0xffffff, { rx: -0.25, col: false });
            B.box('gold', 2.6, 0.09, 0.1, 0, 2.21 + s * 0.99, -s * 0.25, 0xffffff, { rx: -0.25, col: false });
          }
          if (hsh(i, r + 7) < 0.78)
            B.box('mirror', 2.46, 1.96, 0.05, 0, 2.21, 0, 0xffffff, { rx: -0.25, col: false });
          else
            for (let q = 0; q < 5; q++)
              B.box(
                'mirror',
                0.5 + hsh(q, i) * 0.5,
                0.6,
                0.03,
                -1 + q * 0.5,
                0.1 + hsh(q, r),
                0.5 + hsh(i, q) * 0.8,
                0xffffff,
                { rx: -1.2, ry: q, col: false }
              );
          B.col(0, 2.1, 0, 1.25, 1.05, 0.2);
        });
      }
    B.at(-22, 0, -32, 0.6, () =>
      house(B, {
        w: 9,
        d: 7,
        h: 3.2,
        gable: 1.6,
        m: 'adobe',
        col: 0xc7a684,
        fw: [-2.6, 2.6],
        sw: [0],
        lin: { m: 'stone', c: 0xd0c0a8, w: 0x6a5a48, ws: 0, uv: 0.45 },
        fill(y) {
          ROOM.glass(B, y);
          mkBox(B, 'chest', -3.4, y, -0.4, PI / 2, { tier: 2, dim: 0.9 });
          mkBox(B, 'drawer', 3.7, y, -2.9, 0, { dim: 0.9 });
          pg('glazier', 2.6, y + 1.07, -2.4);
        }
      })
    );
    mkBox(B, 'crate', 24, 0, 20, 0.3, { tier: 1 });
    mkBox(B, 'crate', -26, 0, 14, 1, { tier: 0 });
    mkNail(1, 'glass', 4, 34);
  }
  B.done();
  // BONE
  B = new Batch();
  {
    const s = SITES.bone;
    B.x = s.x;
    B.y = s.h;
    B.z = s.z;
    const pg = (id, x, y, z) => mkPage(id, ...B.w(x, y, z));
    for (let i = 0; i < 9; i++) {
      const z = -30 + i * 7,
        R0 = 5.5 + 4.5 * Math.sin(((i + 1) / 10) * PI);
      for (const sd of [-1, 1]) {
        const pts = [];
        for (let k = 0; k <= 10; k++) {
          const t = (k / 10) * PI * 0.62;
          pts.push(
            new V3(
              sd * (R0 * Math.sin(t + 0.0) * 1.25),
              R0 * 1.25 * (1 - Math.cos(t)) * -1 + R0 * 1.9,
              Math.sin(k * 0.4) * 0.8
            )
          );
        }
        const cu = new T.CatmullRomCurve3(pts),
          g = new T.TubeGeometry(cu, 22, 0.42, 9);
        const p = g.attributes.position,
          q = new V3();
        for (let a = 0; a <= 22; a++) {
          const c = cu.getPointAt(a / 22),
            f = 1.25 - 0.95 * Math.pow(a / 22, 2);
          for (let b = 0; b <= 9; b++) {
            const n = a * 10 + b;
            q.fromBufferAttribute(p, n).sub(c).multiplyScalar(f).add(c);
            p.setXYZ(n, q.x, q.y, q.z);
          }
        }
        g.computeVertexNormals();
        if (!(i === 4 && sd > 0)) B.geo('bone', g, 0, 0, z, 0xe8dcc0, { uv: [6, 1] });
        for (let k = 0; k < 8; k++) {
          const c = cu.getPointAt((k + 0.5) / 8);
          B.col(c.x, c.y, z + c.z, 0.42, R0 * 0.2, 0.42);
        }
      }
      B.geo('bone', SPH, 0, R0 * 1.9, z, 0xe0d2b4, { sx: 1.1, sy: 0.95, sz: 2.4 });
      B.col(0, R0 * 1.9, z, 0.9, 0.8, 2.2);
      B.geo('bone', new T.ConeGeometry(0.5, 2.6, 8), 0, R0 * 1.9 + 1.7, z, 0xe0d2b4);
    }
    B.geo('bone', SPH, 0, 3, -41, 0xe8dcc0, { sx: 4.6, sy: 3.4, sz: 6 });
    B.col(0, 2.4, -41, 3.6, 2.6, 5);
    for (const sd of [-1, 1]) {
      B.geo('plain', SPH, sd * 3.5, 3.8, -43.4, 0x0a0806, { sx: 1.3, sy: 1.2, sz: 1.5 });
      B.geo('bone', new T.ConeGeometry(0.6, 5, 10), sd * 3.8, 5.6, -39, 0xe0d2b4, { rz: -sd * 0.9 });
    }
    for (let i = 0; i < 9; i++)
      B.geo('bone', new T.ConeGeometry(0.24, 1.5, 8), -2.8 + i * 0.7, 0.9, -46, 0xefe4cb, { rx: PI + 0.2 });
    B.at(-23, 0, 14, PI / 2, () =>
      house(B, {
        w: 8,
        d: 6.5,
        h: 3,
        gable: 1.6,
        col: 0x9a8064,
        fw: [2.4],
        door: -1,
        sw: [0],
        bd: 1,
        lin: { m: 'siding', c: 0xb8a488, w: 0x6a5a48, ws: 0, uv: 0.45 },
        fill(y) {
          ROOM.bone(B, y);
          mkBox(B, 'chest', 3.2, y, 0.2, -PI / 2, { tier: 2, dim: 0.9 });
          pg('digger', 1.1, y + 1.12, -2.2);
        }
      })
    );
    for (const [x, z] of [
      [20, -8],
      [21, -7],
      [-20, -10]
    ])
      F.barrel(B, x, 0, z);
    mkBox(B, 'crate', 19, 0, 12, 0.4, { tier: 1 });
    mkNail(2, 'bone', 0, 33);
  }
  B.done();
  // SPIRE
  B = new Batch();
  {
    const s = SITES.spire;
    B.x = s.x;
    B.y = s.h;
    B.z = s.z;
    for (let i = 0; i < 4; i++) {
      const a = PI / 4 + (i * PI) / 2,
        x = Math.cos(a) * 22,
        z = Math.sin(a) * 22;
      B.box('rock', 4.4, 0.8, 4.4, x, 0.4, z, 0x5a5058, {});
      B.geo('rock', cylG(1.05, 1.75, 15, 4), x, 8, z, 0x4a434c, { ry: PI / 4, uv: [3, 6] });
      B.col(x, 8, z, 1.15, 7.5, 1.15);
      B.geo('gold', new T.ConeGeometry(1.5, 1.9, 4), x, 16.4, z, 0xffffff, { ry: PI / 4 });
    }
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * TAU;
      B.box(
        'rock',
        3 + hsh(i, 1) * 3,
        1 + hsh(i, 2) * 3.4,
        2.4,
        Math.cos(a) * (40 + hsh(i, 4) * 4),
        1,
        Math.sin(a) * (40 + hsh(i, 4) * 4),
        0x6a5a56,
        { ry: -a + hsh(i, 3) }
      );
    }
    B.cyl('rock', 14, 15, 0.5, 0, 0.1, 0, 0x6a5c58, { seg: 40, uv: [8, 8] });
    B.col(0, 0.1, 0, 11, 0.25, 11, { sh: false });
    for (const q of [-1, 1])
      (PW(B, 'gothic_statue', q * 7, 0.35, 8, 0, 1.6), B.col(q * 7, 1.6, 8, 0.9, 1.4, 0.9));
    // Wren's bed, at the foot of the great nail
    PW(B, 'wren', 0, 0.35, 6.6, 0, 1);
    B.col(0, 0.75, 6.6, 0.55, 0.4, 1);
    for (let i = 0; i < 14; i++)
      F.lantern(B, Math.cos((i * TAU) / 14) * 9.5, 0.35, Math.sin((i * TAU) / 14) * 9.5);
    const g = nailGeo();
    g.scale(4.6, 6.4, 4.6);
    const m = new T.Mesh(
      g,
      new T.MeshStandardMaterial({
        color: 0x17151a,
        metalness: 0.85,
        roughness: 0.36,
        envMapIntensity: 1.25,
        flatShading: true
      })
    );
    m.position.set(s.x, s.h - 14, s.z);
    m.castShadow = m.receiveShadow = true;
    scene.add(m);
    WORLD.spire = m;
    B.col(0, 10, 0, 1.9, 12, 1.9);
    B.col(0, 40, 0, 2.8, 20, 2.8, { so: false });
    B.col(0, 72, 0, 6, 3, 6, { so: false });
  }
  B.done();
  // small sites
  B = new Batch();
  {
    const s = SITES.farm;
    B.x = s.x;
    B.y = s.h;
    B.z = s.z;
    const pg = (id, x, y, z) => mkPage(id, ...B.w(x, y, z));
    B.at(0, 0, -4, 0.3, () =>
      house(B, {
        w: 9,
        d: 7,
        h: 3,
        gable: 2.2,
        col: 0xa98f70,
        porch: 1,
        fw: [-3, 3],
        sw: [0],
        lin: { m: 'paper', c: 0xc8bc98, w: 0x7a6248, ws: 0.95, uv: 0.45 },
        fill(y) {
          ROOM.farm(B, y);
          mkBox(B, 'chest', 3.4, y, -2.7, 0, { tier: 1, dim: 0.9 });
          pg('anselm', 1, y + 0.86, 0.2);
        }
      })
    );
    B.at(13, 0, 6, -1, () => {
      house(B, {
        w: 8,
        d: 9,
        h: 3.6,
        gable: 3,
        col: 0x8d4632,
        fw: [],
        sw: [],
        door: 0,
        fill(y) {
          ROOM.barn(B, y);
          mkBox(B, 'crate', 2.6, y, -3, 0.2, { dim: 0.9 });
          mkBox(B, 'crate', 2.6, y, 3.4, 0.5, { tier: 1, dim: 0.9 });
        }
      });
    });
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * TAU;
      if (i % 7 < 5) {
        B.box('wood', 0.14, 1.2, 0.14, Math.cos(a) * 20, 0.5, Math.sin(a) * 20, 0x8a7a68, { col: false });
        B.box('wood', 5.6, 0.1, 0.07, Math.cos(a + 0.14) * 20, 0.8, Math.sin(a + 0.14) * 20, 0x8a7a68, {
          col: false,
          ry: -a - 0.14 + PI / 2,
          rz: 0.05
        });
      }
    }
  }
  {
    const s = SITES.wagon;
    B.x = s.x;
    B.y = s.h;
    B.z = s.z;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU;
      B.at(Math.cos(a) * 11, 0, Math.sin(a) * 11, -a + (hsh(i, 4) - 0.5) * 0.3, () => {
        PW(B, 'cwagon', 0, i === 4 ? -0.42 : -0.04, 1, 0, 1, { rz: i === 4 ? 0.2 : 0 });
        B.col(0, 1.3, 0, 0.95, 1.3, 1.9);
        if (i % 2) F.barrel(B, 1.6, 0, -1.4);
        else PW(B, 'wooden_crate_01', 1.5, 0, 1.2, i, 1.1);
      });
    }
    PW(B, 'stone_fire_pit', 0, -0.03, 0, 0.4, 1);
    B.geo('glow', SPH, 0, 0.15, 0, 0xffffff, { sx: 0.4, sy: 0.12, sz: 0.4 });
    mkBox(B, 'chest', 2, 0, 2, 0.7, { tier: 2 });
    mkBox(B, 'crate', -3, 0, 3, 0.7, {});
    mkPage('wagons', ...B.w(-1.2, 0.02, -1.6));
  }
  {
    const s = SITES.gallow;
    B.x = s.x;
    B.y = s.h;
    B.z = s.z;
    B.box('wood', 7, 0.25, 5, 0, 2, 0, 0x8a6a4c, { rot: 1 });
    for (const x of [-1, 1])
      for (const z of [-1, 1]) B.box('wood', 0.3, 2, 0.3, x * 3.2, 1, z * 2.2, 0x7a5a40, {});
    for (const x of [-2.6, 2.6]) B.box('wood', 0.26, 4, 0.26, x, 4, 0, 0x7a5a40, {});
    B.box('wood', 6, 0.26, 0.26, 0, 5.9, 0, 0x7a5a40, { rot: 1 });
    for (let i = 0; i < 8; i++)
      B.box('wood', 1.4, 0.26, 0.4, -2.6, 0.13 + i * 0.26, 5.3 - i * 0.36, 0x9a7a56, {});
    for (let i = 0; i < 3; i++) {
      B.cyl('gold', 0.02, 0.02, 1.2, -1.6 + i * 1.6, 5.2, 0, 0xffffff);
      B.geo('gold', new T.TorusGeometry(0.32, 0.05, 8, 24), -1.6 + i * 1.6, 4.3, 0, 0xffffff);
      for (let k = 0; k < 8; k++)
        B.box(
          'gold',
          0.03,
          0.2,
          0.03,
          -1.6 + i * 1.6 + Math.cos((k * PI) / 4) * 0.45,
          4.3 + Math.sin((k * PI) / 4) * 0.45,
          0,
          0xffffff,
          { col: false, rz: (k * PI) / 4 + PI / 2 }
        );
    }
    mkBox(B, 'chest', 1.6, 2.12, -1.4, 0.2, { tier: 2 });
    mkPage('heretic', ...B.w(-0.8, 2.13, 0.6));
  }
  {
    const s = SITES.well;
    B.x = s.x;
    B.y = s.h;
    B.z = s.z;
    B.cyl('rock', 6.5, 7, 0.7, 0, 0.2, 0, 0xa89a88, { seg: 40, uv: [10, 1] });
    B.col(0, 0.2, 0, 5, 0.35, 5, { sh: false });
    B.cyl('plain', 5.6, 5.6, 0.02, 0, 0.57, 0, 0x5d4632, { seg: 40 });
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU,
        h = i % 3 === 1 ? 2 : 5;
      B.cyl('rock', 0.42, 0.5, h, Math.cos(a) * 9, h / 2, Math.sin(a) * 9, 0xb8a994, { seg: 16, col: 1 });
      if (h > 3)
        B.box('rock', 1.3, 0.35, 1.3, Math.cos(a) * 9, h + 0.15, Math.sin(a) * 9, 0xb8a994, { ry: -a });
    }
    B.geo('rock', cylG(0.5, 0.9, 9, 4), 0, 5, 0, 0x7a6d68, { ry: PI / 4, uv: [2, 5] });
    B.col(0, 5, 0, 0.6, 4.5, 0.6);
    B.geo('gold', new T.ConeGeometry(0.7, 1, 4), 0, 10, 0, 0xffffff, { ry: PI / 4 });
    SHADOWP.push({ k: 'baptist', tip: new V3(...B.w(0, 10.2, 0)) });
    mkBox(B, 'chest', 6, 0, -11, -0.4, { tier: 1 });
    mkPage('baptist', ...B.w(1.6, 0.6, 1.4));
  }
  B.done();
}
/* ---------- terrain, plants, far mesas ---------- */
const WORLD = {};
function terrain() {
  const n = TN + 1,
    p = new Float32Array(n * n * 3),
    u = new Float32Array(n * n * 2),
    c = new Float32Array(n * n * 3),
    spl = new Float32Array(n * n * 2),
    spm = new Float32Array(n * n * 4),
    ix = new Uint32Array(TN * TN * 6);
  const cA = C(0xe0a060),
    cB = C(0xc98048),
    cR = C(0xb98a62),
    cD = C(0xa0603c),
    k = new T.Color();
  for (let j = 0, q = 0; j < n; j++)
    for (let i = 0; i < n; i++, q++) {
      const x = i * TC - TS / 2,
        z = j * TC - TS / 2;
      p.set([x, HG[q], z], q * 3);
      u.set([x / 5, z / 5], q * 2);
      const rd = roadD(x, z)[0],
        sl = Math.hypot(H(x + 2, z) - H(x - 2, z), H(x, z + 2) - H(x, z - 2));
      let dw = ss(8, 2, rd) * 0.85;
      for (const S of SL)
        dw = Math.max(
          dw,
          ss(S.r + 14, S.r * 0.55, Math.hypot(x - S.x, z - S.z)) * (S === SITES.town ? 0.8 : 0.6)
        );
      spl.set([dw, ss(2.5, 4.0, sl)], q * 2);
      {
        const g1 = grad(x, z, 1.6),
          g4 = Math.max(grad(x, z, 5), grad(x, z, 9) * 0.9),
          [ad, , aw] = arrD(x, z);
        let gr = Math.max(ss(aw + 9, aw - 1, ad) * 0.85, ss(0.45, 0.85, g4) * ss(1.5, 0.7, g1)),
          sb = 0,
          md = 0;
        for (const m of MESA) {
          const c = Math.cos(m.r),
            s = Math.sin(m.r),
            X = x - m.x,
            Z = z - m.z,
            e = Math.hypot((X * c - Z * s) / m.a, (X * s + Z * c) / m.b);
          sb = Math.max(sb, ss(1.35, 0.95, e));
        }
        for (const m of SL) if (m.k) sb = Math.max(sb, ss(m.r + 9, m.r, Math.hypot(x - m.x, z - m.z)));
        {
          const o = SITES.oasis,
            d = Math.hypot(x - o.x, z - o.z);
          md = ss(17, 11.5, d);
        }
        const st = gMask(x, z) * gFree(x, z);
        gr *= 1 - sb * 0.8;
        const rk = 1 - ss(6, 2.5, rd) * 0.7;
        spm.set([gr * rk, sb * rk * 0.9, st * (1 - md) * (1 - gr * 0.6) * 0.85, md], q * 4);
      }
      k.setRGB(0.8, 0.715, 0.6).multiplyScalar(0.92 + 0.2 * fbm(x * 0.02, z * 0.02, 3, 0, 5));
      {
        const g = gMask(x, z) * gFree(x, z);
        k.r *= lerp(1, 0.8, g);
        k.g *= lerp(1, 0.74, g);
        k.b *= lerp(1, 0.56, g);
      }
      c.set([k.r, k.g, k.b], q * 3);
    }
  for (let j = 0, q = 0; j < TN; j++)
    for (let i = 0; i < TN; i++) {
      const a = j * n + i;
      ix[q++] = a;
      ix[q++] = a + n;
      ix[q++] = a + 1;
      ix[q++] = a + 1;
      ix[q++] = a + n;
      ix[q++] = a + n + 1;
    }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(p, 3));
  g.setAttribute('uv', new T.BufferAttribute(u, 2));
  g.setAttribute('color', new T.BufferAttribute(c, 3));
  g.setAttribute('spl', new T.BufferAttribute(spl, 2));
  g.setAttribute('spm', new T.BufferAttribute(spm, 4));
  g.setIndex(new T.BufferAttribute(ix, 1));
  g.computeVertexNormals();
  const Q = 8,
    S_ = TN / Q;
  for (let J = 0; J < Q; J++)
    for (let I = 0; I < Q; I++) {
      const x = [];
      let lo = 1e9,
        hi = -1e9;
      for (let j = J * S_; j < (J + 1) * S_; j++)
        for (let i = I * S_; i < (I + 1) * S_; i++) {
          const a = j * n + i,
            h = HG[a];
          if (h < lo) lo = h;
          if (h > hi) hi = h;
          x.push(a, a + n, a + 1, a + 1, a + n, a + n + 1);
        }
      const G = new T.BufferGeometry();
      for (const k in g.attributes) G.setAttribute(k, g.attributes[k]);
      G.setIndex(new T.BufferAttribute(new Uint32Array(x), 1));
      const w = (S_ * TC) / 2;
      G.boundingSphere = new T.Sphere(
        new V3((I + 0.5) * S_ * TC - TS / 2, (lo + hi) / 2, (J + 0.5) * S_ * TC - TS / 2),
        Math.hypot(w, w, (hi - lo) / 2) + 2
      );
      G.boundingBox = new T.Box3(
        new V3(I * S_ * TC - TS / 2, lo, J * S_ * TC - TS / 2),
        new V3((I + 1) * S_ * TC - TS / 2, hi, (J + 1) * S_ * TC - TS / 2)
      );
      const m = new T.Mesh(G, MAT.sand);
      m.receiveShadow = m.castShadow = true;
      scene.add(m);
    }
  range();
  // scatter
  const Rg = rng(911),
    free = (x, z, pad) =>
      roadD(x, z)[0] > 5 &&
      wayD(x, z) > 1 &&
      !SL.some(S => Math.hypot(x - S.x, z - S.z) < S.r * (S.r > 30 ? 0.95 : 0.8) + pad),
    slope = (x, z) => Math.abs(H(x + 1, z) - H(x - 1, z)) + Math.abs(H(x, z + 1) - H(x, z - 1));
  const sc = (n, f) => {
    for (let c = 0, t = 0; c < n && t < n * 12; t++) {
      const x = (Rg() - 0.5) * 690,
        z = (Rg() - 0.5) * 690;
      if (!free(x, z, 2)) continue;
      if (f(x, z)) c++;
    }
  };
  const BD = [
      'namaqualand_boulder_03',
      'namaqualand_boulder_04',
      'namaqualand_boulder_05',
      'namaqualand_boulder_06',
      'namaqualand_boulder_02'
    ],
    BR_ = [1.35, 1.15, 0.55, 0.5, 0.9],
    BH = [1.4, 1.8, 0.5, 0.62, 0.85],
    col = (x, y, z, r, h) => addCol(x, y + h / 2, z, r * 0.8, h / 2, r * 0.8, Rg() * 3);
  sc(52, (x, z) => {
    const k = Rg() < 0.5 ? 0 : 1,
      s = 1.1 + Rg() * 1.9,
      y = H(x, z);
    put(BD[k], x, y - 0.25 * s, z, Rg() * TAU, s);
    col(x, y - 0.25 * s, z, BR_[k] * s, BH[k] * s);
    for (let i = 0; i < 4; i++) {
      const a = Rg() * TAU,
        d = BR_[k] * s * (1 + Rg() * 0.9),
        X = x + Math.cos(a) * d,
        Z = z + Math.sin(a) * d,
        q = 2 + ((Rg() * 3) | 0),
        s2 = 0.5 + Rg() * 0.9;
      put(BD[q], X, H(X, Z) - 0.1 * s2, Z, Rg() * TAU, s2);
    }
    put('sand_rocks_small_01', x, y - 0.12, z, Rg() * TAU, 1.1 + Rg() * 0.4);
    return 1;
  });
  sc(120, (x, z) => {
    const k = 2 + ((Rg() * 3) | 0),
      s = 0.5 + Rg() * 1.3,
      y = H(x, z);
    put(BD[k], x, y - 0.12 * s, z, Rg() * TAU, s);
    if (s > 1.1) col(x, y - 0.1, z, BR_[k] * s, BH[k] * s);
    return 1;
  });
  sc(46, (x, z) => {
    if (slope(x, z) > 1) return 0;
    const s = 1.5 + Rg() * 1.5,
      y = H(x, z);
    put(Rg() < 0.6 ? 'quiver_tree_01' : 'quiver_tree_02', x, y - 0.05, z, Rg() * TAU, s);
    addCol(x, y + s * 0.8, z, 0.13 * s, s * 0.9, 0.13 * s);
    return 1;
  });
  sc(20, (x, z) => {
    put('dead_tree_trunk_02', x, H(x, z) - 0.08, z, Rg() * TAU, 0.9 + Rg() * 0.5);
    return 1;
  });
  const dry = () => new T.Color(1.5, 1.1, 0.62).multiplyScalar(0.7 + Rg() * 0.45);
  sc(LOWQ ? 80 : 400, (x, z) => {
    if (slope(x, z) > 1.6) return 0;
    for (let i = 0; i < 3; i++) {
      const X = x + (Rg() - 0.5) * 5,
        Z = z + (Rg() - 0.5) * 5;
      put('wild_rooibos_bush#' + ((Rg() * 3) | 0), X, H(X, Z) - 0.03, Z, Rg() * TAU, 0.9 + Rg() * 1.1, {
        c: dry()
      });
    }
    return 1;
  });
  sc(90, (x, z) => {
    if (slope(x, z) > 1.3) return 0;
    put(
      'searsia_burchellii#' + (1 + ((Rg() * 2) | 0)),
      x,
      H(x, z) - 0.05,
      z,
      Rg() * TAU,
      0.35 + Rg() * 0.35,
      { c: dry() }
    );
    return 1;
  });
  sc(110, (x, z) => {
    put('dry_branches_medium_01#' + ((Rg() * 3) | 0), x, H(x, z) + 0.06, z, Rg() * TAU, 1, {
      rx: PI / 2 - 0.1
    });
    return 1;
  });
  // weeds and stones along the streets and walls of the town
  for (let i = 0; i < 170; i++) {
    const a = Rg() * TAU,
      d = 14 + Rg() * 72,
      x = Math.cos(a) * d,
      z = Math.sin(a) * d;
    if ((Math.abs(x) < 8 && Math.abs(z) < 75) || rayCol(x, 20, z, 0, -1, 0, 17.6, 'so') >= 0) continue;
    Rg() < 0.72
      ? put('wild_rooibos_bush#' + ((Rg() * 3) | 0), x, 1.97, z, Rg() * TAU, 0.6 + Rg() * 0.9, { c: dry() })
      : put(BD[2 + ((Rg() * 3) | 0)], x, 1.95, z, Rg() * TAU, 0.2 + Rg() * 0.35);
  }
}
function smooth(g) {
  // weld normals of a non-indexed icosphere
  const P = g.attributes.position,
    N = g.attributes.normal,
    m = new Map(),
    k = i => `${P.getX(i).toFixed(3)},${P.getY(i).toFixed(3)},${P.getZ(i).toFixed(3)}`;
  for (let i = 0; i < P.count; i++) {
    const q = k(i),
      v = m.get(q) || [0, 0, 0];
    v[0] += N.getX(i);
    v[1] += N.getY(i);
    v[2] += N.getZ(i);
    m.set(q, v);
  }
  for (let i = 0; i < P.count; i++) {
    const v = m.get(k(i)),
      l = Math.hypot(...v) || 1;
    N.setXYZ(i, v[0] / l, v[1] / l, v[2] / l);
  }
  return g;
}
function cactus() {
  const B = new Batch(),
    L = (r, h) => {
      const g = new T.LatheGeometry(
          [...Array(9)].map((_, i) => {
            const t = i / 8;
            return new T.Vector2(
              t < 0.85
                ? r * (0.88 + 0.12 * Math.sin(t * 4))
                : r * Math.sqrt(Math.max(0, 1 - ((t - 0.85) / 0.15) ** 2)) * 0.94,
              t * h
            );
          }),
          28
        ),
        P = g.attributes.position;
      for (let i = 0; i < P.count; i++) {
        const x = P.getX(i),
          z = P.getZ(i),
          a = Math.atan2(z, x),
          f = 1 + 0.11 * Math.cos(a * 12);
        P.setX(i, x * f);
        P.setZ(i, z * f);
      }
      g.computeVertexNormals();
      return g;
    };
  B.geo('leaf', L(0.25, 3.3), 0, -0.1, 0, 0x587048);
  B.geo('leaf', L(0.16, 1.3), 0.72, 1.35, 0, 0x5f784c);
  B.geo('leaf', L(0.15, 0.6), 0.18, 1.25, 0, 0x5f784c, { rz: -PI / 2 + 0.15 });
  B.geo('leaf', L(0.15, 1), -0.62, 1.9, 0.1, 0x5f784c);
  B.geo('leaf', L(0.14, 0.5), -0.16, 1.85, 0.05, 0x5f784c, { rz: PI / 2 - 0.15 });
  const g = B.b.leaf,
    G = new T.BufferGeometry();
  G.setAttribute('position', new T.Float32BufferAttribute(g.p, 3));
  G.setAttribute('normal', new T.Float32BufferAttribute(g.n, 3));
  G.setAttribute('uv', new T.Float32BufferAttribute(g.u, 2));
  G.setAttribute('color', new T.Float32BufferAttribute(g.c, 3));
  G.setIndex(g.i);
  return G;
}
function tuft() {
  const p = [],
    n = [],
    c = [],
    ix = [],
    r = rng(3);
  for (let i = 0; i < 22; i++) {
    const a = r() * TAU,
      l = 0.4 + r() * 0.5,
      d = 0.12 + r() * 0.4,
      w = 0.012 + r() * 0.01,
      b = p.length / 3,
      x = Math.cos(a) * 0.08,
      z = Math.sin(a) * 0.08,
      ex = Math.cos(a) * d,
      ez = Math.sin(a) * d;
    const px = -Math.sin(a) * w,
      pz = Math.cos(a) * w;
    p.push(
      x - px,
      0,
      z - pz,
      x + px,
      0,
      z + pz,
      x + ex * 0.4 - px * 0.7,
      l * 0.65,
      z + ez * 0.4 - pz * 0.7,
      x + ex * 0.4 + px * 0.7,
      l * 0.65,
      z + ez * 0.4 + pz * 0.7,
      x + ex,
      l,
      z + ez
    );
    for (let k = 0; k < 5; k++) {
      n.push(Math.cos(a) * 0.3, 0.9, Math.sin(a) * 0.3);
      const s = k < 2 ? 0.45 : 1;
      c.push(s, s, s);
    }
    ix.push(b, b + 1, b + 2, b + 1, b + 3, b + 2, b + 2, b + 3, b + 4);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(n, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array((p.length / 3) * 2), 2));
  g.setIndex(ix);
  return g;
}
/* ---------- living props: chain to the sun, vultures, tumbleweeds ---------- */
const GHOSTPOS = {};
let chain,
  birds,
  weeds = [];
function props() {
  const l = new T.TorusGeometry(1.5, 0.32, 8, 18);
  l.scale(0.72, 1, 1);
  chain = new T.InstancedMesh(
    l,
    new T.MeshStandardMaterial({
      color: 0xd9a040,
      metalness: 1,
      roughness: 0.3,
      emissive: 0xff9a30,
      emissiveIntensity: 0.35
    }),
    150
  );
  chain.frustumCulled = false;
  chain.castShadow = true;
  scene.add(chain);
  const bg = new T.BufferGeometry();
  bg.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      [
        0, 0, -0.7, 0.25, 0, 0.3, -0.25, 0, 0.3, 0.15, 0, -0.3, 1.7, 0.35, 0.1, 0.15, 0, 0.25, -0.15, 0, -0.3,
        -0.15, 0, 0.25, -1.7, 0.35, 0.1
      ],
      3
    )
  );
  bg.computeVertexNormals();
  birds = new T.InstancedMesh(
    bg,
    new T.MeshStandardMaterial({ color: 0x15100d, side: T.DoubleSide, roughness: 1 }),
    48
  );
  birds.frustumCulled = false;
  birds.castShadow = true;
  scene.add(birds);
  const pts = [];
  const r = rng(8);
  for (let i = 0; i < 42; i++) {
    const a = new V3(r() - 0.5, r() - 0.5, r() - 0.5).normalize(),
      b = new V3(r() - 0.5, r() - 0.5, r() - 0.5).normalize(),
      c = new T.QuadraticBezierCurve3(
        a.multiplyScalar(0.5),
        new V3(r() - 0.5, r() - 0.5, r() - 0.5),
        b.multiplyScalar(0.5)
      );
    pts.push(new T.TubeGeometry(c, 6, 0.011, 4));
  }
  const B = new Batch();
  pts.forEach(g => B.geo('leaf', g, 0, 0, 0, 0xa07a48));
  const g = B.b.leaf,
    G = new T.BufferGeometry();
  G.setAttribute('position', new T.Float32BufferAttribute(g.p, 3));
  G.setAttribute('normal', new T.Float32BufferAttribute(g.n, 3));
  G.setAttribute('uv', new T.Float32BufferAttribute(g.u, 2));
  G.setAttribute('color', new T.Float32BufferAttribute(g.c, 3));
  G.setIndex(g.i);
  for (let i = 0; i < 7; i++) {
    const m = new T.Mesh(G, MAT.leaf);
    m.castShadow = true;
    m.scale.setScalar(0.8 + r() * 0.7);
    m.position.set(rand(-40, 40), 4, rand(-60, 60));
    m.userData = { vy: 0, s: rand(2, 4.5) };
    scene.add(m);
    weeds.push(m);
  }
}
const _m = new T.Matrix4(),
  _q = new T.Quaternion(),
  _s = new V3(1, 1, 1),
  _p = new V3(),
  _q2 = new T.Quaternion(),
  _e = new T.Euler();
function updProps(dt, t) {
  const s = SITES.spire;
  if (chain.visible) {
    const d = SUN.dir,
      by = s.h + 72;
    _q.setFromUnitVectors(new V3(0, 1, 0), d);
    for (let i = 0; i < 150; i++) {
      const k = i * 2.35 + Math.max(0, i - 40) * 1.6 * (i - 40) * 0.03;
      const sag = Math.sin(Math.min(1, i / 150) * PI) * -6 * (1 - Math.abs(d.y));
      _p.set(s.x + d.x * k, by + d.y * k + sag + Math.sin(t * 1.3 + i * 0.3) * 0.12, s.z + d.z * k);
      _q2.setFromAxisAngle(new V3(0, 1, 0), i % 2 ? PI / 2 : 0);
      const sc = 1 + Math.max(0, i - 40) * 0.035;
      _s.set(sc, sc, sc);
      _m.compose(_p, _q2.premultiply(_q), _s);
      chain.setMatrixAt(i, _m);
    }
    chain.instanceMatrix.needsUpdate = true;
  }
  let n = 0;
  const open = MOUNDS.filter(m => !m.done && !m.hid)
    .sort((a, b) => (a.x - P.p.x) ** 2 + (a.z - P.p.z) ** 2 - (b.x - P.p.x) ** 2 - (b.z - P.p.z) ** 2)
    .slice(0, 12);
  for (const m of open)
    for (let i = 0; i < 4; i++) {
      const a = t * 0.35 + i * 1.6 + m.x,
        r = 7 + i * 1.7;
      _p.set(m.x + Math.cos(a) * r, m.y + 31 + i * 2.6 + Math.sin(t * 0.5 + i) * 1.2, m.z + Math.sin(a) * r);
      _e.set(
        0,
        -a + PI,
        0.35 + Math.sin(t * 3 + i * 2) * 0.12 * (Math.sin(t * 0.4 + i) > 0.4 ? 3 : 1),
        'YXZ'
      );
      _q.setFromEuler(_e);
      _s.setScalar(1.2 * ss(20, 36, _p.distanceTo(cam.position)));
      _m.compose(_p, _q, _s);
      birds.setMatrixAt(n++, _m);
    }
  birds.count = n;
  birds.instanceMatrix.needsUpdate = true;
  birds.visible = SUN.night < 0.5;
  for (const g of SPIN) g.rotation.z += dt * (0.6 + 0.5 * Math.sin(t * 0.3));
  for (const w of weeds) {
    const u = w.userData;
    w.position.x += u.s * dt * (0.6 + 0.6 * Math.sin(t * 0.4 + u.s * 9));
    w.position.z += u.s * 0.3 * dt;
    const fl = H(w.position.x, w.position.z) + w.scale.x * 0.5;
    u.vy -= 12 * dt;
    w.position.y += u.vy * dt;
    if (w.position.y < fl) {
      w.position.y = fl;
      u.vy = rand(1, 4);
    }
    w.rotation.z -= u.s * dt * 1.6;
    w.rotation.x += dt * 0.6;
    if (Math.hypot(w.position.x - P.p.x, w.position.z - P.p.z) > 85) {
      w.position.set(P.p.x - rand(40, 75), 0, P.p.z + rand(-50, 40));
      w.position.y = H(w.position.x, w.position.z) + 1;
    }
  }
  for (const d of DOORS) {
    d.open = damp(d.open, d.t, 6, dt);
    d.g.rotation.y = d.base + d.open * 1.75;
  }
  for (const b of BOXES) {
    if (b.open && b.t < 1) {
      b.t = Math.min(1, b.t + dt * 2.4);
      const e = 1 - (1 - b.t) ** 3,
        l = b.lid,
        u = l.userData;
      if (u.sl);
      else if (u.sw) l.rotation.y = -e * 1.9;
      else if (u.cf) l.rotation.z = e * 1.9;
      else l.rotation.x = -e * 1.8;
    }
  }
}
