// The starting quality for each kind of device, settings, and a graphics card that stops.
(async () => {
  const { b, p, bad, ok, end } = await require('./lib/kit').kit({ vp: { width: 900, height: 560 } });
  const D = [
    [{ touch: 1, side: 390, mem: 0, gpu: 'Apple GPU' }, 'low'],
    [{ touch: 1, side: 820, mem: 0, gpu: 'Apple GPU' }, 'medium'],
    [{ side: 1080, mem: 8, gpu: 'ANGLE (NVIDIA, NVIDIA GeForce RTX 3070 Direct3D11)' }, 'high'],
    [{ side: 1080, mem: 8, gpu: 'AMD Radeon RX 6700 XT (radeonsi)' }, 'high'],
    [{ side: 1080, mem: 8, gpu: 'ANGLE (AMD, AMD Radeon 780M Graphics (radeonsi))' }, 'medium'],
    [{ side: 900, mem: 8, gpu: 'ANGLE (Intel, Intel(R) UHD Graphics 620)' }, 'low'],
    [{ side: 900, mem: 8, gpu: 'ANGLE (Intel, Intel(R) Iris(R) Xe Graphics)' }, 'medium'],
    [{ side: 900, mem: 8, gpu: 'ANGLE (Apple, ANGLE Metal Renderer: Apple M2)' }, 'high'],
    [{ side: 900, mem: 8, gpu: 'llvmpipe (LLVM 15)' }, 'low'],
    [{ side: 900, mem: 2, gpu: 'x' }, 'low'],
    [{ touch: 1, side: 360, mem: 8, gpu: 'Adreno (TM) 740' }, 'low'],
    [{ side: 1080, mem: 0, gpu: '' }, 'high']
  ];
  const r = await p.evaluate(D => D.map(d => NS.pickQ(d[0])), D);
  D.forEach((d, i) => ok('quality ' + (d[0].gpu || 'unnamed').slice(0, 44), r[i] === d[1], r[i]));
  await p.evaluate(() => {
    NS.go(0, null, 34, 0, 0, 205, 36);
    NS.step(
      5,
      0.03,
      () => {
        while (NS.ov) NS.closeOv();
      },
      0
    );
  });
  await p.evaluate(() => {
    NS.pmSet && NS.pmSet();
    document.dispatchEvent(new Event('x'));
  });
  const S = await p.evaluate(() => {
    const N = NS,
      P = N.P;
    const y = () => {
      P.pitch = 0;
      N.inp.my = 100;
      N.pause(false);
      N.frame(0.016);
      N.pause(true);
      return P.pitch;
    };
    N.R.render = () => {};
    N.OPT.inv = 0;
    const a = y();
    N.OPT.inv = 1;
    const b = y();
    N.OPT.inv = 0;
    N.OPT.fov = 95;
    N.pause(false);
    for (let i = 0; i < 60; i++) N.frame(0.03);
    N.pause(true);
    const f = N.cam.fov;
    N.OPT.fov = 74;
    return [a, b, f];
  });
  ok('inverted look', S[0] * S[1] < 0, S.slice(0, 2));
  ok('field of view', Math.abs(S[2] - 95) < 2, S[2]);
  // changing keys, by hand, in the pause menu
  const K = await p.evaluate(() => {
    const N = NS,
      P = N.P,
      down = c =>
        document.body.dispatchEvent(
          new KeyboardEvent('keydown', { code: c, key: c, bubbles: true, cancelable: true })
        ),
      up = c => document.body.dispatchEvent(new KeyboardEvent('keyup', { code: c, bubbles: true })),
      row = c => document.querySelector(`.kb[data-k=${c}]`),
      set = (c, real) => {
        row(c).click();
        down(real);
        up(real);
      },
      tonic = c => {
        P.tonic = 3;
        P.hp = 20;
        P.dr = 0;
        down(c);
        up(c);
        return P.tonic;
      },
      o = {};
    while (N.ov) N.closeOv();
    o.before = tonic('KeyH');
    N.menu();
    document.querySelector('.pm [data-p=keys]').click();
    set('KeyH', 'Digit1');
    o.no = [row('KeyH').textContent, document.getElementById('kq').textContent];
    down('Escape');
    o.esc = [N.ov, row('KeyH').textContent];
    set('KeyH', 'KeyY');
    set('KeyQ', 'KeyE');
    set('KeyF', 'KeyL');
    set('KeyO', 'KeyN');
    o.shown = [row('KeyH').textContent, row('KeyQ').textContent, row('KeyE').textContent];
    o.kept = JSON.parse(localStorage['nailed-sun-set']).keys;
    N.closeOv();
    o.old = tonic('KeyH');
    o.now = tonic('KeyY');
    // everything on the screen that names a key names the new one
    const cx = CanvasRenderingContext2D.prototype,
      ft = cx.fillText,
      saw = [];
    cx.fillText = function (s) {
      saw.push(String(s));
      return ft.apply(this, arguments);
    };
    const at = { x: P.p.x, y: P.p.y + 1, z: P.p.z, r: 3, pr: 99, label: () => 'Test this', use() {} };
    N.USE.push(at);
    N.pause(false);
    for (let i = 0; i < 4; i++) N.frame(0.02);
    N.pause(true);
    o.prompt = saw.filter(s => /Test this/.test(s));
    // nothing to use, a mound to dig, and an omen waiting
    const use = N.USE.splice(0),
      had = [P.shovel, N.omens, N.cards],
      mound = { x: P.p.x, z: P.p.z };
    N.MOUNDS.unshift(mound);
    P.shovel = 1;
    N.omens = N.cards = 1;
    saw.length = 0;
    N.pause(false);
    for (let i = 0; i < 4; i++) N.frame(0.02);
    N.pause(true);
    o.dig = [...new Set(saw.filter(s => /Dig$/.test(s)))];
    o.omen = [...new Set(saw.filter(s => /omen is waiting/.test(s)))];
    N.MOUNDS.splice(N.MOUNDS.indexOf(mound), 1);
    [P.shovel, N.omens, N.cards] = had;
    N.USE.push(...use.filter(u => u !== at));
    cx.fillText = ft;
    down('KeyE');
    o.sun = !!N.inp.k.KeyQ;
    up('KeyE');
    o.sunUp = !N.inp.k.KeyQ;
    N.menu();
    o.hint = N.kn('KeyQ');
    document.querySelector('.kr').click();
    o.reset = [row('KeyH').textContent, Object.keys(N.OPT.keys).length];
    N.closeOv();
    o.good = [
      N.goodKeys({ KeyA: 'KeyB', KeyB: 'KeyA' }),
      N.goodKeys({ KeyA: 'KeyB' }),
      N.goodKeys({ Escape: 'KeyB', KeyB: 'Escape' }),
      N.goodKeys('x')
    ].map(q => Object.keys(q).length);
    return o;
  });
  ok('a tonic is on H to begin with', K.before === 2, K.before);
  ok('the number keys cannot be given away', K.no[0] === '...' && /taken/.test(K.no[1]), K.no);
  ok('Escape leaves the key alone and the menu open', K.esc[0] === 'menu' && K.esc[1] === 'H', K.esc);
  ok(
    'two keys trade places, on screen and in the settings',
    K.shown.join() === 'Y,E,Q' && K.kept.KeyE === 'KeyQ',
    [K.shown, K.kept]
  );
  ok(
    'the new keys work and the old ones do not',
    K.old === 3 && K.now === 2 && K.sun && K.sunUp && K.hint === 'E',
    K
  );
  ok(
    'and prompts name the new key',
    K.prompt.length > 0 && K.prompt.every(s => s === 'Q  Test this'),
    K.prompt
  );
  ok('so does the one for digging', K.dig.join() === 'L  Dig', K.dig);
  ok('and the one for an omen', K.omen.join() === 'N  An omen is waiting', K.omen);
  ok('every key can be put back', K.reset[0] === 'H' && K.reset[1] === 0, K.reset);
  ok('damaged key settings are ignored', K.good.join() === '2,0,0,0', K.good);
  const big = await p.evaluate(() => {
    NS.menu();
    document.querySelector('.pm [data-p=set]').click();
    const el = document.querySelector('.sf'),
      f = () => parseFloat(getComputedStyle(el).fontSize),
      a = f();
    document.querySelector('[data-a=ts][data-v="1.3"]').click();
    const b = f(),
      w = document.getElementById('ov').scrollWidth - innerWidth;
    document.querySelector('[data-a=ts][data-v="1"]').click();
    NS.closeOv();
    return [a, b, w];
  });
  ok('text can be larger, and still fits', Math.abs(big[1] / big[0] - 1.3) < 0.01 && big[2] <= 0, big);
  // the touch stick is drawn under the thumb at every size
  const st = await p.evaluate(() => {
    const N = NS,
      cv = N.R.domElement,
      cx = CanvasRenderingContext2D.prototype,
      arc = cx.arc,
      touch = (type, x, y) =>
        cv.dispatchEvent(
          new TouchEvent(type, {
            bubbles: true,
            cancelable: true,
            changedTouches: [new Touch({ identifier: 7, target: cv, clientX: x, clientY: y })]
          })
        ),
      at = ts => {
        const saw = [];
        while (N.ov) N.closeOv();
        N.OPT.ts = ts;
        touch('touchstart', 100, 430);
        cx.arc = function (x, y, r) {
          const m = this.getTransform(),
            k = Math.min(2, devicePixelRatio || 1);
          if (r === 52) saw.push([x, y, r].map((v, i) => Math.round((v * m.a + (i ? m.f : m.e)) / k)).join());
          return arc.apply(this, arguments);
        };
        N.pause(false);
        N.frame(0.02);
        N.pause(true);
        cx.arc = arc;
        touch('touchend', 100, 430);
        return saw[0];
      },
      was = [N.inp.touch, N.OPT.ts],
      o = [at(1), at(1.3)];
    [N.inp.touch, N.OPT.ts] = was;
    document.body.classList.remove('touch');
    return o;
  });
  ok('the touch stick stays under the thumb', st.join(' ') === '100,430,52 100,430,52', st);
  // a lost card
  const g = await p.evaluate(
    () =>
      new Promise(f => {
        NS.P.coin = 777;
        NS.pause(false);
        const x = NS.R.getContext().getExtension('WEBGL_lose_context');
        x.loseContext();
        setTimeout(
          () =>
            f([
              document.getElementById('gfx').hidden,
              document.getElementById('gfxp').textContent,
              JSON.parse(localStorage.getItem('nailed-sun-1')).coin
            ]),
          400
        );
      })
  );
  ok('lost card is explained and saved', !g[0] && g[2] === 777, g);
  await p.screenshot({ path: require('./lib/kit').S + 'gfx.png' }).catch(() => {});
  await end();
})();
