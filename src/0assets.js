/* ---------- scanned materials, props and people ---------- */
const AS = { g: {}, t: {} },
  GLBS =
    'tallow meridian vitrine dog wren wcrane vesper ppsh minecart minegate priest crimson marksman reaper crow snake vulture hold henry coach cwagon saguaro gate plague knight safe nameless arm boarding apothecary yellowshop watertower loco boxcar saloon_kit rev38 flintlock cult hollow man woman pim cobb tom odile ruth clara guns hands abel wick moss gus edda mae june namaqualand_boulder_02 namaqualand_boulder_03 namaqualand_boulder_04 namaqualand_boulder_05 namaqualand_boulder_06 sand_rocks_small_01 quiver_tree_01 quiver_tree_02 dead_tree_trunk_02 searsia_burchellii wild_rooibos_bush dry_branches_medium_01 wine_barrel_01 wooden_crate_01 treasure_chest Lantern_01 round_wooden_table_01 Rockingchair_01 wooden_stool_01 painted_wooden_bench rusted_spade_01 bolt_action_rifle_7_62 machete wine_bottles_01 ornate_mirror_01 CashRegister_01 old_bed_frame GothicCommode_01 barrel_stove vintage_grandfather_clock_01 wooden_bucket_01 wooden_bookshelf_worn gothic_statue brass_candleholders vintage_suitcase wooden_ladder wicker_basket_01 book_encyclopedia_set_01 picke_dirty_01 wooden_table_02 wooden_broom lantern_chandelier_01 wooden_barrels_01 dead_quiver_trunk stone_fire_pit large_iron_gate dining_chair_02 deer goat camel coyote horse dutch_ship_medium vintage_oil_lamp brass_pot_01 shrub_02 cannon_01 bull_head hatchet ArmChair_01 BarberShopChair_01 GothicBed_01 GothicCabinet_01 ClassicNightstand_01 SchoolDesk_01 SchoolChair_01 Sofa_01 antique_ceramic_vase_01 brass_goblets brass_pan_01 chemistry_set dartboard fancy_picture_frame_01 hanging_picture_frame_01 hanging_picture_frame_02 jug_01 mantel_clock_01 marble_bust_01 medical_box painted_wooden_cabinet painted_wooden_shelves small_wooden_table_01 spinning_wheel_01 standing_chalkboard_01 tea_set_01 tree_stump_01 vintage_cabinet_01 vintage_day_bed vintage_microscope vintage_telephone_wall_clock vintage_wooden_drawer_01 watering_can_metal_01 wheelchair_01 wooden_display_shelves_01 bench_vice_01 cross_pein_hammer handsaw_wood old_military_crate Ukulele_01 vintage_crutches_01 wooden_lantern_01 Chandelier_01 drawer_cabinet scandinavian_masonry_heater horse_head pocket_watch magnifying_glass_01 potted_plant_02 ceramic_pot wooden_picnic_table wooden_bowl_01 throw_pillows_01 folding_wooden_stool wooden_axe boulder_01 namaqualand_boulders_01 namaqualand_stones_01 mesa_a mesa_b mesa_c hoodoo_a hoodoo_b arch_a menhir'.split(
      ' '
    ),
  TXS =
    'sand dirt ripple siding planks floor adobe cliff rock linen metal leather tin shake paper stone brick rug'.split(
      ' '
    );
const HALF = TST || QN === 'low' || QN === 'medium';
const BLOB = {};
{
  const c = URL.createObjectURL;
  URL.createObjectURL = b => {
    const u = c.call(URL, b);
    BLOB[u] = b;
    return u;
  };
}
// PIX is name: [pack, offset, length]. PACKSIZE is what comes before the title and what comes after it. LATE is
// scripts/late.json. The build writes these four; do not fill them in by hand
const PIX = {},
  PACK = '',
  PACKSIZE = [0, 0],
  LATE = [];
// the second load: bosses, elites, ghosts and far places. Nothing may use a model in LATE before HAUL.done
const HAUL = { done: false, got: 0, bad: false, held: false, then: [] },
  PK = {},
  LDR = { l: null };
async function loadAssets(prog) {
  let got = 0;
  const size = PACKSIZE[0];
  const grab = async p => {
    const [i, o, n] = PIX[p];
    return (await (PK[i] = PK[i] || grab0(PACK + '_' + i + '.bin'))).slice(o, o + n);
  };
  const grab0 = async (p, tries = 3) => {
    for (;;) {
      let n = 0;
      try {
        const r = await fetch(p);
        if (!r.ok) throw Error(p + ' ' + r.status);
        const rd = r.body && r.body.getReader ? r.body.getReader() : null;
        if (!rd) {
          const b = await r.arrayBuffer();
          got += b.byteLength;
          prog(got / size);
          return b;
        }
        const cs = [];
        for (;;) {
          const { done, value } = await rd.read();
          if (done) break;
          cs.push(value);
          n += value.length;
          got += value.length;
          prog(got / size);
        }
        const o = new Uint8Array(n);
        let k = 0;
        for (const c of cs) {
          o.set(c, k);
          k += c.length;
        }
        return o.buffer;
      } catch (e) {
        got -= n; // a failed try does not count
        if (--tries <= 0) throw e;
        await new Promise(r => setTimeout(r, 600));
      }
    }
  };
  const ldr = (LDR.l = new T.GLTFLoader());
  ldr.register(p => {
    p.textureLoader = {
      isImageBitmapLoader: true,
      load(u, ok, _, bad) {
        const b = BLOB[u.replace(/^.*(blob:)/, '$1')];
        {
          const O = { imageOrientation: 'none', colorSpaceConversion: 'none', premultiplyAlpha: 'none' };
          createImageBitmap(b, O)
            .then(m =>
              HALF && m.width >= 512
                ? createImageBitmap(m, {
                    resizeWidth: m.width / 2,
                    resizeHeight: m.height / 2,
                    resizeQuality: 'medium',
                    colorSpaceConversion: 'none',
                    premultiplyAlpha: 'none'
                  }).then(q => (m.close(), q))
                : m
            )
            .then(ok, bad);
        }
      }
    };
    return { name: 'NS_bitmap' };
  });
  const tx = async (n, s) => {
    const b = await grab(`${n}_${s}.webp`),
      im = await createImageBitmap(new Blob([b], { type: 'image/webp' }), {
        colorSpaceConversion: 'none',
        imageOrientation: 'flipY'
      });
    const t = new T.Texture(im);
    t.flipY = false;
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.anisotropy = 8;
    if (s === 'd') t.colorSpace = T.SRGBColorSpace;
    t.needsUpdate = true;
    return t;
  };
  const jobs = [
    ...GLBS.filter(n => !LATE.includes(n)).map(n => async () => {
      const b = await grab(n + '.glb');
      AS.g[n] = await new Promise((ok, bad) => ldr.parse(b, '', ok, bad));
    }),
    ...TXS.map(n => async () => {
      AS.t[n] = { map: await tx(n, 'd'), nor: await tx(n, 'n'), arm: await tx(n, 'a') };
    })
  ];
  jobs.push(async () => {
    const b = await grab('range.dat');
    AS.range = new Uint8Array(
      await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer()
    );
  });
  jobs.push(async () => {
    const N = ['gravel', 'slab', 'straw', 'mud'],
      S = HALF ? 512 : 1024,
      A = new Uint8Array(S * S * 16),
      B = new Uint8Array(S * S * 16),
      c = document.createElement('canvas');
    c.width = c.height = S;
    const g = c.getContext('2d', { willReadFrequently: true });
    for (let i = 0; i < 4; i++)
      for (const [e, D] of [
        ['g', A],
        ['h', B]
      ]) {
        const im = await createImageBitmap(
          new Blob([await grab(`${N[i]}_${e}.webp`)], { type: 'image/webp' }),
          { colorSpaceConversion: 'none', imageOrientation: 'flipY' }
        );
        g.clearRect(0, 0, S, S);
        g.drawImage(im, 0, 0, S, S);
        im.close();
        D.set(g.getImageData(0, 0, S, S).data, i * S * S * 4);
      }
    const mk = (d, s) => {
      const t = new T.DataArrayTexture(d, S, S, 4);
      t.format = T.RGBAFormat;
      t.type = T.UnsignedByteType;
      t.wrapS = t.wrapT = T.RepeatWrapping;
      t.minFilter = T.LinearMipmapLinearFilter;
      t.magFilter = T.LinearFilter;
      t.generateMipmaps = true;
      t.anisotropy = 8;
      if (s) t.colorSpace = T.SRGBColorSpace;
      t.needsUpdate = true;
      t.onUpdate = () => {
        t.image.data = null;
        t.onUpdate = null;
      };
      return t;
    };
    AS.gnd = mk(A, 1);
    AS.gndN = mk(B, 0);
  });
  for (const n in PIX)
    if (n.endsWith('.mp3'))
      jobs.push(async () => {
        RAW[n.slice(0, -4)] = await grab(n);
      });
  let i = 0;
  await Promise.all(
    [...Array(6)].map(async () => {
      while (i < jobs.length) await jobs[i++]();
    })
  );
  for (const n in AS.g) dressGlb(n);
}
// what every model gets once, when it arrives: dust, grime, glow, and leaves you can see through
function dressGlb(n) {
  AS.g[n].scene.traverse(m => {
    if (m.isMesh) {
      const q = m.material;
      for (const k of ['map', 'normalMap', 'roughnessMap']) if (q[k]) q[k].anisotropy = 4;
      if (
        !/^(tallow|meridian|vitrine|dog|wren|vesper|ppsh|cult|arm|hold|nameless|henry|coach|plague|knight|priest|crimson|marksman|reaper|crow|snake|vulture|safe|hollow|man|woman|pim|cobb|tom|odile|ruth|clara|abel|wick|moss|gus|edda|mae|june|guns|rev38|flintlock|bolt|hands|deer|goat|camel|coyote|horse|wine_b|wild|sears|shrub|quiver|dry|sand|brass)/.test(
          n
        )
      )
        q.grime = 0.42;
      q.envMapIntensity = 0.8;
      if (n === 'gate') {
        q.emissive = new T.Color(0.5, 2.2, 2.4);
        q.emissiveIntensity = 1.6;
      }
      if (n === 'saloon_kit') {
        q.color.setScalar(/Bar|Grain/.test(q.name) ? 2.3 : 1.45);
        q.grime = 0.5;
      }
      if (/chandelier.*(lamp|glass)/.test(q.name || '')) {
        q.emissive = new T.Color(0xff9a3c);
        q.emissiveIntensity = /lamp/.test(q.name) ? 6 : 0.7;
      }
      if (
        !/^(tallow|meridian|vitrine|dog|wren|vesper|ppsh|cult|arm|hold|nameless|henry|coach|plague|knight|priest|crimson|marksman|reaper|crow|snake|vulture|safe|hollow|man|woman|pim|cobb|tom|odile|ruth|clara|guns|rev38|flintlock|hands|abel|wick|moss|gus|edda|mae|june|deer|goat|camel|coyote|horse|Lantern|wine_bottles|Cash|vintage)/.test(
          n
        )
      )
        q.dust = 0.55;
      if (/rooibos|searsia|quiver_tree|shrub/.test(n)) {
        q.dust = 0.25;
        q.sway = /quiver/.test(n) ? 0.012 : 0.07;
      }
      if (q.transparent || q.alphaTest || q.alphaMode === 'BLEND') {
        q.transparent = false;
        q.alphaTest = 0.4;
        q.side = T.DoubleSide;
      }
      if (q.isMeshPhysicalMaterial) {
        q.transmission = 0;
      }
    }
  });
}
/* the second load. It starts when the first is in, works while the title or the game is running, and never gives up */
async function restGrab(i) {
  for (;;) {
    let n = 0;
    try {
      const r = await fetch(PACK + '_' + i + '.bin');
      if (!r.ok) throw Error(r.status);
      const cs = [];
      if (r.body && r.body.getReader)
        for (const rd = r.body.getReader(); ;) {
          const { done, value } = await rd.read();
          if (done) break;
          cs.push(value);
          n += value.length;
          HAUL.got += value.length;
          HAUL.bad = false;
        }
      else {
        cs.push(await r.arrayBuffer());
        n = cs[0].byteLength;
        HAUL.got += n;
      }
      const need = Math.max(...LATE.map(k => PIX[k + '.glb']).map(q => (q[0] === i ? q[1] + q[2] : 0)));
      if (n < need) throw Error('cut short');
      HAUL.bad = false;
      return new Blob(cs);
    } catch (e) {
      HAUL.got -= n;
      HAUL.bad = true;
      await new Promise(f => setTimeout(f, 2500));
    }
  }
}
const restPacks = () => {
  for (const n of LATE) {
    const i = PIX[n + '.glb'][0];
    PK[i] = PK[i] || restGrab(i);
  }
};
// one model at a time and one picture a frame, so the game does not stumble
async function loadRest(then) {
  restPacks();
  const rest = () => new Promise(f => setTimeout(f, 16));
  for (const n of LATE) {
    const [i, o, l] = PIX[n + '.glb'],
      b = await (await PK[i]).slice(o, o + l).arrayBuffer();
    const g = await new Promise((ok, bad) => LDR.l.parse(b, '', ok, bad));
    const tx = new Set();
    g.scene.traverse(m => {
      if (m.isMesh) for (const k in m.material) if (m.material[k]?.isTexture) tx.add(m.material[k]);
    });
    for (const t of tx) {
      await rest();
      R.initTexture(t);
    }
    AS.g[n] = g;
    dressGlb(n);
    await rest();
  }
  for (const i in PK) delete PK[i];
  await then(rest);
  HAUL.done = true;
}
/* props: gathered while the world is built, drawn as instances per 90 m tile */
// the saloon kit, by name
const KT = k =>
  'saloon_kit#' +
  [
    'chair',
    'table',
    'stool',
    'bar',
    'barL',
    'shelf',
    'shelfS',
    'rail',
    'stair',
    'lamp',
    'sq',
    'rd',
    'want',
    'land',
    'port',
    'bat'
  ].indexOf(k);
const CULL = [];
let cullT = 0;
function cull(dt) {
  cullT -= dt;
  if (cullT > 0) return;
  cullT = 0.4;
  const c = cam.position;
  for (const N of NEAR) if (Math.hypot(c.x - N.px, c.z - N.pz) > 8) nearNow(N);
  cullBodies(c);
  for (const I of CULL) {
    const b = I.boundingSphere;
    I.visible = Math.hypot(b.center.x - c.x, b.center.z - c.z) < b.radius + (I.count > 60 || 1 ? 105 : 80);
  }
}
/* scattered instances with a life of their own: only the near ones are handed to the card. items: {x,z,m:[a matrix or null for each mesh]} */
const NEAR = [];
function nearInst(ims, items, R) {
  const N = { ims, items, R, px: 1e9, pz: 1e9 };
  for (const I of ims) I.frustumCulled = false;
  NEAR.push(N);
  nearFill(N, 0, 0, 1e9);
  return N;
}
function nearFill(N, x, z, R) {
  N.px = x;
  N.pz = z;
  N.ims.forEach((I, j) => {
    let n = 0;
    for (const q of N.items) {
      const M = q.m[j];
      if (M && Math.hypot(q.x - x, q.z - z) < R) I.setMatrixAt(n++, M);
    }
    I.count = n;
    I.visible = n > 0;
    I.instanceMatrix.needsUpdate = true;
  });
}
const nearNow = N => nearFill(N, cam.position.x, cam.position.z, N.R);
/* people and beasts: a ball round each body, so the camera and the sun can both skip the ones they cannot see */
const BODY = [],
  BALL = {};
function bodyBall(kind, root, mesh, grow = 1.3) {
  mesh.forEach((m, i) => {
    const k = kind + i + m.geometry.uuid;
    let b = BALL[k];
    if (!b) {
      if (m.isSkinnedMesh) m.computeBoundingSphere();
      const s = m.isSkinnedMesh
        ? m.boundingSphere
        : (m.geometry.boundingSphere || m.geometry.computeBoundingSphere(), m.geometry.boundingSphere);
      b = BALL[k] = s.clone();
      b.radius *= grow;
    }
    m.boundingSphere = b.clone();
    m.frustumCulled = true;
  });
  const r = { w: new WeakRef(root), mesh, off: false };
  BODY.push(r);
  return r;
}
function cullBodies(c) {
  for (let i = BODY.length - 1; i >= 0; i--) {
    const b = BODY[i],
      r = b.w.deref();
    if (!r) {
      BODY.splice(i, 1);
      continue;
    }
    const e = r.matrixWorld.elements,
      off = e[12] > 600 !== c.x > 600 || Math.hypot(e[12] - c.x, e[14] - c.z) > (b.R || 170);
    if (off !== b.off) {
      b.off = off;
      for (const m of b.mesh) m.layers.set(off ? 1 : 0);
    }
  }
}
const PLACED = {},
  partsOf = {};
function propParts(n) {
  if (partsOf[n]) return partsOf[n];
  const [f, k] = n.split('#'),
    out = [];
  const s = AS.g[f].scene;
  s.updateMatrixWorld(true);
  const src = k !== undefined ? [s.children[+k % s.children.length]] : [s];
  src.forEach(r =>
    r.traverse(m => {
      if (m.isMesh) {
        const g = m.geometry.clone();
        const w = m.matrixWorld.clone();
        if (k !== undefined) w.setPosition(0, 0, 0);
        g.applyMatrix4(w);
        out.push([g, /^(mesa|hoodoo|arch)_|^menhir$/.test(f) ? MAT.mesa : m.material]);
      }
    })
  );
  return (partsOf[n] = out);
}
function put(n, x, y, z, yaw = 0, s = 1, o = {}) {
  if (
    x < 600 &&
    /boulder|rock|mesa_|hoodoo|saguaro|quiver|shrub|searsia|dead_|branches|stump|rooibos|didelta/.test(n) &&
    TRKP.some(p => Math.abs(p[0] - x) < 4.5 && Math.abs(p[1] - z) < 4.5)
  )
    return;
  const k = n + '|' + Math.floor(x / 90) + '|' + Math.floor(z / 90),
    M = new T.Matrix4().compose(
      new V3(x, y, z),
      new T.Quaternion().setFromEuler(new T.Euler(o.rx || 0, yaw, o.rz || 0, 'YXZ')),
      typeof s === 'number' ? new V3(s, s, s) : new V3(...s)
    );
  (PLACED[k] = PLACED[k] || { n, m: [], c: [], sh: o.sh !== false }).m.push(M);
  PLACED[k].c.push(o.c || null);
}
function flushProps() {
  for (const k in PLACED) {
    const p = PLACED[k];
    // its model is still on the way. flushProps runs again when it is here
    if (!AS.g[p.n.split('#')[0]]) continue;
    for (const [g, m] of propParts(p.n)) {
      const I = new T.InstancedMesh(g, m, p.m.length);
      p.m.forEach((q, i) => {
        I.setMatrixAt(i, q);
        if (p.c.some(Boolean)) I.setColorAt(i, p.c[i] || new T.Color(1, 1, 1));
      });
      I.castShadow = p.sh;
      I.receiveShadow = true;
      I.name = 'p:' + p.n;
      I.computeBoundingSphere();
      scene.add(I);
      if (/rooibos|branches|searsia|bottles|sand_rocks|shrub/.test(p.n)) {
        I.castShadow = /searsia|shrub/.test(p.n);
        CULL.push(I);
      }
    }
    delete PLACED[k];
  }
}
/* ---------- people ---------- */
const BN =
  'Pelvis Spine Spine1 Spine2 Neck Head L_Clavicle L_UpperArm L_Forearm L_Hand L_Thigh L_Calf L_Foot R_Clavicle R_UpperArm R_Forearm R_Hand R_Thigh R_Calf R_Foot'.split(
    ' '
  );
const CLIPS = {},
  CSP = {
    limp: 3.3,
    stroll: 0.69,
    fwalk: 1.21,
    walk: 0.82,
    walk2: 1.01,
    run: 2.88,
    sprint: 5.84,
    drunk: 0.82
  };
function prepClips() {
  for (const c of AS.g.cult.animations) {
    c.tracks = c.tracks.filter(t => t.name.endsWith('.quaternion') || /Pelvis\.position/.test(t.name));
    for (const t of c.tracks)
      if (t.name.endsWith('.position')) {
        const v = t.values,
          n = v.length / 3,
          T0 = t.times[0],
          T1 = t.times[n - 1];
        const dx = v[(n - 1) * 3] - v[0],
          dz = v[(n - 1) * 3 + 2] - v[2],
          x0 = v[0],
          z0 = v[2];
        for (let i = 0; i < n; i++) {
          const k = (t.times[i] - T0) / (T1 - T0);
          v[i * 3] -= x0 + dx * k;
          v[i * 3 + 2] -= z0 + dz * k;
        }
      }
    CLIPS[c.name] = c;
  }
}
const UPV = new V3(0, 1, 0);
const _a = new V3(),
  _b = new V3(),
  _c = new V3(),
  _qa = new T.Quaternion(),
  _qb = new T.Quaternion(),
  _qc = new T.Quaternion();
// turn a bone so that it points at a world direction, blended by w
function point(b, c, d, w = 1) {
  b.updateWorldMatrix(true, false);
  c.updateWorldMatrix(false, false);
  _a.setFromMatrixPosition(b.matrixWorld);
  _b.setFromMatrixPosition(c.matrixWorld).sub(_a).normalize();
  _qa.setFromUnitVectors(_b, _c.copy(d).normalize());
  b.getWorldQuaternion(_qb).premultiply(_qa);
  b.parent.getWorldQuaternion(_qc).invert();
  _qc.multiply(_qb);
  b.quaternion.slerp(_qc, w);
  b.updateWorldMatrix(false, false);
}
const clothCache = {};
function clothMat(col, o = {}) {
  const k = col + JSON.stringify(o);
  if (clothCache[k]) return clothCache[k];
  const t = AS.t.linen;
  return (clothCache[k] = new T.MeshStandardMaterial({
    color: col,
    map: t.map,
    normalMap: t.nor,
    normalScale: new T.Vector2(1.5, 1.5),
    vertexColors: true,
    roughness: 0.96,
    side: T.DoubleSide,
    envMapIntensity: 0.75,
    ...o
  }));
}
let goldM, leaM;
// robes that have been slept in: stained hems, sun-bleached shoulders, sweat, dust, a stitched border, and folds that move
const SWAYV = `
#ifdef CAPE
float sw=smoothstep(1.52,1.16,position.y)*.42;
#else
float sw=smoothstep(1.02,.12,position.y)*step(abs(position.x),.42);
#endif
float sph=atan(position.x,position.z);float sfl=sin(sph*5.+position.y*7.-gT*(3.2+uSw.y*7.)+uSd*9.)*.6+sin(sph*9.-position.y*11.+gT*4.7+uSd*5.)*.4;
transformed.xz+=(uSw.xz*(sw*sw+.25*sw)+normalize(position.xz+1e-4)*sfl*sw*(.008+.034*uSw.y));transformed.y+=dot(uSw.xz,uSw.xz)*sw*.9;`;
function wornCloth(q, n, o, per) {
  const c = q.clone();
  per.sw = per.sw || { u: { value: new V3() }, vx: 0, vz: 0 };
  const U = {
    uSw: per.sw.u,
    uSd: { value: Math.random() },
    gT: GU.gT,
    uTr: { value: C(o.trim ?? 0xb08a4a) }
  };
  const cape = n === 'cape';
  if (cape) c.defines = { ...c.defines, CAPE: 1 };
  c.onBeforeCompile = wornHook;
  c.userData.U = U;
  c.normalScale.set(2.1, 2.1);
  const d = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, side: T.DoubleSide });
  if (cape) d.defines = { CAPE: 1 };
  d.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nuniform vec3 uSw;uniform float uSd,gT;')
      .replace('#include <skinning_vertex>', SWAYV + '\n#include <skinning_vertex>');
  };
  d.customProgramCacheKey = () => 'wd' + cape;
  c.userData.dep = d;
  return c;
}
function wornHook(s) {
  T.GHOOK.call(this, s);
  Object.assign(s.uniforms, this.userData.U);
  s.vertexShader = s.vertexShader
    .replace(
      '#include <common>',
      '#include <common>\nuniform vec3 uSw;uniform float uSd;\n#ifndef HGT\nuniform float gT;\n#endif\nvarying vec3 vBd;'
    )
    .replace('#include <skinning_vertex>', 'vBd=position;' + SWAYV + '\n#include <skinning_vertex>');
  s.fragmentShader = s.fragmentShader
    .replace(
      '#include <common>',
      `#include <common>
varying vec3 vBd;uniform float uSd;uniform vec3 uTr;float wh(vec3 p){return fract(sin(dot(p,vec3(41.3,289.1,97.7)))*43758.5);}float wn3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(wh(i),wh(i+vec3(1,0,0)),f.x),mix(wh(i+vec3(0,1,0)),wh(i+vec3(1,1,0)),f.x),f.y),mix(mix(wh(i+vec3(0,0,1)),wh(i+vec3(1,0,1)),f.x),mix(wh(i+vec3(0,1,1)),wh(i+vec3(1,1,1)),f.x),f.y),f.z);}`
    )
    .replace(
      '#include <color_fragment>',
      `#include <color_fragment>
{vec3 p=vBd+uSd*13.;float a=wn3(p*3.1),b=wn3(p*11.),e=wn3(p*37.);float g=dot(diffuseColor.rgb,vec3(.3,.5,.2));
 diffuseColor.rgb*=.80+.42*a;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(g)*vec3(1.25,1.1,.9),.16+.22*smoothstep(.45,.8,a));
 #ifdef CAPE
 float hem=smoothstep(1.27,1.17,vBd.y+(b-.5)*.09);
 #else
 float hem=smoothstep(.62,.12,vBd.y+(b-.5)*.32+(a-.5)*.3);float cuff=smoothstep(.40,.54,abs(vBd.x)+(b-.5)*.06)*step(.8,vBd.y);hem=max(hem,cuff*.7);
 // a stitched border above the hem
 float bd=step(abs(vBd.y-.235),.012)+step(abs(vBd.y-.195),.004)+step(abs(vBd.y-.275),.004);bd*=step(abs(vBd.x),.42)*step(.3,e+b*.5);diffuseColor.rgb=mix(diffuseColor.rgb,uTr*(.5+.6*e),bd*.72);
 #endif
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.40,.27,.16)*(.65+.7*b),hem*.6);
 float st=smoothstep(.70,.80,wn3(p*vec3(5.,3.2,5.)+4.));diffuseColor.rgb*=1.-.45*st;diffuseColor.rgb*=.86+.28*e;}`
    );
}
class Person {
  constructor(kind, o = {}) {
    // still on the way: a plain body rather than none
    if (!AS.g[kind]) kind = 'man';
    const s = T.skClone(AS.g[kind].scene);
    this.root = s;
    this.kind = kind;
    s.rotation.y = PI;
    this.b = {};
    this.mesh = [];
    s.traverse(m => {
      if (m.isBone || /^Bip01/.test(m.name)) {
        const n = m.name.replace('Bip01_', '');
        if (BN.includes(n)) this.b[n] = m;
      }
      if (m.isMesh) {
        this.mesh.push(m);
        m.frustumCulled = false;
        m.castShadow = m.receiveShadow = true;
      }
    });
    goldM =
      goldM ||
      new T.MeshStandardMaterial({
        color: 0xffc05a,
        metalness: 1,
        roughness: 0.3,
        normalMap: AS.t.metal.nor,
        normalScale: new T.Vector2(0.25, 0.25),
        envMapIntensity: 1.25
      });
    leaM =
      leaM ||
      new T.MeshStandardMaterial({
        color: 0x6a4630,
        map: AS.t.leather.map,
        normalMap: AS.t.leather.nor,
        roughness: 0.65,
        vertexColors: true
      });
    this.own = [];
    for (const m of this.mesh) {
      const n = m.material.name;
      if (n === 'cloth' || n === 'cape') {
        const q = clothMat(n === 'cloth' ? (o.robe ?? 0x8a2f1e) : (o.cape ?? 0x6a5a48));
        let c = this.own.find(z => z.userData.k === n);
        if (!c) {
          c = wornCloth(q, n, o, this);
          c.userData.k = n;
          this.own.push(c);
        }
        m.material = c;
        m.customDepthMaterial = c.userData.dep;
      } else if (n === 'gold') {
        m.material =
          m.name.startsWith('mask') || /mask/.test(m.parent.name) ? o.mask || goldM : o.metal || goldM;
      } else if (n === 'leather') m.material = leaM;
      else if (o.matf) m.material = o.matf(m.material);
      else if (o.mat) m.material = o.mat;
      else if (o.tint) {
        const c = m.material.clone();
        c.color.set(o.tint);
        c.roughness = 0.8;
        this.own.push(c);
        m.material = c;
      }
    }
    this.mix = new T.AnimationMixer(s);
    this.act = {};
    for (const k in CLIPS) {
      const a = this.mix.clipAction(CLIPS[k]);
      a.enabled = true;
      a.setEffectiveWeight(0);
      a.play();
      a.time = Math.random() * CLIPS[k].duration;
      this.act[k] = a;
    }
    this.w = { idle: 1 };
    this.cur = 'idle';
    if (o.gear) {
      this.gear = [];
      const rb = this.mesh.find(m => m.material.userData.k === 'cloth');
      for (const [g, mt] of o.gear) {
        const m = new T.SkinnedMesh(g, mt);
        m.bind(rb.skeleton, rb.bindMatrix);
        m.frustumCulled = false;
        m.castShadow = m.receiveShadow = true;
        rb.parent.add(m);
        this.gear.push(m);
        this.mesh.push(m);
      }
    }
    s.updateMatrixWorld(true);
    this.ah = this.b.L_Foot ? this.pos('L_Foot', _a).y : 0.08;
    if (DRESS[kind] && !o.mat && !o.matf) for (const m of this.mesh) dressUp(this, m, DRESS[kind]);
    if (EYES[kind] && !o.mat && !o.matf) faceUp(this, kind);
    bodyBall('p', s, this.mesh);
  }
  // cloth lags behind the body and swings through when it stops
  sway(dt) {
    if (!this.sw) return;
    const s = this.sw,
      m = this.root.matrixWorld.elements;
    const px = m[12],
      pz = m[14];
    if (s.x === undefined) {
      s.x = px;
      s.z = pz;
      return;
    }
    const k = 1 / Math.max(dt, 0.004);
    let vx = clamp((px - s.x) * k, -9, 9),
      vz = clamp((pz - s.z) * k, -9, 9);
    s.x = px;
    s.z = pz;
    const l = Math.hypot(m[0], m[2]) || 1,
      cx = m[0] / l,
      cz = m[2] / l,
      lx = vx * cx + vz * cz,
      lz = -vx * cz + vz * cx,
      h = Math.min(dt, 0.04);
    s.vx += ((-lx * 0.05 - s.u.value.x) * 70 - s.vx * 7) * h;
    s.vz += ((-lz * 0.05 - s.u.value.z) * 70 - s.vz * 7) * h;
    s.u.value.x = clamp(s.u.value.x + s.vx * h, -0.34, 0.34);
    s.u.value.z = clamp(s.u.value.z + s.vz * h, -0.34, 0.34);
    s.u.value.y = damp(s.u.value.y, Math.min(1, Math.hypot(lx, lz) / 5), 5, dt);
  }
  // speed-matched locomotion
  // ang: which way they are travelling, measured from where they face. Backwards is the same step played in reverse.
  loco(sp, dt, idle = 'idle', ang = 0, o = {}) {
    this.spd = sp;
    const t = {};
    const back = this.rev ? Math.abs(ang) > 1.35 : Math.abs(ang) > 1.85;
    this.rev = back && sp > 0.15;
    const rs = this.rev ? -1 : 1;
    if (sp < 0.15) t[idle] = 1;
    else if (o.fem && sp < 1.6) t.fwalk = 1;
    else if (o.crouch) t.crouch = 1;
    else if (o.limp && sp > 1.4) t.limp = 1;
    else if (sp < 1.6) t[o.stroll ? 'stroll' : 'walk2'] = 1;
    else if (sp < 4) {
      const k = ss(1.6, 2.3, sp);
      t.run = k;
      t.walk2 = 1 - k;
    } else {
      const k = ss(4, 5, sp);
      t.sprint = k;
      t.run = 1 - k;
    }
    const leg =
      sp > 0.15 ? clamp(this.rev ? Math.atan2(Math.sin(ang - PI), Math.cos(ang - PI)) : ang, -1.25, 1.25) : 0;
    this.leg = damp(this.leg || 0, leg, 9, dt);
    this.root.rotation.y = PI + this.leg;
    for (const k in this.act) {
      const g = t[k] || 0,
        w = (this.w[k] = damp(this.w[k] || 0, g, 9, dt));
      this.act[k].setEffectiveWeight(w < 0.01 ? 0 : w);
      if (CSP[k]) this.act[k].setEffectiveTimeScale(rs * clamp(sp / CSP[k], 0.6, 1.9));
    }
    this.mix.update(dt);
    this.blink(dt, /sleep|lie/.test(idle));
    if (Math.abs(this.leg) > 0.02) this.twist(-this.leg);
    this.sway(dt);
  }
  twist(a) {
    const b = this.b;
    b.Spine.parent.updateWorldMatrix(true, false);
    for (const [n, k] of [
      ['Spine', 0.45],
      ['Spine2', 0.55]
    ]) {
      const q = b[n];
      q.parent.updateWorldMatrix(false, false);
      q.parent.getWorldQuaternion(_qa);
      _qb.copy(_qa).invert();
      _qc.setFromAxisAngle(UPV, a * k);
      q.quaternion.premultiply(_qa).premultiply(_qc).premultiply(_qb);
      q.updateMatrix();
      q.updateWorldMatrix(false, false);
    }
  }
  pos(n, v) {
    return v.setFromMatrixPosition(this.b[n].matrixWorld);
  }
  dispose() {
    this.mix.stopAllAction();
    this.own.forEach(m => {
      m.dispose();
      m.userData.dep && m.userData.dep.dispose();
    });
  }
}
/* ---------- ragdoll: fifteen points on sticks, then the skeleton follows ---------- */
const RP = [
    'Pelvis',
    'Neck',
    'Head',
    'L_UpperArm',
    'L_Forearm',
    'L_Hand',
    'R_UpperArm',
    'R_Forearm',
    'R_Hand',
    'L_Thigh',
    'L_Calf',
    'L_Foot',
    'R_Thigh',
    'R_Calf',
    'R_Foot'
  ],
  RL = [
    [0, 1],
    [1, 2],
    [1, 3],
    [1, 6],
    [3, 6],
    [3, 4],
    [4, 5],
    [6, 7],
    [7, 8],
    [0, 9],
    [0, 12],
    [9, 12],
    [9, 10],
    [10, 11],
    [12, 13],
    [13, 14],
    [3, 9],
    [6, 12],
    [3, 12],
    [6, 9],
    [1, 9],
    [1, 12],
    [2, 3],
    [2, 6],
    [0, 3],
    [0, 6]
  ];
class Ragdoll {
  constructor(per, g, vel, hit, hitV, floor) {
    this.per = per;
    per.mesh.forEach(m => (m.frustumCulled = false));
    this.g = g;
    g.updateMatrixWorld(true);
    this.p = [];
    this.o = [];
    const b = per.b;
    for (const n of RP) {
      const v = per.pos(n, new V3());
      if (n === 'Head') v.y += 0.16 * g.scale.x;
      this.p.push(v);
    }
    this.o = this.p.map((v, i) => {
      const o = v.clone().addScaledVector(vel, -1 / 60);
      const d = hit ? Math.exp((-v.distanceToSquared(hit) * 5) / g.scale.x) : 0;
      return o.addScaledVector(hitV, -d / 60).add(new V3(rand(-0.01, 0.01), 0, rand(-0.01, 0.01)));
    });
    this.L = RL.map(([i, j]) => this.p[i].distanceTo(this.p[j]));
    this.q0 = b.Pelvis.getWorldQuaternion(new T.Quaternion());
    this.b0 = this.basis().invert();
    this.fl = floor;
    this.gf = RP.map(() => floor);
    {
      const x = new V3().crossVectors(
          new V3().subVectors(this.p[9], this.p[12]),
          new V3().subVectors(this.p[1], this.p[0])
        ),
        y = g.rotation.y;
      this.fw = x.x * -Math.sin(y) + x.z * -Math.cos(y) < 0 ? -1 : 1;
    }
    this.t = 0;
    this.pq = b.Pelvis.parent.getWorldQuaternion(new T.Quaternion()).invert();
    this.off = per.pos('Pelvis', new V3()).sub(this.p[0]);
  }
  basis() {
    const p = this.p,
      x = new V3().subVectors(p[9], p[12]).normalize(),
      y = new V3().subVectors(p[1], p[0]).normalize(),
      z = new V3().crossVectors(x, y).normalize();
    y.crossVectors(z, x);
    return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z));
  }
  step(dt) {
    this.t += dt;
    if (this.t > 4.5) return;
    const s = this.g.scale.x,
      n = Math.max(1, Math.round(dt * 60));
    for (let k = 0; k < Math.min(n, 3); k++) {
      for (let i = 0; i < 15; i++) {
        const p = this.p[i],
          o = this.o[i],
          vx = (p.x - o.x) * 0.985,
          vy = (p.y - o.y) * 0.985,
          vz = (p.z - o.z) * 0.985;
        o.copy(p);
        p.x += vx;
        p.y += vy - 18 / 3600;
        p.z += vz;
      }
      for (let it = 0; it < 7; it++) {
        RL.forEach(([i, j], c) => {
          const a = this.p[i],
            b = this.p[j];
          _a.subVectors(b, a);
          const l = _a.length() || 1e-5,
            soft = c >= 16 ? 0.35 : 1;
          _a.multiplyScalar(((l - this.L[c]) / l) * 0.5 * soft);
          a.add(_a);
          b.sub(_a);
        });
        // knees and elbows keep a minimum opening
        for (const [a, b] of [
          [3, 5],
          [6, 8],
          [9, 11],
          [12, 14]
        ]) {
          const A = this.p[a],
            B = this.p[b],
            m = 0.42 * s * (a > 8 ? 1.25 : 1) * 0.72;
          _a.subVectors(B, A);
          const l = _a.length() || 1e-5;
          if (l < m) {
            _a.multiplyScalar(((l - m) / l) * 0.5);
            A.add(_a);
            B.sub(_a);
          }
        }
        if (it > 3) {
          const F_ = _c
            .crossVectors(_a.subVectors(this.p[9], this.p[12]), _b.subVectors(this.p[1], this.p[0]))
            .normalize()
            .multiplyScalar(this.fw);
          for (const [a, k, b, g] of [
            [9, 10, 11, 1],
            [12, 13, 14, 1],
            [3, 4, 5, -1],
            [6, 7, 8, -1]
          ]) {
            const A = this.p[a],
              K = this.p[k],
              B = this.p[b],
              d =
                ((K.x - (A.x + B.x) / 2) * F_.x +
                  (K.y - (A.y + B.y) / 2) * F_.y +
                  (K.z - (A.z + B.z) / 2) * F_.z) *
                  g -
                (g > 0 ? 0.012 : -0.05) * s;
            if (d < 0) {
              K.addScaledVector(F_, -d * g * 0.5);
              A.addScaledVector(F_, d * g * 0.12);
              B.addScaledVector(F_, d * g * 0.38);
            }
          }
        }
        for (let i = 0; i < 15; i++) {
          const p = this.p[i],
            r = (i < 2 ? 0.13 : i === 2 ? 0.1 : 0.06) * s;
          if (it === 6) {
            const ox = p.x,
              oz = p.z,
              q = move(p, r * 0.9, r, r * 0.6);
            this.gf[i] = Math.max(q, H(p.x, p.z));
            if (p.x !== ox || p.z !== oz) {
              const o = this.o[i];
              o.x = lerp(o.x, p.x, 0.6);
              o.z = lerp(o.z, p.z, 0.6);
            }
          }
          const f = Math.max(this.gf[i] ?? this.fl, H(p.x, p.z)) + r;
          if (p.y < f) {
            p.y = f;
            const o = this.o[i];
            o.x += (p.x - o.x) * 0.42;
            o.z += (p.z - o.z) * 0.42;
          }
        }
      }
    }
    const b = this.per.b,
      p = this.p,
      q = this.basis().multiply(this.b0).multiply(this.q0);
    b.Pelvis.quaternion.copy(this.pq).multiply(q);
    _b.copy(p[0]);
    b.Pelvis.parent.updateWorldMatrix(true, false);
    b.Pelvis.position.copy(b.Pelvis.parent.worldToLocal(_b));
    b.Pelvis.updateWorldMatrix(false, true);
    const d = new V3(),
      P2 = (a, c, i, j, w = 1) => {
        point(b[a], b[c], d.subVectors(p[j], p[i]), w);
        b[a].updateWorldMatrix(false, true);
      };
    P2('Spine', 'Neck', 0, 1);
    P2('Neck', 'Head', 1, 2, 0.8);
    for (const [s, k] of [
      ['L', 3],
      ['R', 6]
    ]) {
      P2(s + '_UpperArm', s + '_Forearm', k, k + 1);
      P2(s + '_Forearm', s + '_Hand', k + 1, k + 2);
    }
    for (const [s, k] of [
      ['L', 9],
      ['R', 12]
    ]) {
      P2(s + '_Thigh', s + '_Calf', k, k + 1);
      P2(s + '_Calf', s + '_Foot', k + 1, k + 2);
    }
  }
}
