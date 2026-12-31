/* ---------- what you have found, and what is still out there ---------- */
const pgSite = i => {
  if ({ tallow: 1, vitrine: 1, marrow: 1 }[i]) return NAILS[{ tallow: 0, vitrine: 1, marrow: 2 }[i]];
  const p = PAGES.find(q => q.id === i);
  if (!p) return null;
  const u = p.x > 1700 ? 'ship' : p.x > 1300 ? 'chapel' : p.x > 600 ? 'mine' : null;
  if (u) return SITES[u];
  let b = null,
    d = 70;
  for (const k in SITES) {
    const l = Math.hypot(SITES[k].x - p.x, SITES[k].z - p.z);
    if (l < d) {
      d = l;
      b = SITES[k];
    }
  }
  return b || { x: p.x, z: p.z, name: 'Out in the open' };
};
// where a page lies, for the map
const pgAt = i => {
  const p = PAGES.find(q => q.id === i);
  if (!p) return null;
  const e = p.x > 1700 ? ENTR.hold : p.x > 1300 ? ENTR.chapel : p.x > 600 ? ENTR.mine : null;
  return e ? [e[0], e[1]] : [p.x, p.z];
};
const RHINT = {
  lastlight: 'Brother Tallow keeps it.',
  goodbye: 'Sister Vitrine has one. So does the shadow of Cain the Baptist.',
  sermon: 'It is under the sand, with something large.',
  collection: 'The sheriff was saving it for his retirement.',
  queen: 'The steeple points at it, if you put the sun in the right place.',
  waltz: 'The water tower points at it, at the right hour.',
  sunset: 'The windmill points at it, at the right hour.',
  eight: 'Put eight things right in Vesper.',
  punctual: 'A man waits in the road for somebody quick.',
  nameless: 'Something very big walks the sand now and then.',
  practice: 'Under a steeple with no church.',
  motherlode: 'At the bottom of Lucky Thursday.',
  fathom: 'Below decks, a long way from the sea.',
  blindeye: 'A telescope is sitting on it.',
  sisters: 'Nine tall women will sing for it.',
  midnight: 'In the pool, after dark.',
  rattler: 'On a treasure map with a coffee ring.',
  thunder: 'On a treasure map with one word on it.',
  dune: 'On a treasure map in very good handwriting.'
};
const LHINT = {
  stag: 'White, and a long way east.',
  gran: 'North, past the hills. Bring somebody.',
  camel: 'South-west. He remembers you.'
};
// half way through a big set, the rest give themselves away
const FS = {
  pg: {
    n: 'Pages',
    big: 1,
    all: () => Object.keys(NOTES),
    has: i => P.pages.includes(i),
    half: 'An omen. The rest are on your map now.',
    full: 'Two omens',
    rw() {
      omens += 2;
    }
  },
  gn: {
    n: 'Guns with names',
    big: 1,
    all: () => Object.keys(RELICS),
    has: i => !!P.rel[i],
    half: 'An omen. You have heard where the others are.',
    full: 'Every named gun hits a tenth harder, for keeps'
  },
  pl: {
    n: 'Places',
    big: 1,
    all: () => Object.keys(SITES),
    has: i => !!P.found[i],
    half: 'An omen. The rest are on your map now.',
    full: 'An omen, 200 coin',
    rw() {
      omens++;
      P.coin += 200;
    }
  },
  ke: {
    n: 'Lost things',
    all: () => Object.keys(KEEP),
    has: i => !!P.q['kd_' + i],
    full: 'An omen',
    rw() {
      omens++;
    }
  },
  lg: {
    n: 'Old animals',
    all: () => Object.keys(LEG),
    has: i => !!P.q['lg_' + i],
    full: 'An omen',
    rw() {
      omens++;
    }
  }
};
const fsN = k => {
    const a = FS[k].all();
    return [a.filter(FS[k].has).length, a.length];
  },
  fsAt = k => P.q['fs_' + k] || 0;
let fsT = 1;
function findsT(dt) {
  if ((fsT -= dt) > 0) return;
  fsT = 1.4;
  if (banner || P.dead || (UG && BOSS)) return;
  for (const k in FS) {
    const q = FS[k],
      [n, m] = fsN(k),
      h = Math.ceil(m / 2);
    if (q.big && n >= h && n < m && !fsAt(k)) {
      P.q['fs_' + k] = 1;
      omens++;
      if (k === 'pl') {
        P.hint_ = P.hint_ || {};
        for (const s in SITES) if (!P.found[s]) P.hint_[s] = 1;
      }
      sting('s_done', 0.8);
      banner = { a: q.n + ': ' + n + ' of ' + m, b: q.half, t: 5 };
      save();
      return;
    }
    if (n >= m && fsAt(k) < 2) {
      if (q.big && !fsAt(k)) omens++;
      P.q['fs_' + k] = 2;
      if (q.rw) q.rw();
      sting('s_done');
      banner = { a: q.n + ': all ' + m, b: q.full, t: 5 };
      save();
      return;
    }
  }
}
const PGI = '<svg viewBox="0 0 24 24"><path d="M5 3h10l4 4v14H5zM15 3v4h4M8 11h8M8 14h8M8 17h5"/></svg>',
  QMI = '<svg viewBox="0 0 24 24"><path d="M9 9a3 3 0 116 0c0 3-3 2.500-3 5.500M12 18v.5"/></svg>',
  LGI = '<svg viewBox="0 0 24 24"><path d="M4 20c0-6 3-8 7-8l2-6 1 3 3-3-1 4 4 3-3 2-3 1v4M9 20v-4"/></svg>';
const GURL = {},
  gunUrl = t => GURL[t] || (GURL[t] = gunPic(t, 4).toDataURL());
function finds() {
  const st = k => {
    const q = FS[k],
      [n, m] = fsN(k),
      s = fsAt(k),
      h = Math.ceil(m / 2);
    return `<header><h2>${q.n}</h2><b>${n} of ${m}</b><i class="fb"><u style="width:${(n / m) * 100}%"></u>${q.big ? `<s style="left:${(h / m) * 100}%"></s>` : ''}</i><p>${s > 1 ? 'All found. ' + esc(q.full) + '.' : q.big && !s ? `Find ${h - n} more, and the rest give themselves away.` : `${m - n} to go. For all of them: ${esc(q.full[0].toLowerCase() + q.full.slice(1))}.`}</p></header>`;
  };
  const sec = (k, c, f) =>
      `<section class="fs ${c}">${st(k)}<ul>${FS[k]
        .all()
        .map(i => f(i, FS[k].has(i)))
        .join('')}</ul></section>`,
    li = (on, pic, t, d, a = '') =>
      `<li class="${on ? '' : 'no'}">${a ? `<button ${a}>` : '<div>'}${pic}<span><b>${esc(t)}</b>${d ? `<em>${esc(d)}</em>` : ''}</span>${a ? '</button>' : '</div>'}</li>`;
  bkOpen(
    'finds',
    sec('gn', 'g2', (i, on) =>
      li(
        on,
        `<img alt="" src="${gunUrl(RELICS[i].t)}">`,
        on ? RELICS[i].name : 'A ' + GT[RELICS[i].t].n.toLowerCase(),
        on ? RELICS[i].f : fsAt('gn') ? RHINT[i] : ''
      )
    ) +
      sec('pl', 'g1', (i, on) => {
        const h = on || (P.hint_ && P.hint_[i]);
        return li(
          on,
          h ? `<svg viewBox="0 0 24 24"><path d="${MIC[i]}"/></svg>` : QMI,
          h ? SITES[i].name : 'Somewhere',
          on ? '' : h ? 'You have only heard about it' : ''
        );
      }) +
      `<div class="f2">${sec('ke', 'g1', (i, on) => {
        const q = KEEP[i],
          a = on || P.q['ka_' + i] || P.q['kf_' + i],
          w = TF.find(n => n.id === i);
        return li(
          on,
          a ? LGK : QMI,
          a ? q.n[0].toUpperCase() + q.n.slice(1) : 'Something of ' + (w ? w.n : i) + '’s',
          on
            ? 'Given back'
            : P.q['kf_' + i]
              ? 'In your pack. Take it back'
              : a
                ? SITES[q.s].name
                : 'Ask what they left behind'
        );
      })}${sec('lg', 'g1', (i, on) => li(on, LGI, on ? LEG[i].n : 'Something old', on ? '' : LHINT[i]))}</div>` +
      sec('pg', 'g1', (i, on) => {
        const s = pgSite(i);
        return on
          ? li(1, PGI, NOTES[i][0], s ? s.name : '', `data-a="page" data-p="${i}"`)
          : li(
              0,
              PGI,
              'A page',
              fsAt('pg') && s
                ? s.name
                : s &&
                    Object.values(SITES).includes(s) &&
                    P.found[Object.keys(SITES).find(k => SITES[k] === s)]
                  ? s.name
                  : 'Somewhere you have not been'
            );
      })
  );
}
const LGK =
  '<svg viewBox="0 0 24 24"><path d="M12 3l2.600 5.600 6 .7-4.500 4.100 1.300 6L12 16.300 6.600 19.400l1.300-6L3.400 9.300l6-.7z"/></svg>';
/* ---------- how you have been playing, so that one omen can suit you ---------- */
P.sty = {};
const ST0 = {};
let stP = null;
const stAdd = (k, n = 1) => (P.sty[k] = (P.sty[k] || 0) + n);
function styleT(dt) {
  const c = {
    dig: P.digs || 0,
    box: P.opened.size,
    die: P.deaths || 0,
    rel: VS_.rel > 0 ? 1 : 0,
    lan: P.lance > 0 ? 1 : 0,
    stp: P.step > 0 ? 1 : 0
  };
  if (stP) {
    for (const k of ['dig', 'box', 'die']) if (c[k] > stP[k]) stAdd(k, c[k] - stP[k]);
    for (const k of ['rel', 'lan', 'stp']) if (c[k] > stP[k]) stAdd(k);
  }
  stP = c;
  if (SUN.held) stAdd('sun', dt);
  if (P.sprint && Math.hypot(P.v.x, P.v.z) > 4) stAdd('run', dt);
  if (P.shade && P.hp < P.max) stAdd('shd', dt);
}
function styleKill(e, o) {
  stAdd('kill');
  if (o.head) stAdd('head');
  if (SUN.night > 0.5) stAdd('nite');
  if (o.kick && !o.gun) stAdd('spd');
  if (o.gun && /repeater|chopper/.test(o.gun.t)) stAdd('fast');
}
const n1 = (n, a, b) => (n = Math.round(n)) + ' ' + (n === 1 ? a : b);
// omen: [what counts, how much of it is a lot, why it suits you]
const FIT = {
  hide: ['hurt', 30, n => 'You were hit ' + n1(n, 'time', 'times')],
  hands: ['rel', 22, n => n1(n, 'reload', 'reloads') + ' since the last one'],
  dead: ['head', 9, n => n1(n, 'head shot', 'head shots') + ' since the last one'],
  cool: ['shd', 70, () => 'You heal in the shade'],
  iron: ['sun', 50, () => 'You are often holding the sun'],
  mole: ['dig', 4, n => 'You dug up ' + n1(n, 'thing', 'things')],
  spurs: ['run', 150, () => 'You are always running'],
  powder: ['kill', 34, n => n1(n, 'kill', 'kills') + ' since the last one'],
  widow: ['hurt', 26, n => 'You were hit ' + n1(n, 'time', 'times')],
  reaper: ['spd', 5, n => n1(n, 'kill', 'kills') + ' with the shovel'],
  coin: ['box', 9, n => 'You opened ' + n1(n, 'box', 'boxes')],
  moon: ['nite', 9, n => n1(n, 'kill', 'kills') + ' in the dark'],
  second: ['die', 2, n => 'You were buried ' + n1(n, 'time', 'times')],
  fan: ['fast', 13, n => n1(n, 'kill', 'kills') + ' with quick guns'],
  lance: ['lan', 5, n => n1(n, 'sun lance', 'sun lances') + ' thrown'],
  step: ['stp', 7, n => n1(n, 'shadowstep', 'shadowsteps')]
};
const fitOf = k => (P.sty[FIT[k][0]] || 0) / FIT[k][1];
// three to choose from: one that suits you, one that does not, and one by chance
function omenDeal() {
  const ks = Object.keys(OMENS).filter(
      k =>
        (P.om[k] || 0) < OMENS[k][2] &&
        !(k === 'lance' && P.nails < 3) &&
        !(k === 'step' && P.nails < 2) &&
        !(k === 'moon' && P.nails < 1)
    ),
    out = [],
    take = (k, w) => {
      ks.splice(ks.indexOf(k), 1);
      out.push([k, w]);
    };
  if (ks.length > 3) {
    const s = [...ks].map(k => [k, fitOf(k)]).sort((a, b) => b[1] - a[1]);
    if (s[0][1] >= 0.45) {
      take(s[0][0], 1);
      const lo = s.filter(q => q[0] !== s[0][0] && q[1] < 0.2);
      if (lo.length) take(pick(lo)[0], -1);
    }
  }
  while (out.length < 3 && ks.length) take(pick(ks), 0);
  return out.sort(() => Math.random() - 0.5);
}
function omenPick() {
  const a = omenDeal();
  omens--;
  if (!a.length) {
    P.coin += 150;
    toast('There is no omen left to give you. 150 coin instead.', 4);
    return;
  }
  choose(
    'An omen',
    'Choose one. It stays with you.',
    a.map(([k, w]) => ({
      t: OMENS[k][0],
      d: OMENS[k][1] + (P.om[k] ? '. You have ' + P.om[k] + ' already' : ''),
      tag: w > 0 ? FIT[k][2](P.sty[FIT[k][0]] || 0) : w < 0 ? 'Not your usual way' : '',
      fn: () => {
        P.om[k] = (P.om[k] || 0) + 1;
        if (k === 'hide') {
          P.max += 25;
          P.hp = P.max;
        }
        for (const q in P.sty) P.sty[q] *= 0.35;
        SFX.pick(3);
        save();
      }
    })),
    { cls: 'cards' }
  );
}
/* ---------- whoever has your coin ---------- */
const nemAt = () =>
  !NEM || NEM.dead
    ? null
    : NEM.p.x > 600
      ? (e => [e[0], e[1]])(NEM.p.x > 1700 ? ENTR.hold : NEM.p.x > 1300 ? ENTR.chapel : ENTR.mine)
      : [NEM.p.x, NEM.p.z];
function nemMake(nm, x, y, z, lv, coin) {
  NEM = spawn('acolyte', x, z, { elite: nm, lv, y, nem: 1 });
  NEM.coin = coin;
  NEM.nem = 1;
  NEM.nm = nm;
  return NEM;
}
/* ---------- a beam over a gun: rings to count, and a small sun over the best ---------- */
let BMK = null;
const beamC = [];
function gunBeam(r) {
  const g = new T.Group();
  if (!BMK) {
    const ray = [];
    for (let i = 0; i < 8; i++)
      ray.push(new T.ConeGeometry(0.045, 0.34, 4).translate(0, 0.43, 0).rotateZ((i * PI) / 4));
    BMK = {
      ring: new T.TorusGeometry(0.36, 0.036, 8, 40).rotateX(PI / 2),
      sun: [new T.TorusGeometry(0.2, 0.035, 8, 36), ...ray]
    };
  }
  const m =
    beamC[r] ||
    (beamC[r] = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      uniforms: { c: { value: C(RAR[r][1]) } },
      vertexShader: 'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'uniform vec3 c;void main(){gl_FragColor=vec4(c*1.7,1.);}'
    }));
  g.rings = [];
  if (r < 4)
    for (let i = 0; i < r; i++) {
      const q = new T.Mesh(BMK.ring, m);
      q.position.y = 1.45 + i * 0.55;
      q.scale.setScalar(1 - i * 0.12);
      g.add(q);
      g.rings.push(q);
    }
  else {
    const s = new T.Group();
    for (const q of BMK.sun) s.add(new T.Mesh(q, m));
    s.position.y = 2.55;
    g.add(s);
    g.sun = s;
  }
  return g;
}
const BMH = [0.9, 3.6, 5.6, 8, 13],
  BMW = [0.5, 1, 1, 1.15, 1.7];
function beamT(i, t) {
  const b = i.m.bm;
  b.rings.forEach((q, n) => (q.position.y = 1.45 + n * 0.55 + Math.sin(t * 1.6 - n * 0.9) * 0.07));
  if (b.sun) {
    b.sun.rotation.y = Math.atan2(cam.position.x - i.p.x, cam.position.z - i.p.z);
    b.sun.rotation.z = t * 0.35;
  }
}
// as it lands: one note for each step up, a bell under the best
function gunLand(r, p) {
  snAt(p, () => {
    const v = vol3(p),
      b = [0, 392, 494, 587, 440][r];
    if (!r) {
      noiseHit(0.1, 420, 0.22 * v, 'lowpass', 0.8, 0.7, false);
      return;
    }
    for (let i = 0; i <= (r > 3 ? 4 : r); i++)
      tone(b * [1, 1.25, 1.5, 2, 2.5][i], 0.34 + i * 0.05, 0.13 * v, 'triangle', 0, i * 0.085);
  });
  if (r > 3) SFX.bell(0.35 * vol3(p));
}
