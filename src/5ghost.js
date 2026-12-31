/* ---------- the people of Vesper: their own faces, seen through forty years of light ---------- */
const GMC = new Map(),
  gU = { o: { value: 0 }, t: { value: 0 } };
function spirit(src) {
  const k = src && src.map ? src.map.uuid : 'plain' + ((src && src.lum) || '');
  if (GMC.has(k)) return GMC.get(k);
  const hair = src && src.name === 'hair',
    m = new T.MeshStandardMaterial({
      map: (src && src.map) || null,
      normalMap: (src && src.normalMap) || null,
      normalScale: new T.Vector2(1.5, 1.5),
      vertexColors: !!(src && src.vc),
      transparent: true,
      depthWrite: true,
      side: hair || (src && src.two) ? T.DoubleSide : T.FrontSide,
      alphaTest: hair ? 0.35 : 0,
      envMapIntensity: 0,
      roughness: 1
    });
  const lum = ((src && src.lum) || 1).toFixed(2);
  m.onBeforeCompile = q => {
    T.GHOOK.call(m, q);
    Object.assign(q.uniforms, { gO: gU.o, gTt: gU.t });
    q.vertexShader = q.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float gTt;varying vec3 gW;')
      .replace(
        '#include <project_vertex>',
        '{vec4 w=modelMatrix*vec4(transformed,1.);gW=w.xyz;float k=1.-smoothstep(2.,3.1,w.y);transformed.x+=sin(w.y*7.+gTt*1.7+w.x)*.02*k;transformed.z+=cos(w.y*6.+gTt*1.3)*.018*k;}\n#include <project_vertex>'
      );
    q.fragmentShader = q.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
uniform float gO,gTt;varying vec3 gW;float gh(vec3 p){return fract(sin(dot(p,vec3(41.3,289.1,97.7)))*43758.5);}float gn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(gh(i),gh(i+vec3(1,0,0)),f.x),mix(gh(i+vec3(0,1,0)),gh(i+vec3(1,1,0)),f.x),f.y),mix(mix(gh(i+vec3(0,0,1)),gh(i+vec3(1,0,1)),f.x),mix(gh(i+vec3(0,1,1)),gh(i+vec3(1,1,1)),f.x),f.y),f.z);}`
      )
      .replace(
        '#include <opaque_fragment>',
        `vec3 Ne=normalize(normal),Vv=normalize(vViewPosition);float L=pow(dot(diffuseColor.rgb,vec3(.45,.42,.13)),.62)*${lum};float key=max(0.,dot(Ne,normalize(vec3(-.55,.62,.56)))),fil=max(0.,dot(Ne,normalize(vec3(.8,-.1,.5))))*.22,rim=pow(1.-max(0.,dot(Ne,Vv)),2.6);
float sh=.10+.95*key+fil;float sm=gn(gW*vec3(3.,2.2,3.)-vec3(0.,gTt*.35,0.)),sm2=gn(gW*9.+vec3(gTt*.2));float v=L*sh;
outgoingLight=(mix(vec3(.010,.055,.085),vec3(.36,.78,.84),v)+vec3(.75,.95,.9)*v*v*.55+vec3(.16,.62,.70)*rim*.95)*(.82+.3*sm);
float foot=smoothstep(1.98,2.75,gW.y+(sm-.5)*.55);diffuseColor.a=gO*foot*clamp(.70+.35*rim+.12*sm2,0.,.96);
#include <opaque_fragment>`
      );
  };
  m.customProgramCacheKey = () => 'spirit' + lum + hair;
  GMC.set(k, m);
  return m;
}
const FOLK = {
  odile: { fem: 1, lum: 0.8 },
  ruth: { fem: 1, lum: 0.62 },
  clara: { fem: 1, lum: 1.05 },
  woman: { fem: 1, lum: 0.8 },
  pim: { lum: 0.7 },
  cobb: { lum: 0.55 },
  tom: { lum: 0.8 },
  man: { lum: 0.6 }
};
const FG = {};
function folkGear(kind, mesh, headM) {
  if (FG[kind]) return FG[kind];
  const f = FOLK[kind],
    bn = mesh.skeleton.bones.map(b => b.name.replace('Bip01_', '')),
    ix = n => Math.max(0, bn.indexOf(n)),
    A = {};
  const S = k => A[k] || (A[k] = { p: [], n: [], u: [], c: [], i: [], j: [], w: [] });
  const put_ = (k, g, wf, col = 1) => {
    g.computeVertexNormals();
    const q = S(k),
      P = g.attributes.position,
      N = g.attributes.normal,
      U = g.attributes.uv,
      s = q.p.length / 3;
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i),
        y = P.getY(i),
        z = P.getZ(i);
      q.p.push(x, y, z);
      q.n.push(N.getX(i), N.getY(i), N.getZ(i));
      q.u.push(U ? U.getX(i) * 3 : 0, U ? U.getY(i) * 3 : 0);
      const c = typeof col === 'function' ? col(x, y, z) : col;
      q.c.push(c, c, c);
      const w = wf(x, y, z);
      q.j.push(ix(w[0][0]), w[1] ? ix(w[1][0]) : 0, w[2] ? ix(w[2][0]) : 0, w[3] ? ix(w[3][0]) : 0);
      q.w.push(w[0][1], w[1] ? w[1][1] : 0, w[2] ? w[2][1] : 0, w[3] ? w[3][1] : 0);
    }
    if (g.index) for (let i = 0; i < g.index.count; i++) q.i.push(s + g.index.getX(i));
    else for (let i = 0; i < P.count; i++) q.i.push(s + i);
  };
  const B = new T.Vector3(),
    bb = new T.Box3().setFromBufferAttribute(headM.geometry.attributes.position),
    top = bb.max.y,
    hz = (bb.max.z + bb.min.z) / 2 - 0.012,
    head = () => [['Head', 1]];
  const legs = (x, y) => {
    const t = ss(1.04, 0.8, y),
      u = ss(-0.13, 0.13, x),
      kn = ss(0.62, 0.18, y) * 0.62,
      L = t * 0.78;
    return [
      ['Pelvis', 1 - L],
      ['L_Thigh', L * u * (1 - kn) + 1e-4],
      ['R_Thigh', L * (1 - u) * (1 - kn) + 1e-4],
      [x > 0 ? 'L_Calf' : 'R_Calf', L * kn]
    ];
  };
  const drape = (y0, y1, r0x, r0z, r1, gap, fold, seed) => {
    const M = 72,
      N = 20,
      p = [],
      u = [],
      id = [];
    for (let j = 0; j <= N; j++) {
      const v = j / N,
        y = lerp(y0, y1, v);
      for (let i = 0; i <= M; i++) {
        const a = gap + ((TAU - 2 * gap) * i) / M,
          e = Math.pow(v, 0.72),
          rx = lerp(r0x, r1, e),
          rz = lerp(r0z, r1 * 0.92, e),
          fd =
            1 +
            fold *
              v *
              (0.6 * Math.cos(a * 11 + seed + Math.sin(v * 3) * 0.6) + 0.4 * Math.cos(a * 17 - seed * 2));
        p.push(Math.sin(a) * rx * fd, y + 0.012 * Math.cos(a * 11 + seed) * v, Math.cos(a) * rz * fd + 0.012);
        u.push((i / M) * 3, v * 2);
        if (j < N && i < M) {
          const k = j * (M + 1) + i;
          id.push(k, k + M + 1, k + 1, k + 1, k + M + 1, k + M + 2);
        }
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(u, 2));
    g.setIndex(id);
    return g;
  };
  if (f.skirt)
    put_(
      'cloth',
      drape(1.1, 0.045, 0.15, 0.125, f.skirt, 0, 0.085, f.skirt * 40),
      (x, y) => legs(x, y),
      (x, y, z) => 0.42 + 0.1 * Math.cos(Math.atan2(x, z) * 11) - (y < 0.13 ? 0.12 : 0)
    );
  if (f.coat)
    put_(
      'cloth',
      drape(1.14, 0.3, 0.178, 0.145, 0.3, 0.24, 0.07, 2),
      (x, y) => legs(x, y),
      (x, y, z) => 0.3 + 0.07 * Math.cos(Math.atan2(x, z) * 11)
    );
  if (f.apron) {
    const g = drape(1.07, 0.33, 0.158, 0.14, f.skirt * 0.93, PI - 0.62, 0.05, 1);
    const P = g.attributes.position;
    for (let i = 0; i < P.count; i++) {
      P.setZ(i, -P.getZ(i) + 0.034);
      P.setX(i, -P.getX(i));
    }
    put_(
      'cloth',
      g,
      (x, y) => legs(x, y),
      (x, y) => 0.92 - (y < 0.36 ? 0.2 : 0)
    );
  }
  if (f.shawl) {
    const g = drape(1.475, 1.1, 0.085, 0.075, 0.245, 0.1, 0.05, 4);
    const P = g.attributes.position;
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i),
        y = P.getY(i),
        z = P.getZ(i);
      P.setY(i, y - (z > 0 ? 0.1 * ss(1.42, 1.1, y) : 0) - Math.abs(x) * 0.12);
      P.setZ(i, z + (z > 0 ? 0.028 : -0.012));
    }
    put_(
      'cloth',
      g,
      (x, y) => {
        const a = ss(0.1, 0.24, Math.abs(x)) * 0.5;
        return [
          ['Spine2', 1 - a],
          [x > 0 ? 'L_UpperArm' : 'R_UpperArm', a]
        ];
      },
      (x, y, z) => 0.62 + 0.1 * Math.sin(y * 90) * Math.sin(Math.atan2(x, z) * 20)
    );
  }
  if (f.hat) {
    const wide = f.hat === 'wide',
      pr = (
        wide
          ? [
              [0, 0.135],
              [0.05, 0.137],
              [0.085, 0.125],
              [0.1, 0.1],
              [0.106, 0.03],
              [0.112, 0.004],
              [0.17, -0.006],
              [0.215, -0.004],
              [0.216, -0.012],
              [0.11, -0.012]
            ]
          : f.hat === 'bowler'
            ? [
                [0, 0.125],
                [0.04, 0.122],
                [0.075, 0.105],
                [0.098, 0.07],
                [0.106, 0.03],
                [0.108, 0.004],
                [0.14, 0.0],
                [0.152, 0.01],
                [0.153, 0.002],
                [0.108, -0.01]
              ]
            : [
                [0, 0.075],
                [0.09, 0.072],
                [0.118, 0.055],
                [0.122, 0.03],
                [0.11, 0.004],
                [0.112, -0.008]
              ]
      ).map(a => new T.Vector2(...a)),
      g = new T.LatheGeometry(pr, 44),
      P = g.attributes.position;
    for (let i = 0; i < P.count; i++) {
      let x = P.getX(i),
        y = P.getY(i),
        z = P.getZ(i);
      const r = Math.hypot(x, z),
        a = Math.atan2(z, x);
      if (wide && r > 0.12) y += (r - 0.12) * 0.42 * Math.cos(a * 2);
      if (wide && y > 0.1) y -= 0.03 * Math.exp(-((x / 0.03) ** 2));
      if (f.hat === 'flat' && z > 0.06) y -= 0.02;
      const ty = y - z * 0.1;
      P.setXYZ(i, x * 1.0, top - 0.052 + ty, z * 1.2 + hz);
    }
    put_('cloth', g, head, (x, y, z) =>
      y < top - 0.02 && y > top - 0.05 && Math.hypot(x, (z - hz) / 1.2) < 0.112 ? 0.12 : 0.34
    );
  }
  if (f.bonnet) {
    const M = 30,
      N = 10,
      p = [],
      u = [],
      id = [];
    for (let j = 0; j <= N; j++)
      for (let i = 0; i <= M; i++) {
        const a = (i / M - 0.5) * PI * 1.35,
          v = j / N,
          r = lerp(0.05, 0.128, Math.sqrt(Math.min(1, v * 1.6))) + (v > 0.75 ? (v - 0.75) * 0.1 : 0);
        p.push(Math.sin(a) * r, top - 0.105 + Math.cos(a) * r * 1.06, hz - 0.115 + v * 0.225);
        u.push((i / M) * 2, v);
      }
    for (let j = 0; j < N; j++)
      for (let i = 0; i < M; i++) {
        const k = j * (M + 1) + i;
        id.push(k, k + 1, k + M + 1, k + 1, k + M + 2, k + M + 1);
      }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(u, 2));
    g.setIndex(id);
    put_('cloth', g, head, (x, y, z) => 0.8 - 0.15 * Math.sin(z * 160));
  }
  if (f.star) {
    const s = new T.Shape();
    for (let i = 0; i < 10; i++) {
      const a = (i * PI) / 5 + PI / 2,
        r = i % 2 ? 0.013 : 0.032;
      s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
    }
    const g = new T.ExtrudeGeometry(s, { depth: 0.006, bevelEnabled: false });
    g.translate(0.085, 1.335, 0.158);
    put_('star', g, () => [['Spine2', 1]], 1);
  }
  const out = [];
  for (const k in A) {
    const q = A[k],
      g = new T.BufferGeometry();
    for (const [n, a, z] of [
      ['position', 'p', 3],
      ['normal', 'n', 3],
      ['uv', 'u', 2],
      ['color', 'c', 3]
    ])
      g.setAttribute(n, new T.Float32BufferAttribute(q[a], z));
    g.setAttribute('skinIndex', new T.Uint16BufferAttribute(q.j, 4));
    g.setAttribute('skinWeight', new T.Float32BufferAttribute(q.w, 4));
    g.setIndex(q.i);
    out.push([
      g,
      k === 'star'
        ? spirit({ lum: 2.4 })
        : spirit({ map: AS.t.linen.map, normalMap: AS.t.linen.nor, vc: 1, two: 1, name: 'folk', lum: 0.88 })
    ]);
  }
  return (FG[kind] = out);
}
function mkFolk(kind) {
  const g = new T.Group(),
    f = FOLK[kind],
    mats = new Map(),
    per = new Person(kind, {
      matf: m => {
        if (m.name === 'hair') return spirit(m);
        m.lum = m.name === 'head' ? 1.15 : f.lum;
        return spirit(m);
      }
    });
  const body = per.mesh.reduce((a, b) =>
      b.geometry.attributes.position.count > a.geometry.attributes.position.count ? b : a
    ),
    head = per.mesh.reduce((a, b) =>
      new T.Box3().setFromBufferAttribute(b.geometry.attributes.position).max.y >
      new T.Box3().setFromBufferAttribute(a.geometry.attributes.position).max.y
        ? b
        : a
    );
  for (const [ge, m] of folkGear(kind, body, head)) {
    const s = new T.SkinnedMesh(ge, m);
    s.bind(body.skeleton, body.bindMatrix);
    s.frustumCulled = false;
    body.parent.add(s);
    per.mesh.push(s);
  }
  per.mesh.forEach(m => {
    m.castShadow = m.receiveShadow = false;
    m.renderOrder = 3;
  });
  g.add(per.root);
  g.per = per;
  g.fem = !!f.fem;
  g.visible = false;
  scene.add(g);
  return g;
}
function gStep(g, sp, dt, talk) {
  g.per.loco(sp, dt, talk ? (g.fem ? 'ftalk' : g.sad ? 'talk2' : 'talk') : g.fem ? 'fidle' : 'idle', 0, {
    fem: g.fem,
    stroll: 1
  });
}
/* your own shadow, hat and all */
let ME = null;
function mkMe() {
  const g = new T.Group(),
    mt = new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false }),
    per = new Person('man', { matf: () => mt });
  const body = per.mesh.reduce((a, b) =>
      b.geometry.attributes.position.count > a.geometry.attributes.position.count ? b : a
    ),
    head = per.mesh.reduce((a, b) =>
      new T.Box3().setFromBufferAttribute(b.geometry.attributes.position).max.y >
      new T.Box3().setFromBufferAttribute(a.geometry.attributes.position).max.y
        ? b
        : a
    );
  for (const [ge] of folkGear('man', body, head)) {
    const s = new T.SkinnedMesh(ge, mt);
    s.bind(body.skeleton, body.bindMatrix);
    body.parent.add(s);
    per.mesh.push(s);
  }
  per.mesh.forEach(m => {
    m.castShadow = true;
    m.receiveShadow = false;
    m.frustumCulled = false;
    m.userData.nosky = 1;
  });
  g.add(per.root);
  scene.add(g);
  ME = { g, per, mt, sp: 0, gun: null, gt: '' };
}
function updMe(dt) {
  if (!ME) return;
  const g = ME.g,
    per = ME.per,
    B = per.b;
  g.visible = mode === 'play' && !P.dead && P.stage !== undefined;
  if (!g.visible || dt <= 0) return;
  const v = P.vt ? 2 : Math.hypot(P.v.x, P.v.z),
    c = Math.cos(P.yaw),
    s = Math.sin(P.yaw);
  ME.sp = damp(ME.sp, P.gnd ? v : 0.5, 10, dt);
  if (v > 0.3) ME.an = angD(Math.atan2(-P.v.x, -P.v.z), P.yaw);
  g.position.set(P.p.x + s * 0.2, P.p.y + (P.lo || 0) * 0.5 - (P.slide > 0 ? 0.55 : 0), P.p.z + c * 0.2);
  g.rotation.order = 'YXZ';
  g.rotation.set(P.slide > 0 ? 0.55 : P.sprint ? -0.12 : 0, P.yaw, 0);
  per.loco(P.slide > 0 ? 0 : ME.sp, dt, P.crouch ? 'crouch' : 'idle', ME.an || 0);
  g.updateMatrixWorld(true);
  const D = (x, y, z) => new V3(c * x - s * z, y, -s * x - c * z).normalize();
  const up = Math.sin(P.pitch);
  if (gun() && !P.sprint && !(VS_.dig > 0)) {
    point(B.R_UpperArm, B.R_Forearm, D(0.4, -0.55 + up * 0.5, 0.75), 0.95);
    point(B.R_Forearm, B.R_Hand, D(-0.2, 0.05 + up, 1), 0.95);
    if (OFFH[vmT]) {
      point(B.L_UpperArm, B.L_Forearm, D(-0.1, -0.5 + up * 0.5, 1), 0.95);
      point(B.L_Forearm, B.L_Hand, D(0.35, 0.1 + up, 1), 0.95);
    }
  }
  if (SUN.held) {
    point(B.L_UpperArm, B.L_Forearm, D(-0.5, 0.6, 0.8), 0.95);
    point(B.L_Forearm, B.L_Hand, D(-0.1, 0.9, 0.7), 0.95);
  }
  const gt = gun() ? gun().t : '';
  if (gt !== ME.gt) {
    ME.gt = gt;
    if (ME.gun) g.remove(ME.gun);
    ME.gun = null;
    if (gt) {
      ME.gun = gunModel(gt, 0);
      ME.gun.traverse(m => {
        if (m.isMesh) {
          m.material = ME.mt;
          m.castShadow = true;
          m.receiveShadow = false;
          m.frustumCulled = false;
        }
      });
      g.add(ME.gun);
    }
  }
  if (ME.gun) {
    const h = per.pos('R_Hand', new V3());
    ME.gun.position.copy(g.worldToLocal(h));
    ME.gun.rotation.set(P.sprint ? -0.7 : P.pitch, 0, 0);
  }
}
