/* ---------- the front page: the town itself, with the name standing in the sky behind it ---------- */
const RMO = matchMedia('(prefers-reduced-motion:reduce)').matches;
// c: where the camera stands (y above the ground), l: what it looks at, f: lens, n: lens on a tall screen
const TSH = {
  home: { c: [-5, 0.62, 31], l: [1.6, 9.6, -30], f: 48, n: 66 },
  grave: { c: [35, 1.5, -57.5], l: [27, 1.2, -64.5], f: 50 },
  forge: { c: [21.6, 1.6, 11.6], l: [17.6, 3.4, 8.5], f: 52 },
  keys: { c: [3, 0.9, 33], l: [-13, 4, 24], f: 50 },
  cred: { c: [-6, 13, -44], l: [-4, 1, 20], f: 52 }
};
const TI = {
  k: 'home',
  w: new V3(),
  c: new V3(),
  l: new V3(),
  f: 50,
  t: 0,
  px: 0,
  py: 0,
  mx: 0,
  my: 0,
  dr: null,
  idle: 99,
  az: 9 * D2R,
  el: 20 * D2R,
  m: null,
  a: 0,
  al: 0,
  pane: null,
  out: 0,
  used: 0
};
const SETK = 'nailed-sun-set',
  TSIZE = [1, 1.15, 1.3],
  textSize = () => document.documentElement.style.setProperty('--ts', OPT.ts);
try {
  const s = JSON.parse(localStorage.getItem(SETK) || 'null');
  if (s) {
    sens = +s.sens || sens;
    vol = s.vol >= 0 ? +s.vol : vol;
    if (s.fov >= 60 && s.fov <= 100) OPT.fov = +s.fov;
    OPT.inv = s.inv ? 1 : 0;
    if (s.shk >= 0 && s.shk <= 1) OPT.shk = +s.shk;
    OPT.spd = s.spd ? 1 : 0;
    if (TSIZE.includes(+s.ts)) OPT.ts = +s.ts;
    OPT.keys = goodKeys(s.keys);
  }
} catch (e) {}
textSize();
const keepSet = () => {
  try {
    localStorage.setItem(SETK, JSON.stringify({ sens, vol, ...OPT }));
  } catch (e) {}
};
function tiText() {
  const tall = W / Hh < 1.05,
    L = tall ? ['The', 'nailed', 'sun'] : ['The nailed sun'],
    c = document.createElement('canvas'),
    g = c.getContext('2d'),
    S = tall ? 300 : 330,
    F = `600 ${S}px "Grenze Gotisch",Georgia,serif`;
  g.font = F;
  const w = Math.max(...L.map(s => g.measureText(s).width)),
    lh = S * 0.8;
  c.width = Math.ceil(w + 90);
  c.height = Math.ceil(lh * L.length + S * 0.42);
  g.font = F;
  g.textBaseline = 'alphabetic';
  g.fillStyle = '#fff';
  L.forEach((s, i) => g.fillText(s, 45, S * 0.84 + i * lh));
  const t = new T.CanvasTexture(c);
  t.anisotropy = 8;
  t.generateMipmaps = true;
  t.minFilter = T.LinearMipmapLinearFilter;
  const m = new T.Mesh(
    new T.PlaneGeometry(1, 1),
    new T.MeshBasicMaterial({
      map: t,
      transparent: true,
      alphaTest: 0.45,
      fog: false,
      toneMapped: false,
      opacity: 0
    })
  );
  m.userData.ar = c.width / c.height;
  m.userData.tall = tall;
  m.renderOrder = 5;
  m.frustumCulled = false;
  return m;
}
const tiC = (s, o) => o.set(s.c[0], H(s.c[0], s.c[2]) + s.c[1], s.c[2]);
function tiPlace() {
  if (TI.m) {
    scene.remove(TI.m);
    TI.m.material.map.dispose();
    TI.m.geometry.dispose();
  }
  const m = (TI.m = tiText()),
    s = TSH.home,
    c = tiC(s, new V3()),
    d = new V3(...s.l).sub(c).normalize(),
    r = new V3().crossVectors(d, UPV).normalize(),
    u = new V3().crossVectors(r, d),
    D = 116,
    h = 2 * D * Math.tan(((m.userData.tall ? s.n : s.f) * D2R) / 2),
    w = (h * W) / Hh,
    tw = m.userData.tall ? w * 0.8 : Math.min(w * 0.84, h * 0.66 * m.userData.ar);
  m.scale.set(tw, tw / m.userData.ar, 1);
  m.position
    .copy(c)
    .addScaledVector(d, D)
    .addScaledVector(u, h * (m.userData.tall ? 0.235 : 0.205));
  m.lookAt(c);
  scene.add(m);
}
function tiOpen() {
  TI.t = RMO || TST ? 20 : 0;
  tiC(TSH.home, TI.c);
  TI.l.set(...TSH.home.l);
  TI.f = TSH.home.f;
  tiPlace();
  addEventListener('resize', () => {
    if (mode === 'title') tiPlace();
  });
  const el = $('title');
  el.classList.add('in');
  if (TST) el.classList.add('skip');
  [...$('tm').querySelectorAll('button')]
    .filter(b => !b.hidden)
    .forEach((b, i) => b.style.setProperty('--i', i));
  tiSel($(HASSAVE ? 'cont' : 'new'), 1);
  $('tips').textContent = inp.touch ? 'Drag the sun' : 'Drag the sun. It does what you tell it.';
}
/* one frame of it */
function tiFrame(dt, rdt) {
  TI.t += rdt;
  const s = TSH[TI.k],
    tall = W < Hh,
    k = TI.k === 'home' ? 1.6 : 1.9;
  P.p.set(62, 2, 74);
  if (!TI.dr && (TI.idle += rdt) > 9) {
    TI.az = damp(TI.az, (9 + Math.sin(TIME * 0.11) * 4) * D2R, 0.35, rdt);
    TI.el = damp(TI.el, (20 + Math.sin(TIME * 0.15) * 2.2) * D2R, 0.35, rdt);
  }
  const up = RMO ? 1 : ss(0, 5.5, TI.t);
  SUN.taz = SUN.az = damp(SUN.az, TI.az, 7, rdt);
  SUN.tel = SUN.el = damp(SUN.el, lerp(1.5 * D2R, TI.el, up), 7, rdt);
  updSky();
  TI.px = damp(TI.px, TI.mx, 2.2, rdt);
  TI.py = damp(TI.py, TI.my, 2.2, rdt);
  tiC(s, TI.w);
  TI.c.x = damp(TI.c.x, TI.w.x, k, rdt);
  TI.c.y = damp(TI.c.y, TI.w.y, k, rdt);
  TI.c.z = damp(TI.c.z, TI.w.z, k, rdt);
  TI.l.x = damp(TI.l.x, s.l[0], k * 1.15, rdt);
  TI.l.y = damp(TI.l.y, s.l[1], k * 1.15, rdt);
  TI.l.z = damp(TI.l.z, s.l[2], k * 1.15, rdt);
  TI.f = damp(TI.f, tall ? s.n || s.f + 16 : s.f, k, rdt);
  const b = RMO ? 0 : 1,
    rise = (1 - ss(0, 6, TI.t)) * b;
  cam.position.set(
    TI.c.x + TI.px * 1.1 + Math.sin(TIME * 0.21) * 0.35 * b,
    TI.c.y + TI.py * 0.35 + Math.sin(TIME * 0.33) * 0.06 * b - rise * 0.3,
    TI.c.z + rise * 9
  );
  cam.lookAt(TI.l.x + TI.px * 0.3, TI.l.y - rise * 5, TI.l.z);
  cam.fov = TI.f;
  cam.updateProjectionMatrix();
  if (TI.m) {
    TI.al = damp(TI.al, TI.k === 'home' ? ss(1, 3.4, TI.t) : 0, TI.k === 'home' ? 4.5 : 6, rdt);
    const n = SUN.night,
      q = ss(-0.1, 0.55, cam.getWorldDirection(_v).dot(SUN.dir)) * (1 - n);
    cU.tOn.value = 1;
    TI.m.material.opacity = TI.al;
    TI.m.material.alphaTest = Math.min(0.45, TI.al * 0.45);
    TI.m.material.color.setRGB(1000, 0, 0);
    cU.tCol.value.set(
      lerp(lerp(1.9, 0.55, n), 0.012, q),
      lerp(lerp(1.55, 0.62, n), 0.005, q),
      lerp(lerp(1.02, 0.8, n), 0.003, q)
    );
    TI.m.visible = TI.al > 0.004;
  }
  vmShow(0);
  heat = 0;
  if (dt > 0) {
    tiFolk();
    updTown(dt, TIME);
    updBats(dt);
  }
}
/* somebody has to be living here: one man walking home, two talking, the smith at work */
function tiFolk() {
  const g = k => TF.find(n => n.id === k),
    st = (n, x, z, an, to) => {
      n.S = { x, z, yaw: Math.atan2(x - to[0], z - to[1]), an, path: [] };
      n.p.set(x, H(x, z), z);
      n.yaw = n.S.yaw;
      n.st = 'at';
      n.md = 0;
      n.want = 'day';
      n.tm = 1e9;
      n.wv = n.bk = 1e9;
    };
  if (!TI.fk) {
    TI.fk = 1;
    P.q.free = 1;
    st(g('mae'), 4.6, 13.6, 'ftalk', [5.9, 12.9]);
    st(g('edda'), 5.9, 12.9, 'fidle', [4.6, 13.6]);
    const a = g('abel');
    a.S = a.day[0];
    a.p.set(a.S.x, H(a.S.x, a.S.z) + 0.3, a.S.z);
    a.st = 'at';
    a.md = 0;
    a.want = 'day';
    a.tm = 1e9;
    a.wv = a.bk = 1e9;
    for (const k of ['wick', 'june', 'gus', 'moss']) {
      const n = g(k),
        i = ['wick', 'june', 'gus', 'moss'].indexOf(k);
      st(n, [-0.6, -6.4, -9.6, 3.5][i], [19, 2, 27, -16][i], 'idle', [0, 0]);
      n.lp = [
        [
          [-0.2, -22],
          [-0.6, 19]
        ],
        [
          [-6.8, -24],
          [-6.4, 8]
        ],
        null,
        [
          [3.5, -20],
          [2.6, 4]
        ]
      ][i];
    }
  }
  for (const n of TF) {
    n.want = SUN.night > 0.5 ? 'night' : 'day';
    n.dl = 0;
  }
  for (const n of TF)
    if (n.lp && n.st === 'at') {
      n.li = ((n.li || 0) + 1) % 2;
      n.path = [[...n.lp[1 - n.li]]];
      n.st = 'go';
      n.run = 0;
      n.S.x = n.path[0][0];
      n.S.z = n.path[0][1];
    }
}
function tiFolkOff() {
  if (!TI.fk) return;
  delete P.q.free;
  for (const n of TF) {
    n.S = n.home;
    n.p.set(n.home.x, wY() + 0.3, n.home.z);
    n.yaw = n.home.yaw;
    n.st = 'at';
    n.path = [];
    n.md = n.want = n.lp = undefined;
    n.tm = rand(6, 30);
    n.wv = 0;
    n.bk = rand(5, 20);
    n.hold = 0;
  }
}
/* the list */
const TD = {
  cont: () => (SAVEN ? SAVEN + ' ' : '') + saveLine(HASSAVE),
  new: () =>
    SAVEN && !HASSAVE
      ? SAVEN + ' You can start again from here.'
      : HASSAVE
        ? 'Wake up in the ground again, and lose the saved game.'
        : 'It has been ten past four on Thursday for forty years. The cult that stopped the sun cannot be hurt while it shines on them. So take hold of it, and move it.',
  tset: () => 'Look speed, sound, text size, graphics and aiming.',
  tkey: () =>
    inp.touch ? 'Where your thumbs go.' : 'Mouse and keyboard, or a controller. Every key can be changed.',
  tcred: () => 'Everyone whose work is in this desert.'
};
const NUMW = ['None', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight'];
function saveLine(s, sh) {
  if (!s) return '';
  let nm = 'Vesper',
    bd = 1e9;
  const [x, , z] = s.x || [0, 0, 0];
  for (const k in SITES) {
    const q = SITES[k],
      d = Math.hypot(q.x - x, q.z - z);
    if (d < bd) {
      bd = d;
      nm = q.name;
    }
  }
  const m = Math.round((s.time || 0) / 60),
    b = Object.keys(PRJ).filter(k => s.q && s.q['b_' + k]).length;
  return `Level ${s.lv || 1}, ${m < 1 ? 'just begun' : m < 90 ? m + (m === 1 ? ' minute in' : ' minutes in') : (m / 60).toFixed(1) + ' hours in'}, near ${nm}.${sh ? '' : ' '}${sh ? '' : s.won ? 'The sun is free.' : `${NUMW[s.nails || 0]} of the three nails pulled.`}${b ? ` ${NUMW[b]} ${b === 1 ? 'thing' : 'things'} mended in town.` : ''}`;
}
function tiSel(b, q) {
  if (!b || b === TI.b) return;
  TI.b = b;
  for (const e of $('tm').querySelectorAll('button')) e.classList.toggle('on', e === b);
  $('tk').style.transform =
    `translateY(${b.offsetTop + b.offsetHeight / 2 - $('tk').offsetHeight / 2}px) rotate(${[...$('tm').children].indexOf(b) * 45}deg)`;
  const d = $('td');
  d.style.opacity = 0;
  clearTimeout(TI.to);
  TI.to = setTimeout(
    () => {
      d.textContent = TD[b.id]();
      d.style.opacity = 1;
    },
    q ? 0 : 140
  );
  if (!q) tone(210, 0.09, 0.035, 'triangle', 170);
}
const tiBtns = () =>
  [...(TI.pane ? $('tp').querySelectorAll('button') : $('tm').querySelectorAll('button'))].filter(
    b => !b.hidden
  );
function tiMove(n) {
  if (TI.pane) {
    const a = tiBtns(),
      i = a.indexOf(document.activeElement);
    a[(i + n + a.length) % a.length].focus();
    return;
  }
  const a = tiBtns(),
    b = a[(a.indexOf(TI.b) + n + a.length) % a.length];
  tiSel(b);
  b.focus({ preventScroll: true });
}
function tiWake() {
  if (TI.aw) return;
  TI.aw = 1;
  initAudio();
  if (SFX.master) SFX.master.gain.value = vol;
  TI.t = Math.max(TI.t, 2.5);
  $('title').classList.add('skip');
}
const chk = () => tone(150, 0.3, 0.09, 'triangle', 74);
function tiPane(k) {
  TI.pane = k;
  chk();
  const el = $('title'),
    p = $('tp');
  if (!k) {
    el.classList.remove('inr');
    p.hidden = true;
    p.innerHTML = '';
    TI.k = 'home';
    TI.b.focus({ preventScroll: true });
    return;
  }
  el.classList.add('inr');
  TI.k = { set: 'forge', keys: 'keys', cred: 'cred', over: 'grave' }[k];
  p.hidden = false;
  p.innerHTML = `<div>${k === 'over' ? `<h2>Start over?</h2><p>The new game takes the place of your saved one the first time it saves.</p><p>${esc(saveLine(HASSAVE))}</p><div class="bk"><button data-t="new" class="go">Start over</button><button data-t="x">Keep my game</button></div>` : PANE[k]() + '<div class="bk"><button data-t="x">Back</button></div>'}</div>`;
  p.scrollTop = 0;
  fillR(p);
  p.querySelector('[data-t=x]').focus({ preventScroll: true });
}
function tiGo(s) {
  if (TI.out) return;
  TI.out = 1;
  tiWake();
  SFX.bell && SFX.bell(0.5);
  if (!s) TI.k = 'grave';
  $('title').classList.add('out');
  const f = () => {
    // a saved game may be anywhere
    if (s && !HAUL.done) return restHold(f);
    begin(s);
    if (s) P.black = 1.3;
  };
  if (TST || RMO) f();
  else setTimeout(f, s ? 750 : 1300);
}
function tiEnd() {
  tiFolkOff();
  if (TI.m) {
    scene.remove(TI.m);
    TI.m.material.map.dispose();
    TI.m.material.dispose();
    TI.m = null;
  }
  cU.tOn.value = 0;
  $('title').hidden = true;
  $('tp').innerHTML = '';
}
function tiKey(e) {
  const c = kc(e.code);
  tiWake();
  if (['ArrowDown', 'KeyS', 'ArrowUp', 'KeyW'].includes(c)) {
    e.preventDefault();
    tiMove(c === 'ArrowDown' || c === 'KeyS' ? 1 : -1);
  } else if (c === 'Escape' && TI.pane) tiPane(null);
  else if (
    (c === 'Enter' || c === 'Space') &&
    !e.repeat &&
    !TI.pane &&
    document.activeElement?.tagName !== 'BUTTON'
  ) {
    e.preventDefault();
    TI.b.click();
  }
}
/* shared by the front page and the pause screen */
const rng_ = (id, t, a, b, s, v, f) =>
    `<label for="${id}">${t}<input id="${id}" type="range" min="${a}" max="${b}" step="${s}" value="${v}"><output for="${id}">${f(v)}</output></label>`,
  pct = v => Math.round(v * 100) + '%',
  tms = v => (+v).toFixed(1) + 'x',
  deg = v => Math.round(v) + '°',
  seg = (t, a, o, on) =>
    `<div>${t}<span class="sg">${o.map(([k, n]) => `<button data-a="${a}" data-v="${k}" class="${k === on ? 'on' : ''}" aria-pressed="${k === on}">${n}</button>`).join('')}</span></div>`;
const PANE = {
  set: () =>
    `<h2>Settings</h2><div class="sf">${rng_('sens', 'Look speed', 0.3, 2.5, 0.1, sens, tms)}${rng_('vol', 'Sound', 0, 1, 0.05, vol, pct)}${rng_('fov', 'Field of view', 60, 100, 1, OPT.fov, deg)}${rng_('shk', 'Screen shake', 0, 1, 0.05, OPT.shk, pct)}${seg(
      'Look up and down',
      'inv',
      [
        ['0', 'Normal'],
        ['1', 'Inverted']
      ],
      String(OPT.inv)
    )}${seg(
      'Text size',
      'ts',
      TSIZE.map((v, i) => [String(v), ['Normal', 'Large', 'Larger'][i]]),
      String(OPT.ts)
    )}${seg(
      'Graphics',
      'ql',
      Object.keys(QT).map(k => [k, k[0].toUpperCase() + k.slice(1)]),
      QN
    )}${HALF !== (QN === 'low' || QN === 'medium') && !TST ? `<p class="nt">Reload the page to ${HALF ? 'bring back the sharper textures' : 'use lighter textures and less memory'}.</p>` : ''}${seg(
      'Speed read-out',
      'spd',
      [
        ['0', 'Off'],
        ['1', 'On']
      ],
      String(OPT.spd)
    )}${
      inp.touch
        ? ''
        : seg(
            'Aim',
            'aimt',
            [
              ['hold', 'Hold'],
              ['tap', 'Tap']
            ],
            AIMT ? 'tap' : 'hold'
          )
    }${
      mode === 'title'
        ? ''
        : seg(
            'Thirst',
            'thirst',
            [
              ['on', 'On'],
              ['off', 'Off']
            ],
            P.q.ez === 1 ? 'off' : 'on'
          )
    }</div>`,
  keys: () =>
    `<h2>Controls</h2>${inp.touch ? '' : '<p class="nt" id="kq" aria-live="polite">Choose a key to change it.</p>'}<dl class="ks">${(inp.touch
      ? TKEYS
      : KEYS
    )
      .map(
        k =>
          `<dt>${Array.isArray(k[0]) ? k[0].map(c => `<button class="kb" data-a="key" data-k="${c}" aria-label="${esc(k[1])}: ${esc(kn(c))}. Change">${esc(kn(c))}</button>`).join('') : k[0]}</dt><dd>${k[1]}</dd>`
      )
      .join(
        ''
      )}</dl>${inp.touch ? '' : `<button class="kr" data-a="keys0" ${Object.keys(OPT.keys).length ? '' : 'hidden'}>Put every key back</button>`}`,
  cred: () => `<h2>Credits</h2><div class="cr">${CREDITS.map(p => `<p>${p}</p>`).join('')}</div>`
};
const fillR = o => {
  for (const r of o.querySelectorAll('input[type=range]'))
    r.style.setProperty('--v', ((r.value - r.min) / (r.max - r.min)) * 100 + '%');
};
function setIn(e) {
  const t = e.target;
  if (t.id === 'sens') sens = +t.value;
  if (t.id === 'vol') {
    vol = +t.value;
    if (SFX.master) SFX.master.gain.value = vol;
  }
  if (t.id === 'fov') OPT.fov = +t.value;
  if (t.id === 'shk') OPT.shk = +t.value;
  if (t.type === 'range') {
    t.style.setProperty('--v', ((t.value - t.min) / (t.max - t.min)) * 100 + '%');
    const o = t.parentNode.querySelector('output');
    if (o) o.textContent = ({ vol: pct, shk: pct, fov: deg }[t.id] || tms)(t.value);
    keepSet();
  }
}
// changing a key: press the button, then the new key
let keyW = null;
const keyShow = b => {
  const at = b.closest('.ks,.pn,#tp>div'),
    box = at.closest('.pn,#tp>div') || at;
  for (const q of box.querySelectorAll('.kb')) {
    q.textContent = kn(q.dataset.k);
    q.setAttribute(
      'aria-label',
      q.closest('dt').nextSibling.textContent + ': ' + kn(q.dataset.k) + '. Change'
    );
    q.classList.toggle('on', !!keyW && q.dataset.k === keyW.c);
  }
  box.querySelector('.kr').hidden = !Object.keys(OPT.keys).length;
  return box.querySelector('#kq');
};
function keyAsk(b) {
  keyW = { c: b.dataset.k, b };
  keyShow(b).textContent = 'Press the new key. Escape leaves it as it was.';
  b.textContent = '...';
}
function keyBack(b) {
  OPT.keys = {};
  keyW = null;
  keepSet();
  keyShow(b).textContent = 'Every key is back where it started.';
}
addEventListener(
  'keydown',
  e => {
    if (!keyW) return;
    if (!keyW.b.isConnected) {
      keyW = null;
      return;
    }
    e.preventDefault();
    e.stopImmediatePropagation();
    if (e.repeat) return;
    const { c, b } = keyW,
      was = kc(e.code),
      esc_ = e.code === 'Escape';
    if (!esc_ && !setKey(c, e.code)) {
      $('kq').textContent = 'That key is taken for good. Press another.';
      return;
    }
    keyW = null;
    inp.k = {};
    keepSet();
    const o = !esc_ && was !== c && KEYS.some(k => Array.isArray(k[0]) && k[0].includes(was));
    keyShow(b).textContent = esc_
      ? 'Choose a key to change it.'
      : o
        ? `Done. The two have changed places: the other one is now ${kn(was)}.`
        : 'Done.';
  },
  true
);
const SEGA = {
  ts: v => {
    OPT.ts = +v;
    textSize();
    keepSet();
  },
  ql: v => {
    tick.man = 1;
    setQ(v);
    hsize();
  },
  inv: v => {
    OPT.inv = +v;
    keepSet();
  },
  spd: v => {
    OPT.spd = +v;
    keepSet();
  },
  aimt: v => {
    AIMT = v === 'tap';
    inp.aim = false;
    try {
      localStorage.setItem('nailed-sun-aim', v);
    } catch (e) {}
  },
  thirst: v => {
    P.q.ez = v === 'off' ? 1 : 0;
  }
};
function segGo(b) {
  SEGA[b.dataset.a](b.dataset.v);
  for (const q of b.parentNode.children) {
    q.classList.toggle('on', q === b);
    q.setAttribute('aria-pressed', q === b);
  }
  tone(260, 0.08, 0.03, 'triangle', 210);
}
{
  const el = $('title'),
    tm = $('tm');
  tm.addEventListener('pointerover', e => {
    const b = e.target.closest('button');
    if (b) tiSel(b);
  });
  tm.addEventListener('focusin', e => {
    const b = e.target.closest('button');
    if (b) tiSel(b);
  });
  $('cont').onclick = () => tiGo(HASSAVE);
  $('new').onclick = () => (HASSAVE && !TST ? tiPane('over') : tiGo(null));
  $('tset').onclick = () => tiPane('set');
  $('tkey').onclick = () => tiPane('keys');
  $('tcred').onclick = () => tiPane('cred');
  $('tp').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.a === 'key') keyAsk(b);
    else if (b.dataset.a === 'keys0') keyBack(b);
    else if (b.dataset.a) segGo(b);
    else if (b.dataset.t === 'x') tiPane(null);
    else if (b.dataset.t === 'new') tiGo(null);
  });
  $('tp').addEventListener('input', setIn);
  el.addEventListener('pointerdown', e => {
    tiWake();
    if (e.target !== el) return;
    el.setPointerCapture(e.pointerId);
    TI.dr = [e.clientX, e.clientY];
    TI.idle = 0;
    el.classList.add('grab');
    if (TI.used++ > 0) $('tips').style.opacity = 0;
  });
  el.addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse') {
      TI.mx = (e.clientX / innerWidth) * 2 - 1;
      TI.my = 1 - (e.clientY / innerHeight) * 2;
    }
    if (!TI.dr) return;
    const r = ((TI.f * D2R) / innerHeight) * 1.15;
    TI.az += (e.clientX - TI.dr[0]) * r;
    TI.el = clamp(TI.el - (e.clientY - TI.dr[1]) * r, -14 * D2R, 64 * D2R);
    TI.dr = [e.clientX, e.clientY];
    TI.idle = 0;
  });
  const up = () => {
    TI.dr = null;
    el.classList.remove('grab');
  };
  el.addEventListener('pointerup', up);
  el.addEventListener('pointercancel', up);
}
/* while it loads */
const LT = [
  'A cultist in the sun cannot be hurt. A cultist in the shade is only a man.',
  'Dig where the ground is raised. Dig where a map tells you to. Dig where somebody has written that you should not.',
  'The dead of Vesper come out at night. They are better company than the living.',
  'Rattlesnakes warn you once.',
  'They pray facing the sun. Their shadows point at where they are not looking.',
  'Mirrors throw sunlight. So can you, if you turn the mirror.',
  'Crouch, and he will take longer to be sure of you.',
  'Mend something in town and somebody will thank you for it.',
  'A horse that trusts you comes when you whistle.',
  'Drink before you are thirsty.',
  'A tall rock throws a long shadow. Bring the sun down behind it, and the men on the far side are only men.',
  'Every high place has a road up, a rope down, and somebody already standing on it.',
  'From the top you can see what is worth walking to.'
];
let ltI = (Math.random() * LT.length) | 0;
$('lp').textContent = LT[ltI];
const ltT = setInterval(() => {
  $('lp').textContent = LT[(ltI = (ltI + 1) % LT.length)];
}, 5200);
function ldShow(k) {
  $('ldisc').style.transform = `translateY(${220 * (1 - k)}px)`;
  $('lnail').style.transform = `translateY(${-70 + 70 * k}px)`;
}
function ldEnd() {
  clearInterval(ltT);
  ldShow(1);
  const l = $('load');
  if (TST || RMO) {
    l.hidden = true;
    return;
  }
  l.classList.add('done');
  setTimeout(() => {
    l.hidden = true;
  }, 1200);
}
