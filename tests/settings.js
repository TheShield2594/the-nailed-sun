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
