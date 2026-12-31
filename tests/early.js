// Does the check in scripts/early.mjs catch names used too early, and leave good code alone? No browser needed.
(async () => {
  const { early } = await import('../scripts/early.mjs');
  let ok = true;
  const look = (what, a, b, want) => {
    const l = early([
      { name: 'a', code: a + '\n' },
      { name: 'b', code: b + '\n' }
    ]);
    const good = want ? l.length === 1 && l[0].includes(want) : !l.length;
    if (!good) ok = false;
    console.log((good ? 'ok   ' : 'FAIL ') + what + (good ? '' : '  ' + JSON.stringify(l)));
  };
  const L = 'const LATER = 1;';
  look('used outright', 'const x = LATER + 1;', L, 'src/a.js:1 uses LATER before src/b.js:1');
  look('used in a template and an object', 'const x = { q: `${LATER}` };', L, 'uses LATER');
  look(
    'used by a function that is called',
    '\nfunction f() { return LATER; }\nf();',
    L,
    'src/a.js:3 uses LATER (through f()'
  );
  look('two calls deep', 'const g = () => LATER, f = () => g();\nf();', L, 'through f(), g()');
  look('called before it exists', 'f();', 'const f = () => 1;', 'uses f');
  look('inside forEach', '[1].forEach(q => LATER + q);', L, 'uses LATER');
  look('inside a function that calls itself', '(() => { const k = () => LATER; k(); })();', L, 'uses LATER');
  look('in a constructor', 'class A { constructor() { this.x = LATER; } }\nnew A();', L, 'through A()');
  look('its own name', 'const x = x + 1;', '', 'uses x');
  look('a parent class', 'class A extends LATER {}', 'class LATER {}', 'uses LATER');
  look('written to', 'q = 1;', 'let q = 0;', 'uses q');
  look('a default value', 'function f(a = LATER) {}\nf();', L, 'uses LATER');
  look('only used later', 'const f = () => LATER;', L + ' f();');
  look(
    'a class nobody has made one of',
    'class A { constructor() { this.x = LATER; } m() { return LATER; } }',
    L
  );
  look('a function from further down', 'f();', 'function f() {}');
  look(
    'a local with the same name',
    'function f(LATER) { return LATER; }\nf(1);\n{ const LATER = 2; LATER; }',
    L
  );
  look('a key and a property', 'const x = { LATER: 1 };\nx.LATER;', L);
  look('handed over for later', 'addEventListener("x", () => LATER);\nsetTimeout(() => LATER);', L);
  look('called after it exists', 'function f() { return LATER; }', L + '\nf();');
  look('calls itself', 'function f(n) { return n ? f(n - 1) : 0; }\nf(3);', L);
  if (!ok) process.exitCode = 1;
})();
