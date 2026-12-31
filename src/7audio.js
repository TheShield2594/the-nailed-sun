/* ---------- the band, and everybody's voice. Both are kept packed and unpacked only when wanted ---------- */
const OV = $('ov');
const hkey = s => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36);
};
let MUB = null,
  VOB = null,
  MUG = null,
  VOG = null,
  muV = 1,
  voV = 1,
  VOI = null;
try {
  const a = localStorage.getItem('nailed-sun-mus'),
    b = localStorage.getItem('nailed-sun-voi');
  if (a !== null) muV = +a;
  if (b !== null) voV = +b;
} catch (e) {}
async function getBin(u) {
  for (let k = 0; k < 3; k++)
    try {
      const r = await fetch(u);
      if (!r.ok) throw 0;
      return await r.arrayBuffer();
    } catch (e) {
      await new Promise(r => setTimeout(r, 900));
    }
  return null;
}
let sndP = null;
function loadSound() {
  if (TST && !window.SND) return;
  return (
    sndP ||
    (sndP = (async () => {
      await Promise.all([getBin('voice.bin').then(b => (VOB = b)), getBin('music.bin').then(b => (MUB = b))]);
    })())
  );
}
function sndNodes() {
  if (!AC || MUG) return;
  MUG = AC.createGain();
  MUG.gain.value = muV;
  MUG.connect(SFX.master);
  VOG = AC.createGain();
  VOG.gain.value = voV * 1.5;
  VOG.connect(SFX.master);
}
// half the memory of the ordinary way: unpack at 32 kHz
let ODC = null;
const unpack = b => {
  ODC = ODC || new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(2, 1, 32000);
  return new Promise((ok, bad) => ODC.decodeAudioData(b, ok, bad));
};
/* ---------- music ---------- */
const MU = {
  cur: null,
  lay: [],
  want: null,
  buf: new Map(),
  t: 0,
  rest: 0,
  plays: 0,
  sil: 0,
  hold: 0,
  duck: 1,
  low: 0
};
function muBuf(n) {
  if (MU.buf.has(n)) {
    const v = MU.buf.get(n);
    MU.buf.delete(n);
    MU.buf.set(n, v);
    return v;
  }
  if (!MUB || !SNDM[n]) return null;
  const [o, l] = SNDM[n],
    p = unpack(MUB.slice(o, o + l)).then(
      b => {
        p.b = b;
        return b;
      },
      () => null
    );
  MU.buf.set(n, p);
  while (MU.buf.size > 5) {
    const k = MU.buf.keys().next().value;
    if (MU.lay.some(q => q.n === k)) break;
    MU.buf.delete(k);
  }
  return p;
}
function muPlay(n, v, fade = 1.6, o = {}) {
  const p = muBuf(n);
  if (!p) return null;
  const q = { n, g: AC.createGain(), s: null, v, dead: 0 };
  q.g.gain.value = 0.0001;
  q.g.connect(MUG);
  MU.lay.push(q);
  p.then(b => {
    if (!b || q.dead) return;
    const s = (q.s = AC.createBufferSource());
    s.buffer = b;
    const L = SNDM[n][2],
      t = o.at || AC.currentTime + 0.04;
    if (L) {
      s.loop = true;
      s.loopStart = 0.18;
      s.loopEnd = 0.18 + L;
      s.start(t, 0.18);
    } else s.start(t);
    s.connect(q.g);
    q.t0 = t;
    q.g.gain.setValueAtTime(0.0001, t);
    q.g.gain.linearRampToValueAtTime(q.v, t + fade);
    s.onended = () => {
      const i = MU.lay.indexOf(q);
      if (i >= 0) MU.lay.splice(i, 1);
      q.g.disconnect();
    };
  });
  return q;
}
function muStop(q, fade = 2) {
  if (!q || q.dead) return;
  q.dead = 1;
  if (!q.s) {
    const i = MU.lay.indexOf(q);
    if (i >= 0) MU.lay.splice(i, 1);
    return;
  }
  const t = AC.currentTime;
  q.g.gain.cancelScheduledValues(t);
  q.g.gain.setValueAtTime(q.g.gain.value, t);
  q.g.gain.linearRampToValueAtTime(0.0001, t + fade);
  try {
    q.s.stop(t + fade + 0.1);
  } catch (e) {}
}
// a short piece over the top of whatever is on
function sting(n, v = 0.9) {
  if (!AC || !MUB) return;
  sndNodes();
  MU.low = n === 's_nail' || n === 's_dead' ? 6 : 3;
  muPlay(n, v, 0.02);
}
let MUX = null; /* somebody is asking for a particular piece: a cutscene, a siege, a race */
function muWant() {
  if (MUX) return MUX;
  if (mode === 'title') return 'title';
  if (mode === 'end') return 'end';
  if (BOSS && !BOSS.dead) return 'boss';
  if (heat > 0.34 || (MU.cur === 'fight' && heat > 0.1)) return 'fight';
  if (UG) return 'dread';
  if (P.dead) return null;
  const tn = inTown(74);
  if (SUN.night > 0.5) return 'night';
  if (tn && freeT()) return 'town';
  return 'day';
}
function music() {
  if (!AC) return;
  sndTick();
  sndNodes();
  if (!MUB) return;
  const now = AC.currentTime,
    dt = Math.min(0.1, Math.max(0, now - (MU.t || now)));
  MU.t = now;
  let w = muWant(); // out in the open the band stops for a while, so that the wind gets a turn
  if (w === 'day') {
    if (MU.cur !== 'day1' && MU.cur !== 'day2') {
      if (MU.rest > 0) {
        MU.rest -= dt;
        w = null;
      } else w = (MU.flip = !MU.flip) ? 'day1' : 'day2';
    } else {
      w = MU.cur;
      MU.age += dt;
      if (MU.age > SNDM[w][2] * 1.02) {
        MU.rest = rand(26, 55);
        w = null;
      }
    }
  } else if ((w === 'night' || w === 'town') && MU.cur === w) {
    MU.age += dt;
    if (MU.age > SNDM[w][2] * 3.02) {
      MU.qu = rand(24, 45);
      w = null;
    }
  } else if (MU.qu > 0 && (w === 'night' || w === 'town')) {
    MU.qu -= dt;
    w = null;
  }
  if (w !== MU.cur) {
    const f = MU.cur === 'fight' ? 3.4 : w === 'fight' || w === 'boss' || w === 'chase' ? 0.7 : 2.2;
    for (const q of [...MU.lay]) if (!/^s_/.test(q.n)) muStop(q, f);
    MU.cur = w;
    MU.age = 0;
    MU.B = null;
    if (w === 'fight') {
      const at = now + 0.12,
        a = muBuf('fight_a'),
        b = muBuf('fight_b');
      if (a && b)
        Promise.all([a, b]).then(() => {
          if (MU.cur !== 'fight') return;
          const t = AC.currentTime + 0.06;
          MU.A = muPlay('fight_a', 0.8, 0.35, { at: t });
          MU.B = muPlay('fight_b', 0.0001, 0.2, { at: t });
        });
    } else if (w) {
      MU.A = muPlay(
        w,
        {
          day1: 0.75,
          day2: 0.62,
          night: 0.72,
          town: 0.42,
          dread: 0.8,
          title: 0.95,
          end: 1,
          boss: 0.95,
          chase: 0.85,
          siege: 0.95
        }[w] || 0.8,
        w === 'boss' || w === 'chase' ? 0.25 : 1.8
      );
      if (!MU.A) MU.cur = null;
    }
  }
  if (MU.B && MU.B.s && !MU.B.dead) {
    const v = clamp((heat - 0.42) * 2.4, 0, 1) * 0.8;
    MU.bv = damp(MU.bv || 0, v, 1.6, dt);
    if (now > MU.B.t0 + 0.3) MU.B.g.gain.setTargetAtTime(Math.max(0.0001, MU.bv), now, 0.12);
  }
  if (MU.low > 0) MU.low -= dt;
  const d =
    (VO.cur ? 0.42 : 1) *
    (MU.low > 0 ? 0.45 : 1) *
    (ov && ov !== 'say' && ov !== 'cut' && mode === 'play' ? 0.6 : 1);
  MU.duck = damp(MU.duck, d, 5, dt);
  MUG.gain.setTargetAtTime(muV * MU.duck * 0.8, now, 0.05);
}
/* ---------- voices ---------- */
const VO = { cur: null, q: [], sub: null, st: 0 };
const voKey = (who, t) => {
  const a = hkey(who + ':' + t);
  if (SNDV[a]) return a;
  const b = hkey(t);
  return SNDV[b] ? b : null;
};
const voLen = (who, t) => {
  const k = voKey(who, t);
  return k ? SNDV[k][2] : Math.max(1.6, t.length * 0.062);
};
function voStop() {
  if (VO.cur) {
    const c = VO.cur;
    VO.cur = null;
    c.off = 1;
    if (c.s)
      try {
        const t = AC.currentTime;
        c.g.gain.setTargetAtTime(0.0001, t, 0.03);
        c.s.stop(t + 0.12);
      } catch (e) {}
  }
}
// say a line. p: where from (left out: in your head). lo: do not cut anybody off
function voSay(who, t, o = {}) {
  const k = voKey(who, t);
  if (!k || !AC || !VOB) return 0;
  if (VO.cur && o.lo) return 0;
  sndNodes();
  const [at, n, len] = SNDV[k];
  const vol_ =
    (o.v ?? 1) *
    (o.p ? clamp(1.25 - Math.hypot(o.p.x - P.p.x, o.p.z - P.p.z) / (o.r || 34), 0, 1) ** 1.4 : 1);
  if (vol_ < 0.02) return 0;
  if (!o.over) voStop();
  const c = { off: 0, s: null, who, t };
  if (!o.over) VO.cur = c;
  unpack(VOB.slice(at, at + n))
    .then(b => {
      if (c.off) return;
      const s = (c.s = AC.createBufferSource());
      s.buffer = b;
      if (o.rate) s.playbackRate.value = o.rate;
      const g = (c.g = AC.createGain());
      g.gain.value = vol_;
      s.connect(g);
      let e = g,
        v = null;
      /* somebody in the world: heard from where they are, and followed while they talk */ if (o.p) {
        const d = Math.hypot(o.p.x - P.p.x, o.p.z - P.p.z) || 1,
          q = snPlace(o.p, { out: VOG, live: 1 }),
          ns = [g],
          n = AC.currentTime;
        if (d > 12) {
          const f = AC.createBiquadFilter();
          f.type = 'lowpass';
          f.frequency.value = Math.max(1400, 9000 - d * 180);
          e.connect(f);
          ns.push(f);
          e = f;
        }
        e.connect(q.f);
        if (d > 7 || UG) {
          const w = AC.createGain();
          w.gain.value = UG ? 0.5 : 0.22;
          e.connect(w);
          w.connect(snWet(q));
          ns.push(w);
        }
        v = snVoice(s, ns, g, 9, n, n + b.duration / (o.rate || 1) + 0.05, q);
      } else e.connect(VOG);
      s.onended = () => {
        if (VO.cur === c) VO.cur = null;
        if (v) snDrop(v);
        else g.disconnect();
      };
      s.start();
    })
    .catch(() => {
      if (VO.cur === c) VO.cur = null;
    });
  return len;
}
// a line that belongs to the world, with its words along the bottom
function speak(id, o = {}) {
  const [who, t] = LN[id] || ['', ''];
  const L = voSay(who, t, o) || voLen(who, t);
  VO.sub = { who: o.anon ? '' : who, t, l: L + 0.5 };
  return L;
}
const later_ = []; // [seconds, what to do], while the world is running
const after = (s, f) => later_.push([s, f]);
function speakAll(ids, gap = 0.35, o = {}) {
  let t = o.at || 0.1;
  for (const i of ids) {
    after(t, () => speak(i, o));
    t += voLen(...LN[i]) + gap;
  }
  return t;
}
function updSpeech(dt) {
  for (let i = later_.length - 1; i >= 0; i--) if ((later_[i][0] -= dt) <= 0) later_.splice(i, 1)[0][1]();
  if (VO.sub && (VO.sub.l -= dt) <= 0) VO.sub = null;
  // what the faithful say to each other, and about you
  VO.st -= dt;
  if (VO.st > 0 || UG === 'mine' || CUT) return;
  for (const e of E) {
    if (e.dead || e.boss || e.t === 'hollow' || e.fake) continue;
    const w = e.st + (e.halo ? 1 : 0);
    if (e.vs === undefined) {
      e.vs = w;
      e.vf = ((e.step * 7) | 0) % 3 === 0;
      continue;
    }
    if (e.vs === w) continue;
    const was = e.vs;
    e.vs = w;
    const d = e.p.distanceTo(P.p);
    if (d > 38 || Math.random() < 0.35) continue;
    let s = null;
    const f = e.vf;
    if (e.st === 'fight' && !was.startsWith('fight'))
      s = f ? ['f1', 'f4', 'f2'] : ['c1', 'c3', 'c8', 'c5', 'c4'];
    else if (e.st === 'search' && was.startsWith('idle')) s = f ? ['f5'] : ['c6', 'c10', 'c16'];
    else if (e.st === 'idle' && was.startsWith('search')) s = f ? ['f6'] : ['c11'];
    else if (e.st === 'search' && was.startsWith('fight')) s = f ? ['f4'] : ['c12'];
    else if (was.endsWith('1') && !e.halo) s = f ? ['f7', 'f8'] : ['c13', 'c14', 'c15'];
    else if (!was.endsWith('1') && e.halo && e.st === 'fight') s = f ? ['f3'] : ['c2', 'c7', 'c9'];
    if (!s) continue;
    const l = LN[pick(s)];
    if (voSay(l[0], l[1], { p: e.p, v: 0.85, lo: 1, rate: 0.94 + ((e.step * 13) % 1) * 0.14 })) {
      VO.st = rand(3.5, 8);
      e.say = { t: l[1], l: 2.4 };
      break;
    }
  }
}
/* Mother, on the wind, when nothing else is going on */
const WIND = [
  ['w5', 2],
  ['w1', 4],
  ['w6', 4],
  ['w2', 5],
  ['w3', 6],
  ['w4', 7]
];
let wdT = 150;
function updWind(dt) {
  if ((wdT -= dt) > 0) return;
  wdT = 20;
  if (UG || BOSS || heat > 0.1 || VO.cur || ov || inTown(80) || MUX || CUT || P.won) return;
  const q = WIND.find(
    ([k, s]) => P.stage >= s - 0 && P.q.glove !== 0 && !P.q['wd_' + k] && P.time > (P.q.wdl || 0) + 200
  );
  if (!q) return;
  P.q['wd_' + q[0]] = 1;
  P.q.wdl = P.time;
  wdT = 240;
  speak(q[0], { v: 0.8 });
}
