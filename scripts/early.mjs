// Finds names used before they exist. All files share one scope, so code that runs while the game loads may only use
// `const`, `let` and `class` from further up. The browser says so only when the game starts. This says so in a second.
//
// It follows the code that runs while loading, and every function that code calls by name. It cannot follow
// methods (a.b()), functions kept in objects, or functions handed to somebody else to call. Those still need
// `node tests/run.mjs guns`, which starts the game.
let parser;
try {
  parser = (await import('prettier/plugins/meriyah')).parsers.meriyah;
} catch (e) {
  parser = null; // npm install has not run
}
export const canCheck = !!parser;

const FN = /^(FunctionDeclaration|FunctionExpression|ArrowFunctionExpression)$/;
// these call what they are given before they return
const NOW =
  /^(forEach|map|filter|reduce|reduceRight|some|every|find|findIndex|findLast|sort|flatMap|from|replace|replaceAll|traverse)$/;
const kids = n => {
  const out = [];
  for (const k in n) {
    if (k === 'loc' || k === 'range' || k === 'comments' || k === 'tokens') continue;
    const v = n[k];
    if (Array.isArray(v)) out.push(...v.filter(q => q && q.type));
    else if (v && v.type) out.push(v);
  }
  return out;
};
const from = n => (n.range ? n.range[0] : n.start),
  to = n => (n.range ? n.range[1] : n.end);

// the names a pattern declares: a, {a, b: c}, [a, ...b], a = 1
function names(p, out = []) {
  if (!p) return out;
  if (p.type === 'Identifier') out.push(p.name);
  else if (p.type === 'ObjectPattern') p.properties.forEach(q => names(q.value || q.argument, out));
  else if (p.type === 'ArrayPattern') p.elements.forEach(q => names(q, out));
  else if (p.type === 'AssignmentPattern') names(p.left, out);
  else if (p.type === 'RestElement') names(p.argument, out);
  return out;
}
// what a list of statements declares: name -> the function it holds, or null
function declared(list, m = new Map()) {
  for (const s of list) {
    if (s.type === 'VariableDeclaration')
      for (const d of s.declarations)
        for (const n of names(d.id))
          m.set(n, d.id.type === 'Identifier' && d.init && FN.test(d.init.type) ? d.init : null);
    else if (s.type === 'FunctionDeclaration') m.set(s.id.name, s);
    else if (s.type === 'ClassDeclaration') m.set(s.id.name, s);
  }
  return m;
}

// everything that happens at once when `node` runs (or, with `call`, is called): [{name, call, at}], for names from outside it
function happens(node, call) {
  const out = [],
    busy = new Set();
  const look = (n, sc) => sc.findLast(m => m.has(n));
  function enter(f, sc) {
    if (busy.has(f)) return;
    busy.add(f);
    if (f.type.startsWith('Class')) {
      if (f.superClass) walk(f.superClass, sc);
      for (const q of f.body.body)
        if (q.kind === 'constructor') enter(q.value, sc);
        else if (q.type === 'PropertyDefinition' && !q.static && q.value) walk(q.value, sc);
      return;
    }
    if (f.generator) return;
    const m = new Map();
    if (f.id) m.set(f.id.name, null);
    f.params.forEach(p => names(p).forEach(n => m.set(n, null)));
    if (f.type !== 'ArrowFunctionExpression') m.set('arguments', null);
    const s = [...sc, m];
    f.params.forEach(p => pat(p, s));
    walk(f.body, s);
  }
  // a pattern: only its defaults and computed keys run
  function pat(p, sc) {
    if (!p) return;
    if (p.type === 'AssignmentPattern') {
      walk(p.right, sc);
      pat(p.left, sc);
    } else if (p.type === 'ObjectPattern')
      p.properties.forEach(q => {
        if (q.computed) walk(q.key, sc);
        pat(q.value || q.argument, sc);
      });
    else if (p.type === 'ArrayPattern') p.elements.forEach(q => pat(q, sc));
    else if (p.type === 'RestElement') pat(p.argument, sc);
  }
  function callee(c, sc) {
    if (FN.test(c.type)) return enter(c, sc);
    if (c.type !== 'Identifier') return walk(c, sc);
    const m = look(c.name, sc);
    if (!m) return out.push({ name: c.name, call: true, at: from(c) });
    const f = m.get(c.name);
    if (f) enter(f, sc.slice(0, sc.indexOf(m) + 1));
  }
  function walk(n, sc) {
    if (!n) return;
    const t = n.type;
    if (FN.test(t)) return;
    if (t === 'Identifier') {
      if (!look(n.name, sc)) out.push({ name: n.name, at: from(n) });
    } else if (t === 'ClassDeclaration' || t === 'ClassExpression') {
      if (n.superClass) walk(n.superClass, sc);
      for (const q of n.body.body) {
        if (q.computed) walk(q.key, sc);
        if (q.type === 'PropertyDefinition' && q.static) walk(q.value, sc);
      }
    } else if (t === 'CallExpression' || t === 'NewExpression') {
      callee(n.callee, sc);
      const c = n.callee.property,
        now = (c && NOW.test(c.name)) || (t === 'NewExpression' && n.callee.name === 'Promise');
      for (const a of n.arguments) {
        if (now && FN.test(a.type)) enter(a, sc);
        else if (now && a.type === 'Identifier') callee(a, sc);
        else walk(a, sc);
      }
    } else if (t === 'MemberExpression') {
      walk(n.object, sc);
      if (n.computed) walk(n.property, sc);
    } else if (t === 'Property') {
      if (n.computed) walk(n.key, sc);
      walk(n.value, sc);
    } else if (t === 'VariableDeclaration') {
      for (const d of n.declarations) {
        pat(d.id, sc);
        walk(d.init, sc);
      }
    } else if (t === 'BlockStatement') {
      const s = [...sc, declared(n.body)];
      n.body.forEach(q => walk(q, s));
    } else if (t === 'SwitchStatement') {
      walk(n.discriminant, sc);
      const s = [...sc, declared(n.cases.flatMap(c => c.consequent))];
      n.cases.forEach(c => (walk(c.test, s), c.consequent.forEach(q => walk(q, s))));
    } else if (/^For/.test(t)) {
      const d = n.init || n.left,
        s = d && d.type === 'VariableDeclaration' ? [...sc, declared([d])] : sc;
      [n.init, n.left, n.right, n.test, n.update, n.body].forEach(q => walk(q, s));
    } else if (t === 'CatchClause') {
      const m = new Map(names(n.param).map(q => [q, null]));
      walk(n.body, [...sc, m]);
    } else if (/^(Labeled|Break|Continue)Statement$/.test(t)) walk(n.body, sc);
    else kids(n).forEach(q => walk(q, sc));
  }
  if (call) enter(node, []);
  else walk(node, []);
  return out;
}

// files: [{name, code}] in the order they are joined. Gives back a line of text for each mistake
export function early(files) {
  let all = '{';
  const start = files.map(f => {
    const o = all.length;
    all += f.code;
    return o;
  });
  all += '}';
  const where = p => {
    const i = start.findLastIndex(o => o <= p);
    return `src/${files[i].name}.js:${all.slice(start[i], p).split('\n').length}`;
  };
  const body = parser.parse(all, {}).body[0].body;
  // name -> when it exists, and the function it holds
  const G = new Map(),
    fns = declared(body);
  for (const s of body) {
    if (s.type === 'VariableDeclaration' && s.kind !== 'var')
      for (const d of s.declarations) for (const n of names(d.id)) G.set(n, to(d));
    else if (s.type === 'ClassDeclaration') G.set(s.id.name, to(s));
  }
  const memo = new Map(),
    inside = n => {
      if (!memo.has(n)) memo.set(n, fns.get(n) ? happens(fns.get(n), true) : []);
      return memo.get(n);
    };
  const bad = new Map();
  for (const s of body) {
    if (s.type === 'FunctionDeclaration') continue;
    for (const u of happens(s)) {
      const seen = new Set();
      const go = (q, way) => {
        const t = G.get(q.name);
        // a function that is not there yet cannot be called, so there is no need to look inside
        if (t > u.at) {
          const k = q.name + '|' + (way[0] || '');
          if (!bad.has(k))
            bad.set(
              k,
              `${where(u.at)} uses ${q.name}${way.length ? ` (through ${way.join(', ')}, at ${where(q.at)})` : ''} before ${where(t)} makes it`
            );
          return;
        }
        if (!q.call || seen.has(q.name)) return;
        seen.add(q.name);
        for (const r of inside(q.name)) go(r, [...way, q.name + '()']);
      };
      go(u, []);
    }
  }
  return [...bad.values()];
}
