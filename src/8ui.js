/* ---------- one book: pack, making, map, jobs, pages. Tab opens it, Q and E turn it ---------- */
const BKT = [
  ['pack', 'Pack'],
  ['craft', 'Make'],
  ['map', 'Map'],
  ['jobs', 'Jobs'],
  ['finds', 'Finds'],
  ['pages', 'Pages']
];
let bkLast = 'pack';
function book(k) {
  k = k || bkLast;
  bkLast = k === 'craft' ? 'pack' : k;
  if (k === 'pack' || k === 'craft') pack(k);
  else if (k === 'map') map();
  else if (k === 'jobs') jobs();
  else if (k === 'finds') finds();
  else journal(P.pages[P.pages.length - 1]);
}
const bkHead = k =>
  `<header class="bh"><nav role="tablist" aria-label="Book">${BKT.map(([i, n]) => `<button role="tab" data-a="bk" data-k="${i}" class="${i === k ? 'on' : ''}" aria-selected="${i === k}">${n}</button>`).join('')}</nav><button class="bx" data-a="close">Close</button></header>`;
const bkOpen = (k, html, close) => {
  const w = ov;
  openOv('book', `<div class="bw">${bkHead(k)}<div class="bb ${k}">${html}</div></div>`, close);
  OV.dataset.k = k;
  {
    const b = OV.querySelector('.bh .on');
    if (b) b.focus({ preventScroll: true });
  }
  if (w !== 'book') noiseHit(0.22, 3400, 0.16, 'highpass', 0.7, 0.6, false);
};
function bkTurn(n) {
  const i = BKT.findIndex(b => b[0] === OV.dataset.k);
  book(BKT[(i + n + BKT.length) % BKT.length][0]);
  noiseHit(0.16, 3000, 0.12, 'highpass', 0.7, 0.6, false);
}
/* pages */
const PGN = () => NOTEN;
function journal(sel) {
  const k = P.pages;
  bkOpen(
    'pages',
    `<nav class="pl_">${k.length ? k.map(i => `<button data-a="page" data-p="${i}" class="${i === sel ? 'on' : ''}">${esc(NOTES[i][0])}</button>`).join('') : '<p>No pages yet. Look on counters and tables, and in empty beds.</p>'}<p class="ct">${k.length} of ${NOTEN} found</p></nav><div class="paper">${sel ? noteHTML(sel) + `<button class="rd" data-a="rdo" data-p="${sel}">Read it aloud</button>` : '<h2>Loose pages</h2><p>What the people of Vesper wrote down, once nobody could tell one day from the next.</p>'}</div>`
  );
}
/* jobs */
const WHO = {
  gus: 'Gus',
  abel: 'Abel',
  edda: 'Edda',
  wick: 'Wick',
  moss: 'Moss',
  mae: 'Mae',
  june: 'June',
  tobias: 'Tobias',
  ruth: 'Ruth Calloway, after dark',
  cobb: 'Sheriff Cobb, after dark',
  odile: 'Odile, after dark'
};
const OLDJ = () =>
  [
    P.q.clara === 1 && [
      "Clara's ring",
      'Stand the sun in the south, a touch to the west, a third of the way up. Dig where the steeple points.'
    ],
    P.q.pim === 1 && ["Pim's marbles", P.marbles + ' of 5. They shine at night, around the town.'],
    P.q.ruth === 1 && ["Ruth's history", P.pages.length + ' of 14 pages.'],
    P.q.cobb === 1 && ['The warrant sheet', P.bounty + ' of 4 names struck off.'],
    ...TF.filter(n => KEEP[n.id] && P.q['ka_' + n.id] && !P.q['kd_' + n.id]).map(n => [
      KEEP[n.id].n[0].toUpperCase() + KEEP[n.id].n.slice(1),
      (P.q['kf_' + n.id] ? 'Take it back to ' : 'For ') +
        n.n +
        (P.q['kf_' + n.id] ? '.' : ', at ' + SITES[KEEP[n.id].s].name + '.')
    ])
  ].filter(Boolean);
function jobs() {
  const m = mainStep(),
    act = Object.keys(P.ms).filter(msOn),
    av = Object.keys(MS).filter(k => k !== 'board' && !P.ms[k] && MS[k].need()),
    dn = Object.keys(P.ms).filter(msDid),
    st = k => {
      const S = MS[k].steps[P.ms[k].s];
      return typeof S.t === 'function' ? S.t(P.ms[k], RT[k] || {}) : S.t;
    },
    row = (k, t, d, b, on) =>
      `<li class="${on ? 'on' : ''}"><button data-a="trk" data-k="${k}"><b>${esc(t)}</b><span>${esc(d)}</span><em>${on ? 'Following' : 'Follow'}</em></button>${b || ''}</li>`;
  const ks =
    P.stage >= 4 && P.nails < 3
      ? `<div class="nl">${NAILS.map((n, i) => `<button data-a="trn" data-k="${i}" class="${n.out ? 'out' : P.trkN === i ? 'on' : ''}" ${n.out ? 'disabled' : ''}><b>${NQ[i][1]}</b><span>${n.out ? 'Pulled' : n.ready ? 'The nail is loose' : n.name}</span></button>`).join('')}</div>`
      : '';
  bkOpen(
    'jobs',
    `<div class="jl"><h2>${esc(m.c)}</h2><ul>${row('main', m.t, m.opt ? 'If you like: ' + m.opt : 'The long way round', ks, P.trk === 'main')}</ul>${act.length ? `<h2>In hand</h2><ul>${act.map(k => row(k, MS[k].n, st(k), `<button class="dr" data-a="drp" data-k="${k}">Give it up</button>`, P.trk === k)).join('')}</ul>` : ''}</div><div class="jr"><h2>People with something to say</h2>${av.length ? `<ul>${av.map(k => `<li><b>${WHO[MS[k].by]}</b><span>${esc(MS[k].n)}</span></li>`).join('')}</ul>` : '<p>Nobody needs you just now. The board outside the Last Call usually does.</p>'}${freeT() && P.q.brief ? `<p>The board: ${P.bn || 0} done.</p>` : ''}${
      OLDJ().length
        ? `<h2>Promises</h2><ul>${OLDJ()
            .map(q => `<li><b>${esc(q[0])}</b><span>${esc(q[1])}</span></li>`)
            .join('')}</ul>`
        : ''
    }${dn.length ? `<h2>Done</h2><p>${dn.map(k => esc(MS[k].n)).join(', ')}.</p>` : ''}</div>`
  );
}
/* ---------- the map: ink on paper, filled in as you walk ---------- */
const MPS = 700,
  FGN = 70;
P.fog = '';
let FOG = null,
  fogT = 0,
  mapCv = null,
  fogCv = null;
const MV = { x: 0, z: 0, s: 1, sel: null, drag: null };
function fogGet() {
  if (FOG) return FOG;
  FOG = new Uint8Array(FGN * FGN);
  if (P.fog) {
    const b = atob(P.fog);
    for (let i = 0; i < FGN * FGN; i++) FOG[i] = (b.charCodeAt(i >> 3) >> (i & 7)) & 1;
  } else
    for (const k in P.found) {
      const s = SITES[k];
      if (s) fogSee(s.x, s.z, s.r + 38);
    }
  return FOG;
}
const fogPack = () => {
  const F_ = fogGet();
  let s = '';
  for (let i = 0; i < FGN * FGN; i += 8) {
    let v = 0;
    for (let j = 0; j < 8; j++) v |= (F_[i + j] || 0) << j;
    s += String.fromCharCode(v);
  }
  return (P.fog = btoa(s));
};
function fogSee(x, z, r) {
  const F_ = FOG,
    c = MPS / FGN,
    i0 = Math.max(0, Math.floor((x - r) / c + FGN / 2)),
    i1 = Math.min(FGN - 1, Math.ceil((x + r) / c + FGN / 2)),
    j0 = Math.max(0, Math.floor((z - r) / c + FGN / 2)),
    j1 = Math.min(FGN - 1, Math.ceil((z + r) / c + FGN / 2));
  for (let j = j0; j <= j1; j++)
    for (let i = i0; i <= i1; i++)
      if (!F_[j * FGN + i] && Math.hypot((i + 0.5 - FGN / 2) * c - x, (j + 0.5 - FGN / 2) * c - z) < r) {
        F_[j * FGN + i] = 1;
        fogCv = null;
      }
}
function updFog(dt) {
  if ((fogT -= dt) > 0 || UG || mode !== 'play') return;
  fogT = 0.6;
  fogGet();
  const h = P.p.y - H(0, 0);
  fogSee(P.p.x, P.p.z, 46 + clamp(h * 3.2, 0, 95));
}
function mapInk() {
  const n = 1000,
    c = document.createElement('canvas');
  c.width = c.height = n;
  const g = c.getContext('2d'),
    d = g.createImageData(n, n),
    h = new Float32Array((n + 1) * (n + 1));
  for (let y = 0; y <= n; y++)
    for (let x = 0; x <= n; x++) h[y * (n + 1) + x] = H((x / n - 0.5) * MPS, (y / n - 0.5) * MPS);
  const N = n + 1,
    cl = clamp;
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const i = y * N + x,
        a = h[i],
        dx = h[i + 1] - a,
        dz = h[i + N] - a,
        sl = Math.hypot(dx, dz) / (MPS / n),
        X = (x / n - 0.5) * MPS,
        Z = (y / n - 0.5) * MPS,
        k = (y * n + x) * 4;
      const p = fbm(X * 0.02, Z * 0.02, 3, 0, 71),
        q = hsh(x, y, 3);
      let R_ = 236 + p * 22 - 14,
        G_ = 218 + p * 20 - 14,
        B_ = 176 + p * 18 - 14;
      const sh = cl((-dx - dz) * 1.05 + 0.02, -0.34, 0.24);
      R_ += sh * 150;
      G_ += sh * 142;
      B_ += sh * 120;
      const e4 = Math.floor(a / 4),
        ct = Math.floor(h[i + 1] / 4) !== e4 || Math.floor(h[i + N] / 4) !== e4,
        big_ =
          ct &&
          (Math.floor(h[i + 1] / 16) !== Math.floor(a / 16) ||
            Math.floor(h[i + N] / 16) !== Math.floor(a / 16));
      if (sl > 1.05) {
        const hk = Math.sin(((X * dz - Z * dx) / Math.hypot(dx, dz)) * 3.1);
        const w = cl((sl - 1.05) * 1.3, 0, 1) * (hk > 0.1 ? 0.72 : 0.26);
        R_ = R_ * (1 - w) + 72 * w;
        G_ = G_ * (1 - w) + 44 * w;
        B_ = B_ * (1 - w) + 28 * w;
      } else if (ct) {
        const w = big_ ? 0.42 : 0.2;
        R_ = R_ * (1 - w) + 120 * w;
        G_ = G_ * (1 - w) + 74 * w;
        B_ = B_ * (1 - w) + 44 * w;
      }
      const [ad, ah, aw] = arrD(X, Z);
      if (ad < aw + 2 && sl < 1.05) {
        R_ *= 0.93;
        G_ *= 0.9;
        B_ *= 0.86;
      }
      const r = roadD(X, Z)[0];
      if (r < 2.6) {
        const w = r > 1.5 ? 0.5 : 0;
        R_ = R_ * (1 - w) + 110 * w;
        G_ = G_ * (1 - w) + 62 * w;
        B_ = B_ * (1 - w) + 34 * w;
        if (r <= 1.5) {
          R_ += 10;
          G_ += 8;
        }
      }
      R_ += (q - 0.5) * 7;
      G_ += (q - 0.5) * 7;
      B_ += (q - 0.5) * 7;
      d.data[k] = R_;
      d.data[k + 1] = G_;
      d.data[k + 2] = B_;
      d.data[k + 3] = 255;
    }
  g.putImageData(d, 0, 0);
  const px = (x, z) => [(x / MPS + 0.5) * n, (z / MPS + 0.5) * n];
  g.fillStyle = '#6a3018';
  for (const k in HOUSE) {
    const [x, z, a] = HOUSE[k],
      [X, Y] = px(x, z);
    g.save();
    g.translate(X, Y);
    g.rotate(-a);
    g.fillRect(-8, -7, 16, 14);
    g.restore();
  }
  {
    const [X, Y] = px(0, -50);
    g.fillRect(X - 7, Y - 13, 14, 26);
    g.fillRect(X - 13, Y - 6, 26, 7);
  }
  g.strokeStyle = '#5a3420';
  g.lineWidth = 2;
  for (const b of BRG) {
    const A = b.a || b.A || null;
  }
  g.font = '600 17px "Grenze",Georgia,serif';
  g.fillStyle = '#5a3420';
  g.textAlign = 'center';
  for (const q of MESA) {
    const [X, Y] = px(q.x, q.z);
    g.save();
    g.translate(X, Y);
    g.fillText(q.n, 0, 5);
    g.restore();
  }
  g.strokeStyle = '#7a4628';
  g.lineWidth = 3;
  g.strokeRect(10, 10, n - 20, n - 20);
  g.lineWidth = 1;
  g.strokeRect(17, 17, n - 34, n - 34);
  g.save();
  g.translate(n - 92, n - 96);
  g.strokeStyle = g.fillStyle = '#7a4628';
  for (let i = 0; i < 8; i++) {
    g.rotate(PI / 4);
    g.beginPath();
    g.moveTo(0, i % 2 ? -40 : -26);
    g.lineTo(6, -8);
    g.lineTo(-6, -8);
    g.closePath();
    i % 2 ? g.fill() : g.stroke();
  }
  g.beginPath();
  g.arc(0, 0, 8, 0, 7);
  g.fill();
  g.restore();
  g.font = '600 40px "Grenze Gotisch",Georgia,serif';
  g.fillStyle = '#6a3018';
  g.fillText('N', n - 92, n - 142);
  return c;
}
function fogInk() {
  const F_ = fogGet(),
    s = document.createElement('canvas');
  s.width = s.height = FGN;
  const g = s.getContext('2d'),
    d = g.createImageData(FGN, FGN);
  for (let i = 0; i < FGN * FGN; i++) {
    d.data[i * 4] = 206;
    d.data[i * 4 + 1] = 184;
    d.data[i * 4 + 2] = 138;
    d.data[i * 4 + 3] = F_[i] ? 0 : 255;
  }
  g.putImageData(d, 0, 0);
  const c = document.createElement('canvas');
  c.width = c.height = 700;
  const q = c.getContext('2d');
  q.imageSmoothingEnabled = true;
  q.imageSmoothingQuality = 'high';
  q.filter = 'blur(9px)';
  q.drawImage(s, -6, -6, 712, 712);
  q.filter = 'none';
  return c;
}
const MIC = {
  town: 'M3 21V10l5-4 5 4v11M13 21v-8l4-3 4 3v8M7 21v-5h3v5',
  rail: 'M4 5h16M4 19h16M7 3v18M12 3v18M17 3v18',
  glass: 'M12 2l6 7-6 13L6 9zM6 9h12',
  bone: 'M4 8c4-5 12-5 16 0M4 13c4-5 12-5 16 0M6 18c3-4 9-4 12 0',
  spire: 'M9 3h6v3l-1 1-2 15-2-15-1-1z',
  farm: 'M3 12l9-8 9 8M6 10v11h12V10M10 21v-6h4v6',
  wagon: 'M3 13c1-8 17-8 18 0zM6 20a3 3 0 100-6 3 3 0 000 6zM18 20a3 3 0 100-6 3 3 0 000 6z',
  gallow: 'M6 22V3h11v6M6 8l5-5M17 9a2 2 0 100 5 2 2 0 000-5M3 22h9',
  well: 'M5 21V11h14v10zM4 11l8-7 8 7',
  oasis: 'M12 22V10M12 10C8 4 3 7 3 11M12 10c4-6 9-3 9 1M12 10c-1-5-6-6-8-4M12 10c1-5 6-6 8-4',
  ship: 'M3 14h18l-3 7H6zM11 14V3l7 8h-7M11 5l-6 7',
  mine: 'M4 21C4 8 20 8 20 21M9 21c0-6 6-6 6 0',
  obs: 'M4 21h16M6 21v-6a6 6 0 0112 0v6M12 9l6-6',
  tobias: 'M4 20h16M6 20V11l6-5 6 5v9M10 20v-5h4v5',
  stones: 'M4 21l1-9 3-1 1 10M11 21l1-14 3 1v13M17 21l1-10 3 2v8',
  chapel: 'M12 2v6M9.500 4.500h5M6 21V12l6-4 6 4v9M10 21v-5h4v5'
};
const SDS = {
  town: 'Eight houses, one bar, and somebody in all of them.',
  rail: 'Every train in the county, waiting for the same minute.',
  glass: 'Forty mirrors, and somebody in all of those, too.',
  bone: 'It was a sea. Something in it is still here.',
  spire: 'Where the chain comes down.',
  farm: 'The Anselms kept bees, and then they kept indoors.',
  wagon: 'Six families went to look for the night.',
  gallow: 'The hangman is said to be very kind about it.',
  well: 'They filled it with light.',
  oasis: 'Water. Actual water.',
  ship: 'A ship, a long way from anything.',
  mine: 'They struck something bright, and stopped coming up.',
  obs: 'A telescope that wants to be shown the sun.',
  tobias: 'A man, some goats, and a rifle.',
  stones: 'Nine stones that know a tune.',
  chapel: 'A steeple, and under it, a church.'
};
function map() {
  if (!mapCv) mapCv = mapInk();
  if (!fogCv) {
    fogGet();
    fogCv = fogInk();
  }
  const g = goal(),
    gp = g[1],
    me = UG ? ENTR[UG] : [P.p.x, P.p.z],
    busy =
      !!UG || !!CUT || !!SG_ || !!TRN || E.some(e => !e.dead && e.st === 'fight' && e.p.distanceTo(P.p) < 45);
  const pt = (x, z) => `left:${(x / MPS + 0.5) * 100}%;top:${(z / MPS + 0.5) * 100}%`,
    M = [];
  const mk = (x, z, c, t, o = '') => M.push(`<span class="mk ${c}" style="${pt(x, z)}" ${o}>${t}</span>`);
  for (const k in SITES) {
    const s = SITES[k],
      f = P.found[k],
      h = !f && P.hint_ && P.hint_[k];
    if (f || h)
      M.push(
        `<button class="mk site ${f ? '' : 'hn'} ${MV.sel === k ? 'on' : ''}" data-a="mps" data-k="${k}" style="${pt(s.x, s.z)}"><svg viewBox="0 0 24 24"><path d="${MIC[k]}"/></svg><b>${esc(s.name)}</b></button>`
      );
  }
  for (const q of SETS) if (q.k === 'camp') mk(q.x, q.z, 'sm', 'Camp');
  for (const a of FA) if (a.mine && !P.ride) mk(a.p.x, a.p.z, 'sm', esc(a.name));
  if (PED && P.stage >= 4) mk(PED.p.x, PED.p.z, 'sm', 'Peddler');
  if (freeT() && P.q.brief) mk(BRDP[0] + 7, BRDP[1] + 6, 'sm', 'Board');
  if (EVT) mk(EVT.x, EVT.z, 'ev', '');
  {
    const q = nemAt();
    if (q)
      M.push(
        `<span class="mk nmk" style="${pt(q[0], q[1])}"><svg viewBox="0 0 24 24"><path d="M3 13h18M6 13c0-9 12-9 12 0M8 16h.5M15.500 16h.5M9 20c2-2 4-2 6 0"/></svg><b>${esc(NEM.nm.split(',')[0])}, ${NEM.coin} coin</b></span>`
      );
  }
  if (fsAt('pg'))
    for (const i of FS.pg.all())
      if (!P.pages.includes(i)) {
        const q = pgAt(i);
        if (q) M.push(`<span class="mk pgm" style="${pt(q[0], q[1])}" title="A page">${PGI}</span>`);
      }
  for (const k in P.ms) {
    if (!msOn(k) || k === P.trk || !MS[k]) continue;
    const S = MS[k].steps[P.ms[k].s],
      a = S.at && S.at(P.ms[k], RT[k] || {});
    if (a) mk(a[0], a[1], 'job', '');
  }
  if (P.trk !== 'main') {
    const a = mainStep().at;
    if (a) mk(a[0], a[1], 'job mn', '');
  }
  if (gp) mk(gp[0], gp[1], 'goal', '');
  if (P.wp) mk(P.wp[0], P.wp[1], 'wp', '');
  M.push(
    `<span class="mk me" style="${pt(me[0], me[1])}"><i style="transform:rotate(${-P.yaw}rad)"></i></span>`
  );
  const s = MV.sel && SITES[MV.sel],
    bx =
      s && P.found[MV.sel]
        ? BOXES.filter(b => !b.hid && !b.open && Math.hypot(b.x - s.x, b.z - s.z) < s.r + 12).length
        : null;
  bkOpen(
    'map',
    `<div class="mv" id="mv"><div class="mc" id="mc">${M.join('')}</div></div><aside class="ms">${s ? `<h2>${esc(s.name)}</h2><p>${SDS[MV.sel]}</p>${bx !== null ? `<p>${bx ? bx + (bx === 1 ? ' thing' : ' things') + ' here you have not opened.' : 'You have opened everything here that you can see.'}</p>` : '<p>You have only heard about it.</p>'}<div class="row">${P.found[MV.sel] ? `<button data-a="go" data-k="${MV.sel}" ${busy ? 'disabled' : ''}>Travel here</button>` : ''}<button data-a="wps" data-k="${MV.sel}">Mark it</button></div>${busy && P.found[MV.sel] ? `<p>${UG ? 'You cannot travel from down here. Find the way back up.' : 'You cannot travel in the middle of a fight.'}</p>` : ''}` : `<h2>${esc(g[2] || 'Vesper County')}</h2><p>${esc(g[0])}</p>${gp ? `<div class="row"><button data-a="mpg">Show me</button></div>` : ''}`}${NEM && !NEM.dead ? `<p class="nmp"><b>${esc(NEM.nm)}</b> has ${NEM.coin} of your coin.</p><div class="row"><button data-a="mpn">Show me</button></div>` : ''}<ul class="lg"><li class="g">What you are doing</li><li class="j">Other jobs</li><li class="w">Your mark</li><li class="e">Trouble</li></ul><p class="tip">${inp.touch ? 'Drag to move, pinch to zoom, tap the paper to leave a mark.' : 'Drag to move. Wheel to zoom. Click the paper to leave a mark, click it again to take it off.'}</p>${P.wp ? '<div class="row"><button data-a="wpx">Rub out my mark</button></div>' : ''}</aside>`
  );
  const mc = $('mc');
  mc.prepend(mapCv, fogCv);
  if (MV.first === undefined || MV.k !== P.p.x + P.p.z) {
    MV.first = 1;
    MV.k = P.p.x + P.p.z;
    if (!MV.sel) {
      MV.x = me[0];
      MV.z = me[1];
      MV.s = Math.max(MV.s, 1.7);
    }
  }
  mvSet();
}
function mvSet() {
  const v = $('mv'),
    c = $('mc');
  if (!v) return;
  const w = v.clientWidth,
    h = v.clientHeight,
    b = Math.max(w, h);
  MV.s = clamp(MV.s, Math.min(w, h) / b, 6);
  const S = b * MV.s,
    lim = e => {
      const m = MPS / 2 - ((e / S) * MPS) / 2;
      return m > 0 ? m : 0;
    };
  MV.x = clamp(MV.x, -lim(w), lim(w));
  MV.z = clamp(MV.z, -lim(h), lim(h));
  c.style.width = c.style.height = S + 'px';
  c.style.transform = `translate(${w / 2 - (MV.x / MPS + 0.5) * S}px,${h / 2 - (MV.z / MPS + 0.5) * S}px)`;
  c.classList.toggle('far', MV.s < 1.25);
}
const mvAt = e => {
  const r = $('mc').getBoundingClientRect();
  return [((e.clientX - r.left) / r.width - 0.5) * MPS, ((e.clientY - r.top) / r.height - 0.5) * MPS];
};
OV.addEventListener(
  'wheel',
  e => {
    if (!$('mv') || !e.target.closest('#mv')) return;
    e.preventDefault();
    const a = mvAt(e),
      f = Math.exp(-e.deltaY * 0.0016);
    MV.s *= f;
    mvSet();
    const b = mvAt(e);
    MV.x += a[0] - b[0];
    MV.z += a[1] - b[1];
    mvSet();
  },
  { passive: false }
);
const PTR = new Map();
OV.addEventListener('pointerdown', e => {
  if (!$('mv') || !e.target.closest('#mv') || e.target.closest('button')) return;
  PTR.set(e.pointerId, [e.clientX, e.clientY]);
  MV.drag = { m: 0, x: e.clientX, y: e.clientY };
  try {
    $('mv').setPointerCapture(e.pointerId);
  } catch (_) {}
});
OV.addEventListener('pointermove', e => {
  const q = PTR.get(e.pointerId);
  if (!q || !$('mv')) return;
  const S = $('mc').clientWidth;
  if (PTR.size === 2) {
    const o = [...PTR.entries()].find(([k]) => k !== e.pointerId)[1],
      d0 = Math.hypot(q[0] - o[0], q[1] - o[1]),
      d1 = Math.hypot(e.clientX - o[0], e.clientY - o[1]);
    MV.s *= d1 / Math.max(20, d0);
    MV.drag.m = 99;
  } else {
    const dx = e.clientX - q[0],
      dy = e.clientY - q[1];
    MV.x -= (dx / S) * MPS;
    MV.z -= (dy / S) * MPS;
    MV.drag.m += Math.abs(dx) + Math.abs(dy);
  }
  PTR.set(e.pointerId, [e.clientX, e.clientY]);
  mvSet();
});
const ptUp = e => {
  if (!PTR.delete(e.pointerId)) return;
  if (MV.drag && MV.drag.m < 6 && $('mv') && e.type === 'pointerup') {
    const a = mvAt(e);
    if (P.wp && Math.hypot(P.wp[0] - a[0], P.wp[1] - a[1]) < 16 / MV.s) P.wp = null;
    else if (Math.hypot(...a) < 340) P.wp = [Math.round(a[0]), Math.round(a[1])];
    tone(520, 0.05, 0.06, 'triangle', 420, 0, false);
    MV.sel = null;
    map();
  }
  MV.drag = null;
};
OV.addEventListener('pointerup', ptUp);
OV.addEventListener('pointercancel', ptUp);
const UIACT = {
  bk: b => book(b.dataset.k),
  rdo: b => readOut(b.dataset.p),
  trk: b => {
    P.trk = b.dataset.k;
    tone(520, 0.06, 0.06, 'triangle', 620, 0, false);
    jobs();
  },
  trn: b => {
    P.trkN = +b.dataset.k;
    P.trk = 'main';
    jobs();
  },
  drp: b => {
    msDrop(b.dataset.k);
    jobs();
  },
  mps: b => {
    const k = b.dataset.k;
    MV.sel = MV.sel === k ? null : k;
    if (MV.sel) {
      MV.x = SITES[k].x;
      MV.z = SITES[k].z;
      MV.s = Math.max(MV.s, 2);
    }
    map();
  },
  wps: b => {
    const s = SITES[b.dataset.k];
    P.wp = [s.x, s.z];
    map();
  },
  wpx: () => {
    P.wp = null;
    map();
  },
  mpn: () => {
    const q = nemAt();
    if (q) {
      MV.x = q[0];
      MV.z = q[1];
      MV.s = Math.max(MV.s, 2.6);
      mvSet();
    }
  },
  mpg: () => {
    const g = goal()[1];
    if (g) {
      MV.x = g[0];
      MV.z = g[1];
      MV.s = Math.max(MV.s, 2.4);
      mvSet();
    }
  }
};
/* ---------- the wheel ---------- */
const WH = { on: 0, t: 0, x: 0, y: 0, k: -1, a: 0 };
let PICR = null;
const PICS = {};
// a likeness of the gun itself
function gunPic(t, rar) {
  const k = t + rar;
  if (PICS[k]) return PICS[k];
  const w = 320,
    h = 130,
    c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  try {
    const S = new T.Scene(),
      g = gunModel(t, rar),
      bx = new T.Box3().setFromObject(g),
      sz = bx.getSize(new V3()),
      ce = bx.getCenter(new V3()),
      asp = w / h,
      half = Math.max(sz.z / 2, (sz.y / 2) * asp) * 1.05;
    S.add(g);
    S.environment = scene.environment;
    const l = new T.DirectionalLight(0xffe6c4, 3.2);
    l.position.set(3, 4, 1.5);
    S.add(l);
    const l2 = new T.DirectionalLight(0x9fd0e0, 1.2);
    l2.position.set(2, -1, -3);
    S.add(l2);
    const C_ = new T.OrthographicCamera(-half, half, half / asp, -half / asp, 0.01, 10);
    C_.position.set(ce.x + 3, ce.y + 0.25, ce.z);
    C_.lookAt(ce);
    PICR = PICR || new T.WebGLRenderTarget(w, h, { samples: 4, colorSpace: T.SRGBColorSpace });
    const o = R.getRenderTarget(),
      cc = new T.Color();
    R.getClearColor(cc);
    const ca = R.getClearAlpha(),
      am = R.shadowMap.enabled;
    R.setRenderTarget(PICR);
    R.setClearColor(0, 0);
    R.clear();
    R.render(S, C_);
    const b = new Uint8Array(w * h * 4);
    R.readRenderTargetPixels(PICR, 0, 0, w, h, b);
    R.setRenderTarget(o);
    R.setClearColor(cc, ca);
    const x = c.getContext('2d'),
      d = x.createImageData(w, h),
      G = v => Math.min(255, Math.pow(v / 255, 1 / 2.2) * 285);
    for (let y = 0; y < h; y++)
      for (let X = 0; X < w; X++) {
        const i = ((h - 1 - y) * w + X) * 4,
          j = (y * w + X) * 4;
        d.data[j] = G(b[i]);
        d.data[j + 1] = G(b[i + 1]);
        d.data[j + 2] = G(b[i + 2]);
        d.data[j + 3] = b[i + 3];
      }
    x.putImageData(d, 0, 0);
  } catch (e) {
    console.warn('pic', e && e.message);
  }
  return (PICS[k] = c);
}
const WIT = () => [
  { k: 'tonic', n: 'Tonic', c: P.tonic, d: 'Restores 60 health', ok: P.tonic > 0 },
  { k: 'bandage', n: 'Bandage', c: P.bag.bandage || 0, d: 'Heals 45 over five seconds' },
  { k: 'water', n: 'Canteen', c: P.can, d: 'Drink' },
  { k: 'dyn', n: 'Dynamite', c: P.bag.dyn || 0, d: `Ready it, then ${kn('KeyT')} to throw` },
  { k: 'fire', n: 'Oil bottle', c: P.bag.fire || 0, d: `Ready it, then ${kn('KeyT')} to throw` },
  { k: 'dusk', n: 'Bottled dusk', c: P.bag.dusk || 0, d: `Ready it, then ${kn('KeyT')} to throw` }
];
const WSEG = (() => {
  const L = [],
    g = 56 * D2R,
    q = (TAU - 3 * g) / 6;
  for (let i = 0; i < 3; i++) L.push([(i - 1) * g, g]);
  for (let i = 0; i < 6; i++) L.push([1.5 * g + q * (i + 0.5), q]);
  return L;
})();
function wheelOpen() {
  if (WH.on || ov || P.dead || SUN.held || CUT) return;
  WH.on = 1;
  WH.x = WH.y = 0;
  WH.k = -1;
  inp.fire = false;
  inp.aim = false;
  tone(180, 0.12, 0.08, 'sine', 260, 0, false);
}
function wheelShut(use) {
  if (!WH.on) return;
  WH.on = 0;
  const k = WH.k;
  if (!use || k < 0) return;
  if (k < 3) {
    if (P.guns[k]) swapTo(k);
    return;
  }
  const q = WIT()[k - 3];
  if (!(q.c > 0)) {
    SFX.dry();
    toast('You have no ' + q.n.toLowerCase(), 1.6);
    return;
  }
  if (q.k === 'tonic') drink();
  else if (q.k === 'water') sip();
  else if (q.k === 'bandage') {
    const no = ITEMS.bandage.use();
    if (typeof no === 'string') toast(no, 2);
    else {
      takeN('bandage');
      SFX.page();
    }
  } else {
    P.thr = q.k;
    tone(520, 0.06, 0.08, 'triangle', 640, 0, false);
    toast(q.n + ' ready. T throws it.', 2);
  }
}
// Tab, or the swap button: a tap does the small thing, a hold opens the wheel
function wheelStep(rdt) {
  if (inp.wh) {
    inp.wh.t += rdt;
    if (inp.wh.t > 0.17 && !WH.on && !inp.wh.no) {
      wheelOpen();
      if (!WH.on) inp.wh.no = 1;
    }
  }
  WH.a = damp(WH.a, WH.on, 16, rdt);
  if (WH.on) {
    if (ov || P.dead || CUT) {
      WH.on = 0;
      return;
    }
    WH.x += (inp.mx / sens) * 1.1;
    WH.y += (inp.my / sens) * 1.1;
    const l = Math.hypot(WH.x, WH.y),
      m = 100;
    if (l > m) {
      WH.x *= m / l;
      WH.y *= m / l;
    }
    inp.mx = inp.my = 0;
    inp.fd = true;
    if (l > 26) {
      const a = ((((Math.atan2(WH.x, -WH.y) + PI) % TAU) + TAU) % TAU) - PI;
      let b = -1,
        bd = 9;
      WSEG.forEach(([c, w], i) => {
        const d = Math.abs(angD(a, c)) / w;
        if (d < bd) {
          bd = d;
          b = i;
        }
      });
      if (b !== WH.k) {
        WH.k = b;
        tone(900, 0.02, 0.05, 'square', 760, 0, false);
      }
    }
  }
}
function whDown(tap) {
  if (inp.wh) return;
  inp.wh = { t: 0, tap };
}
function whUp() {
  const w = inp.wh;
  if (!w) return;
  inp.wh = null;
  if (WH.on) wheelShut(1);
  else if (w.t < 0.3 && !w.no) w.tap();
}
function wheelDraw() {
  if (WH.a < 0.02) return;
  const a = WH.a,
    cx = W / 2,
    cy = Hh / 2,
    R1 = Math.min(W, Hh) * (W < 620 ? 0.44 : 0.4) * (0.92 + 0.08 * a),
    R0 = R1 * 0.4;
  hx.save();
  hx.globalAlpha = a;
  const g = hx.createRadialGradient(cx, cy, R0 * 0.6, cx, cy, R1 * 1.7);
  g.addColorStop(0, 'rgba(13,6,4,.72)');
  g.addColorStop(1, 'rgba(13,6,4,.30)');
  hx.fillStyle = g;
  hx.fillRect(0, 0, W, Hh);
  const I = WIT();
  WSEG.forEach(([c, w], i) => {
    const on = i === WH.k,
      cur = i < 3 && i === P.cur,
      h = i < 3 ? !!P.guns[i] : I[i - 3].c > 0,
      s0 = c - w / 2 - PI / 2 + 0.012,
      s1 = c + w / 2 - PI / 2 - 0.012,
      r1 = R1 * (on ? 1.05 : 1);
    hx.beginPath();
    hx.arc(cx, cy, r1, s0, s1);
    hx.arc(cx, cy, R0, s1, s0, true);
    hx.closePath();
    hx.fillStyle = on ? 'rgba(255,201,58,.94)' : 'rgba(42,20,12,.80)';
    hx.globalAlpha = a * (h || on ? 1 : 0.55);
    hx.fill();
    if (cur && !on) {
      hx.beginPath();
      hx.arc(cx, cy, r1 - 3, s0, s1);
      hx.strokeStyle = SUNC;
      hx.lineWidth = 4;
      hx.stroke();
    }
    const rm = (R0 + r1) / 2,
      x = cx + Math.sin(c) * rm,
      y = cy - Math.cos(c) * rm;
    hx.globalAlpha = a * (h ? 1 : 0.4);
    if (i < 3) {
      const q = P.guns[i];
      if (q) {
        const p = gunPic(q.t, q.rar),
          pw = (R1 - R0) * 1.02,
          ph = (pw * p.height) / p.width;
        hx.save();
        hx.translate(x, y);
        hx.shadowColor = 'rgba(0,0,0,.5)';
        hx.shadowBlur = 8;
        hx.drawImage(p, -pw / 2, -ph / 2, pw, ph);
        hx.restore();
        const t = GT[q.t];
        wtxt(q.mag + (t.ammo ? ' / ' + P.ammo[t.ammo] : ''), x, y + ph / 2 + 13, 15, on);
      } else wtxt('Empty', x, y + 4, 15, on);
    } else {
      const q = I[i - 3];
      hx.save();
      hx.translate(x - 15, y - 24);
      hx.scale(1.25, 1.25);
      hx.fillStyle = on ? '#1c0d08' : INK;
      hx.fill(new Path2D(IC[q.k] || IC[{ tonic: 'juice', water: 'skinw' }[q.k]] || IC.scrap));
      hx.restore();
      wtxt(q.c, x, y + 24, 16, on);
    }
  });
  hx.globalAlpha = a;
  const k = WH.k,
    q = k < 0 ? null : k < 3 ? P.guns[k] : I[k - 3];
  if (q && k < 3) {
    txt(
      q.name,
      cx,
      cy - 8,
      fitT(q.name, 24, R0 * 1.75),
      '#' + RAR[q.rar][1].toString(16).padStart(6, '0'),
      'center',
      FB,
      600,
      a
    );
    txt('Damage ' + dtxt(q), cx, cy + 15, 16, INK, 'center', FB, 500, a);
    if (q.a[0]) txt(q.a.map(z => AFX[z][0]).join(', '), cx, cy + 35, 15, SUNC, 'center', FB, 500, a);
  } else if (q) {
    txt(q.n, cx, cy - 4, 24, INK, 'center', FB, 600, a);
    wrap(q.d, cx, cy + 18, 15, R0 * 1.6, 'center', a);
  } else txt(inp.touch ? 'Slide to choose' : 'Move to choose', cx, cy + 5, 17, INK, 'center', FB, 500, a);
  if (k < 0 || Math.hypot(WH.x, WH.y) > 4) {
    hx.globalAlpha = a * 0.9;
    hx.fillStyle = SUNC;
    hx.beginPath();
    hx.arc(cx + WH.x * 0.01 * R0 * 0.86, cy + WH.y * 0.01 * R0 * 0.86, 4, 0, 7);
    hx.fill();
  }
  hx.restore();
}
const wtxt = (s, x, y, z, on) => {
  hx.font = `600 ${z}px ${FB}`;
  hx.textAlign = 'center';
  hx.fillStyle = on ? '#1c0d08' : INK;
  hx.fillText(s, x, y);
};
