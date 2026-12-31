// The settings page (d, or m for a phone) and the speed read-out (s).
// node tests/look/settings.js d
(async () => {
  const S = require('../lib/kit').S,
    n = process.argv[2],
    [w, h] = n === 'm' ? [390, 780] : [800, 500];
  const { b, p, s, bad } = await require('../lib/kit').kit({ vp: { width: w, height: h } });
  await p.evaluate(() => NS.pause(true));
  if (n === 's') {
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
      NS.OPT.spd = 1;
    });
    await s('set_s', `(()=>{NS.pause(false);NS.reset();for(let i=0;i<4;i++)NS.frame(.3);NS.pause(true)})()`);
  } else {
    await p.evaluate(() => {
      document.getElementById('title').hidden = false;
      NS.R.render = () => {};
      document.getElementById('tset').click();
    });
    await p.waitForTimeout(900);
    await p.screenshot({ path: S + 'set_' + n + '.png', timeout: 90000 });
  }
  console.log(n, bad());
  process.exit();
})();
