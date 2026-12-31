// Inside a building, in its own coordinates.
// node tests/look/room.js sal 0 4 0 -.1       sal dry bank tel she smi hot doc h0-h4 church farm rail
(async () => {
  const [k, lx, lz, dy, pi, up] = process.argv.slice(2);
  const { b, p, s, bad } = await require('../lib/kit').kit({ t: 1, vp: { width: 800, height: 450 } });
  await p.addStyleTag({ content: '#hud{opacity:0}' }).catch(() => {});
  const H = {
    sal: [-20, 24, 1.5708],
    dry: [-19, 6, 1.5708],
    bank: [-19, -11, 1.5708],
    tel: [-18, -27, 1.5708],
    she: [19, 25, -1.5708],
    smi: [19, 9, -1.5708],
    hot: [20, -8, -1.5708],
    doc: [18, -25, -1.5708],
    h0: [-40, 40, 0.5],
    h1: [-46, 18, 1.4],
    h2: [42, 44, -0.7],
    h3: [45, 20, -1.7],
    h4: [40, -4, -1.5],
    church: [0, -60, 0],
    farm: [-112, 144, 0.3],
    rail: [-222, 24, 1.5708]
  };
  const [X, Z, a] = H[k],
    c = Math.cos(a),
    q = Math.sin(a),
    x = X + lx * c + lz * q,
    z = Z - lx * q + lz * c;
  await s(
    'r_' + k + (up ? 'u' : ''),
    `(()=>{NS.go(${x},${up ? `NS.H(${x},${z})+${up}` : 'null'},${z},${a}+${+dy},${+pi},215,36);NS.step(14,.03,0,4)})()`
  );
  console.log(bad());
  await b.close();
})();
