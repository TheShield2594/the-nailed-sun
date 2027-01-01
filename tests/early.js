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
  // the harder corners
  look('a class kept in a name', 'const A = class { constructor() { return LATER; } };\nnew A();', L, 'A()');
  look(
    'what the parent class does',
    'class B { constructor() { LATER; } }\nclass A extends B {}\nnew A();',
    L,
    'through A(), B()'
  );
  look(
    'and by way of super()',
    'class B { constructor() { LATER; } }\nclass A extends B { constructor() { super(); } }\nnew A();',
    L,
    'through A(), B()'
  );
  look('a static block', 'class A { static { LATER; } }', L, 'uses LATER');
  look('a class that uses itself in a static field', 'class A { static x = 1; static y = A.x; }', L);
  look('a function given later', 'let f = () => {};\nf = () => LATER;\nf();', L, 'through f()');
  look('called before it was given', 'let f = () => {};\nf();\nf = () => LATER;', L);
  look('a pattern that uses itself', 'const [a = a] = [];', '', 'uses a');
  look('a pattern made of itself', 'const { a = 1 } = a;', '', 'uses a');
  look('a pattern that uses its left side', 'const [a, b = a] = [1];', '');
  look('a var deep inside', 'function f() { if (true) { var LATER = 2; } return LATER; }\nf();', L);
  look(
    'a default before that var',
    'function f(a = LATER) { if (a) { var LATER = 2; } }\nf();',
    L,
    'uses LATER'
  );
  look('after an await', 'async function f() { await 0; return LATER; }\nf();', L);
  look('a name called with an await', 'async function f() { LATER(await 0); }\nf();', L, 'uses LATER');
  look('the owner of a method too', 'async function f() { LATER.m(await 0); }\nf();', L, 'uses LATER');
  look(
    'and one picked by a name',
    'const o = {};\nasync function f() { o[LATER](await 0); }\nf();',
    L,
    'uses LATER'
  );
  look(
    'and a call that gives the function',
    'function g() { return LATER; }\nasync function f() { g()(await 0); }\nf();',
    L,
    'uses LATER'
  );
  look(
    'a class handed over and never made',
    '[1].map(x => x, class { constructor() { return LATER; } });',
    L
  );
  look(
    'a callback before an await',
    'async function f() { [1].map(LATER, await 0); }\nf();',
    L,
    'uses LATER'
  );
  look(
    'what a callback does, only after that await',
    'function g() { return LATER; }\nasync function f() { [1].map(g, await 0); }\nf();',
    L
  );
  look(
    'what it does, only after that await',
    'function g() { return LATER; }\nasync function f() { g(await 0); }\nf();',
    L
  );
  look('before an await', 'async function f() { LATER; await 0; }\nf();', L, 'uses LATER');
  look(
    'past an await that may not happen',
    'async function f(a) { if (a) await 0; LATER; }\nf();',
    L,
    'uses LATER'
  );
  look('a side that never runs', 'const x = true || LATER, y = false && LATER, z = true ? 1 : LATER;', L);
  look('a side that may run', 'const q = Math.random(), x = q && LATER;', L, 'uses LATER');
  if (!ok) process.exitCode = 1;
})();
