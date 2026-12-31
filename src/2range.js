/* ---------- the country beyond: eroded mesas, buttes and a far range, lit and shadowed by the sun you hold ---------- */
const RN = 1280,
  RC = 3,
  rU = { tH: { value: null }, sd: { value: new V3(0, 1, 0) }, cl: { value: 1 } };
function rangeH(d, x, z) {
  const u = clamp(x / RC + RN / 2, 0, RN - 1.01),
    v = clamp(z / RC + RN / 2, 0, RN - 1.01),
    i = u | 0,
    j = v | 0,
    a = u - i,
    b = v - j,
    k = j * RN + i;
  return (d[k] * (1 - a) + d[k + 1] * a) * (1 - b) + (d[k + RN] * (1 - a) + d[k + RN + 1] * a) * b;
}
function range() {
  const q = AS.range,
    n = RN * RN,
    h = new Int32Array(n),
    f = new Float32Array(n);
  for (let j = 0, k = 0; j < RN; j++)
    for (let i = 0; i < RN; i++, k++) {
      const z = (q[k] << 8) | q[n + k],
        e = z & 1 ? -((z + 1) >> 1) : z >> 1;
      h[k] = e + (i ? h[k - 1] : 0) + (j ? h[k - RN] : 0) - (i && j ? h[k - RN - 1] : 0);
      f[k] = h[k] * 0.1;
    }
  const hf = T.DataUtils.toHalfFloat,
    tx = new Uint16Array(n * 4);
  for (let j = 0, k = 0; j < RN; j++) {
    let ao = 0;
    for (let i = 0; i < RN; i++, k++) {
      ao = (ao + q[2 * n + k]) & 255;
      const a = i ? k - 1 : k,
        b = i < RN - 1 ? k + 1 : k,
        c = j ? k - RN : k,
        d = j < RN - 1 ? k + RN : k;
      tx[k * 4] = hf((f[b] - f[a]) / (2 * RC));
      tx[k * 4 + 1] = hf((f[d] - f[c]) / (2 * RC));
      tx[k * 4 + 2] = hf(f[k]);
      tx[k * 4 + 3] = hf(ao / 40);
    }
  }
  const t = (rU.tH.value = new T.DataTexture(tx, RN, RN, T.RGBAFormat, T.HalfFloatType));
  t.magFilter = T.LinearFilter;
  t.minFilter = T.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 4;
  t.needsUpdate = true;
  AS.range = f;
  // the mesh: rings that widen with distance, cut into slices so that only what you face is drawn
  const S = 12,
    A = LOWQ ? 30 : 86,
    K = LOWQ ? 110 : 232,
    r0 = 372,
    r1 = 1885,
    base = (x, z, r) => {
      const m = rangeH(f, x, z);
      return (
        (r < 560 ? genH(x, z) : rawH(x, z) + 8) * (1 + ss(400, 1500, r) * 1.6) * (1 - 0.75 * ss(3, 40, m))
      );
    };
  const mat = rangeMat();
  for (let s = 0; s < S; s++) {
    const p = new Float32Array((A + 1) * (K + 1) * 3),
      g = new Float32Array((A + 1) * (K + 1) * 2),
      bs = new Float32Array((A + 1) * (K + 1)),
      ix = [];
    for (let k = 0, q = 0; k <= K; k++) {
      const r = r0 * Math.pow(r1 / r0, k / K);
      for (let a = 0; a <= A; a++, q++) {
        const an = ((s + a / A) / S) * TAU,
          x = Math.cos(an) * r,
          z = Math.sin(an) * r,
          sq = Math.max(Math.abs(x), Math.abs(z)),
          b = base(x, z, r);
        bs[q] = b;
        p[q * 3] = x;
        p[q * 3 + 1] = sq < TS / 2 - 3 ? -60 : b + rangeH(f, x, z) - (sq < TS / 2 + 6 ? 0.25 : 0.05);
        p[q * 3 + 2] = z;
        const e = 6;
        g[q * 2] = (base(x + e, z, r) - b) / e;
        g[q * 2 + 1] = (base(x, z + e, r) - b) / e;
        if (k < K && a < A) {
          const w = A + 1;
          ix.push(q, q + 1, q + w, q + 1, q + w + 1, q + w);
        }
      }
    }
    const G = new T.BufferGeometry();
    G.setAttribute('position', new T.BufferAttribute(p, 3));
    G.setAttribute('bg', new T.BufferAttribute(g, 2));
    const nn = new Float32Array(p.length);
    for (let i = 1; i < nn.length; i += 3) nn[i] = 1;
    G.setAttribute('normal', new T.BufferAttribute(nn, 3));
    G.setAttribute('uv', new T.BufferAttribute(new Float32Array((p.length / 3) * 2), 2));
    G.setIndex(ix);
    G.computeBoundingSphere();
    const m = new T.Mesh(G, mat);
    m.receiveShadow = true;
    m.userData.nosky = 1;
    scene.add(m);
  }
  colossi(f, base);
}
function rangeMat() {
  const g = new T.MeshStandardMaterial({ map: AS.t.sand.map, roughness: 1, envMapIntensity: 0.6 });
  g.onBeforeCompile = q => {
    T.GHOOK.call(g, q);
    Object.assign(q.uniforms, {
      tC: { value: AS.t.cliff.map },
      tCn: { value: AS.t.cliff.nor },
      tD: { value: AS.t.dirt.map },
      tH: rU.tH,
      rS: rU.sd,
      rT: GU.gT
    });
    q.vertexShader = q.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec2 bg;varying vec2 vB;varying vec3 vR;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvB=bg;vR=position;');
    q.fragmentShader = q.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec2 vB;varying vec3 vR;uniform sampler2D tC,tCn,tD,tH;uniform vec3 rS;uniform float rT;
float rh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float rv(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(rh(i),rh(i+vec2(1,0)),f.x),mix(rh(i+vec2(0,1)),rh(i+vec2(1,1)),f.x),f.y);}
vec4 rm(vec2 p){return texture2D(tH,p/${(RN * RC).toFixed(1)}+.5+${(0.5 / RN).toFixed(6)});}
float rSh(vec3 p,float hM){vec2 d=normalize(rS.xz+1e-5);float tn=rS.y/max(1e-3,length(rS.xz)),o=0.,t=9.;for(int i=0;i<18;i++){float k=textureLod(tH,(p.xz+d*t)/${(RN * RC).toFixed(1)}+.5,0.).z-hM-t*tn;o=max(o,k/(1.5+t*.035));t*=1.27;}return 1.-smoothstep(0.,1.,o);}
float rSun;vec3 rN;float rAo;`
      )
      .replace(
        '#include <map_fragment>',
        `vec4 H4=rm(vR.xz);rAo=H4.w;vec2 gr=vB+H4.xy;rN=normalize(vec3(-gr.x,1.,-gr.y));float rd=length(vR.xz),mt=smoothstep(1.5,9.,H4.z),fr=smoothstep(1150.,1500.,rd);
 float n1=rv(vR.xz*.011),n2=rv(vR.xz*.06+7.),n3=rv(vR.xz*.27);float st=1.-rN.y+(n3-.5)*.10;
 vec3 aw=abs(rN);float wx=smoothstep(.35,.65,aw.x/(aw.x+aw.z+1e-4));vec2 uA=vec2(vR.z,vR.y),uB=vec2(vR.x,vR.y);
 vec3 c1=mix(texture2D(tC,uB*.034).rgb,texture2D(tC,uA*.034).rgb,wx),c2=mix(texture2D(tC,uB*.0093+.3).rgb,texture2D(tC,uA*.0093+.3).rgb,wx);float lm=dot(c1,vec3(.4,.4,.2))*dot(c2,vec3(.4,.4,.2))*9.;
 // beds of rock, laid down flat and then bent a little
 float y=H4.z+(n1-.5)*16.+(n2-.5)*3.;float b1=rv(vec2(y*.062,3.)),b2=rv(vec2(y*.23,9.)),b3=rv(vec2(y*.9,17.));
 vec3 rk=mix(vec3(.47,.185,.092),vec3(.71,.36,.185),smoothstep(.25,.7,b1));rk=mix(rk,vec3(.86,.62,.42),smoothstep(.55,.8,b2)*.9);rk=mix(rk,vec3(.30,.115,.07),smoothstep(.6,.8,b1*.4+b3*.6)*.75);
 float vr=rv(vec2(vR.x+vR.z,vR.z-vR.x)*.05+vec2(0.,vR.y*.004));rk*=mix(1.,.62,smoothstep(.55,.85,vr)*smoothstep(.35,.7,st));rk=mix(rk,vec3(.44,.30,.23)*(.75+.5*b2),fr*.75);rk*=.42+.78*lm;
 vec3 sd=mix(texture2D(map,vR.xz*.11).rgb,texture2D(map,vR.xz*.023).rgb,.6)*vec3(.86,.735,.575)*(.88+.22*n1);
 vec3 tl=mix(texture2D(tD,vR.xz*.09).rgb,texture2D(tD,vR.xz*.021).rgb,.5)*mix(vec3(1.1,.62,.40),vec3(.9,.68,.52),fr)*(.75+.5*n2);
 float kT=smoothstep(.035,.13,st)*mt,kR=smoothstep(.20,.36,st);vec3 col=mix(mix(sd,tl,kT),rk,kR*mt);col=mix(col,sd*vec3(1.,.9,.8),(1.-smoothstep(.02,.07,st))*mt*.35);
 col*=mix(1.,.55+.55*rAo,mt);diffuseColor.rgb*=col;rSun=mix(1.,rSh(vR,H4.z),1.);{float cs=rv(vR.xz*.0021+rT*.006)*.65+rv(vR.xz*.0062+rT*.011)*.35;rSun*=mix(1.,.42,smoothstep(.52,.68,cs)*smoothstep(420.,560.,rd));}`
      )
      .replace(
        '#include <normal_fragment_maps>',
        `{vec3 a1=texture2D(tCn,uA*.034).xyz*2.-1.,b9=texture2D(tCn,uB*.034).xyz*2.-1.,a2=texture2D(tCn,uA*.0093+.3).xyz*2.-1.,bb=texture2D(tCn,uB*.0093+.3).xyz*2.-1.;vec3 q1=mix(vec3(b9.x+bb.x*1.3,b9.y+bb.y*1.3,0.),vec3(0.,a1.y+a2.y*1.3,a1.x+a2.x*1.3),wx);vec3 wn=normalize(rN+q1*(.12*kT+.62*kR)*mt);normal=normalize((viewMatrix*vec4(wn,0.)).xyz);}`
      )
      .replace(
        '#include <lights_fragment_begin>',
        '#include <lights_fragment_begin>\nreflectedLight.directDiffuse*=rSun;reflectedLight.directSpecular*=0.;'
      )
      .replace(
        '#include <aomap_fragment>',
        '#include <aomap_fragment>\nreflectedLight.indirectDiffuse*=mix(1.,rAo*rAo,mt);reflectedLight.indirectSpecular*=.2;'
      );
  };
  return g;
}
// things too big for the town to have made
function colossi(f, base) {
  const y = (x, z) => base(x, z, Math.hypot(x, z)) + rangeH(f, x, z),
    B = new Batch();
  const nail = (x, z, L, r, lean, yaw) => {
    const Y = y(x, z);
    B.at(x, Y, z, yaw, () => {
      const q = new T.CylinderGeometry(r, r * 0.62, L, 4, 14),
        P = q.attributes.position;
      for (let i = 0; i < P.count; i++) {
        const a = hsh(i % 11, P.getY(i) | 0);
        P.setX(i, P.getX(i) * (0.93 + 0.14 * a));
        P.setZ(i, P.getZ(i) * (0.93 + 0.14 * a));
      }
      q.computeVertexNormals();
      const c = Math.cos(lean),
        s = Math.sin(lean);
      B.geo('iron', q, -s * L * 0.42, c * L * 0.42, 0, 0x6a5648, { rz: lean, uv: [6, 14] });
      B.geo(
        'iron',
        new T.CylinderGeometry(r * 1.75, r * 2.15, r * 0.75, 8),
        -s * L * 0.92,
        c * L * 0.92,
        0,
        0x5a483c,
        { rz: lean, uv: [8, 2] }
      );
      B.geo(
        'gold',
        new T.TorusGeometry(r * 1.12, r * 0.1, 8, 40).rotateX(PI / 2),
        -s * L * 0.62,
        c * L * 0.62,
        0,
        0xffffff,
        { rz: lean }
      );
      B.geo('mound', moundG, 0, -r * 0.5, 0, 0xd8b890, { sx: r * 5, sy: r * 2.2, sz: r * 4.4 });
    });
  };
  nail(-455, -330, 120, 7, 0.22, 0.6);
  nail(520, -250, 150, 8.5, -0.3, 2.1);
  nail(330, 560, 104, 6, 0.36, 4);
  nail(-560, 265, 132, 7.5, -0.16, 1.2);
  nail(90, -640, 190, 11, 0.1, 0);
  B.done();
}
