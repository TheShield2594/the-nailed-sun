// Finds names used before they exist. All files share one scope, so code that runs while the game loads may only use
// `const`, `let` and `class` from further up. The browser says so only when the game starts. This says so in a second.
//
// It follows the code that runs while loading, and every function that code calls by name. It cannot follow
// methods (a.b()), functions kept in objects, functions handed to somebody else to call, or a name that is given
// another function anywhere but in a plain statement of its own. Those still need `node tests/run.mjs guns`, which
// starts the game.
let parser;
try {
  parser = (await import('prettier/plugins/meriyah')).parsers.meriyah;
} catch (e) {
  parser = null; // npm install has not run
}
export const canCheck = !!parser;

const FN = /^(FunctionDeclaration|FunctionExpression|ArrowFunctionExpression)$/,
  RUN = /^(FunctionExpression|ArrowFunctionExpression|ClassExpression)$/; // what a name can hold and be called with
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
          m.set(n, d.id.type === 'Identifier' && d.init && RUN.test(d.init.type) ? d.init : null);
    else if (s.type === 'FunctionDeclaration') m.set(s.id.name, s);
    else if (s.type === 'ClassDeclaration') m.set(s.id.name, s);
  }
  return m;
}

// where in the text each name of a pattern has its value: `b = a` may use the `a` to its left
function settled(p, out = []) {
  if (!p) return out;
  if (p.type === 'ObjectPattern') p.properties.forEach(q => settled(q.value || q.argument, out));
  else if (p.type === 'ArrayPattern') p.elements.forEach(q => settled(q, out));
  else if (p.type === 'RestElement') settled(p.argument, out);
  else if (p.type === 'AssignmentPattern' && p.left.type !== 'Identifier') settled(p.left, out);
  else names(p).forEach(n => out.push([n, to(p)]));
  return out;
}
// every `var` of a function belongs to all of it, however deep it stands
function hoisted(n, m) {
  if (!n || FN.test(n.type) || n.type.startsWith('Class')) return;
  if (n.type === 'VariableDeclaration' && n.kind === 'var')
    n.declarations.forEach(d => names(d.id).forEach(q => m.has(q) || m.set(q, null)));
  kids(n).forEach(q => hoisted(q, m));
}
// true or false where the text alone decides it, else undefined
function truth(n) {
  if (n.type === 'Literal' && !n.regex && !n.bigint) return !!n.value;
  if (n.type === 'UnaryExpression' && n.operator === '!') {
    const t = truth(n.argument);
    return t === undefined ? t : !t;
  }
}
const WAIT = {}; // thrown at an `await`: what follows does not happen at once

// everything that happens at once when `node` runs (or, with `call`, is called): [{name, call, at}], for names from outside it
function happens(node, call) {
  const out = [],
    busy = new Set();
  const look = (n, sc) => sc.findLast(m => m.has(n));
  function enter(f, sc) {
    if (busy.has(f)) return;
    busy.add(f);
    if (f.type.startsWith('Class')) {
      // super() makes one of the parent, and a class without a constructor does that by itself
      const s = [...sc, new Map([['super()', { of: f.superClass, sc }]])];
      if (f.id) s.at(-1).set(f.id.name, f);
      const c = f.body.body.find(q => q.kind === 'constructor');
      if (c) enter(c.value, s);
      else if (f.superClass) callee(f.superClass, sc);
      for (const q of f.body.body)
        if (q.type === 'PropertyDefinition' && !q.static && q.value) walk(q.value, s);
      return;
    }
    if (f.generator) return;
    const m = new Map();
    if (f.id) m.set(f.id.name, null);
    f.params.forEach(p => names(p).forEach(n => m.set(n, null)));
    if (f.type !== 'ArrowFunctionExpression') m.set('arguments', null);
    const s = [...sc, m];
    try {
      f.params.forEach(p => pat(p, s));
      // the defaults above know nothing of these
      hoisted(f.body, m);
      walk(f.body, s);
    } catch (e) {
      if (e !== WAIT) throw e;
    }
  }
  // something that may or may not happen: an `await` in it does not put off what follows. Says whether there was one
  function perhaps(n, sc) {
    try {
      walk(n, sc);
    } catch (e) {
      if (e !== WAIT) throw e;
      return true;
    }
    return false;
  }
  // one of two
  function either(test, a, b, sc) {
    walk(test, sc);
    const t = truth(test);
    if (t !== undefined) return walk(t ? a : b, sc);
    const x = perhaps(a, sc),
      y = perhaps(b, sc);
    if (x && y) throw WAIT;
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
  // what runs when c is called. Reading c itself is walk's work
  function callee(c, sc) {
    if (FN.test(c.type)) return enter(c, sc);
    if (c.type === 'ClassExpression') return enter(c, sc);
    if (c.type === 'Super') {
      const m = look('super()', sc),
        k = m && m.get('super()');
      return k && k.of && callee(k.of, k.sc);
    }
    if (c.type !== 'Identifier') return;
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
      for (const q of n.body.body) if (q.computed) walk(q.key, sc);
      // by now the class itself is there
      const s = [...sc, new Map(n.id ? [[n.id.name, n]] : [])];
      for (const q of n.body.body)
        if (q.type === 'PropertyDefinition' && q.static) walk(q.value, s);
        else if (q.type === 'StaticBlock') {
          const m = declared(q.body);
          hoisted({ type: 'BlockStatement', body: q.body }, m);
          q.body.forEach(k => walk(k, [...s, m]));
        }
    } else if (t === 'AwaitExpression') {
      walk(n.argument, sc);
      throw WAIT;
    } else if (t === 'IfStatement' || t === 'ConditionalExpression')
      either(n.test, n.consequent, n.alternate, sc);
    else if (t === 'LogicalExpression') {
      walk(n.left, sc);
      const l =
        n.operator === '??' ? (n.left.type === 'Literal' ? n.left.value !== null : undefined) : truth(n.left);
      // a left side that settles it, one that leaves it to the right, or nobody knows
      if (l === undefined) perhaps(n.right, sc);
      else if (l === (n.operator === '&&')) walk(n.right, sc);
    } else if (t === 'CallExpression' || t === 'NewExpression') {
      const c = n.callee.property,
        now = (c && NOW.test(c.name)) || (t === 'NewExpression' && n.callee.name === 'Promise');
      // everything is read in the order it is written, and only then does anything run
      if (n.callee.type !== 'Super') walk(n.callee, sc);
      for (const a of n.arguments) walk(a, sc);
      callee(n.callee, sc);
      // a class handed over is only data
      if (now) for (const a of n.arguments) if (FN.test(a.type) || a.type === 'Identifier') callee(a, sc);
    } else if (t === 'MemberExpression') {
      walk(n.object, sc);
      if (n.computed) walk(n.property, sc);
    } else if (t === 'Property') {
      if (n.computed) walk(n.key, sc);
      walk(n.value, sc);
    } else if (t === 'VariableDeclaration') {
      for (const d of n.declarations) {
        walk(d.init, sc);
        pat(d.id, sc);
      }
    } else if (t === 'BlockStatement') {
      const s = [...sc, declared(n.body)];
      n.body.forEach(q => walk(q, s));
    } else if (t === 'SwitchStatement') {
      walk(n.discriminant, sc);
      const s = [...sc, declared(n.cases.flatMap(c => c.consequent))];
      n.cases.forEach(c => {
        perhaps(c.test, s);
        for (const q of c.consequent) if (perhaps(q, s)) break;
      });
    } else if (/^For/.test(t)) {
      const d = n.init || n.left,
        s = d && d.type === 'VariableDeclaration' ? [...sc, declared([d])] : sc;
      [n.init, n.left, n.right, n.test].forEach(q => walk(q, s));
      if (n.await) throw WAIT;
      if (n.test && truth(n.test) === false) return;
      if (!perhaps(n.body, s)) perhaps(n.update, s);
    } else if (t === 'WhileStatement') {
      walk(n.test, sc);
      if (truth(n.test) !== false) perhaps(n.body, sc);
    } else if (t === 'TryStatement') {
      const w = perhaps(n.block, sc);
      perhaps(n.handler, sc);
      if (w) throw WAIT;
      walk(n.finalizer, sc);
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
  // name -> when it exists, and the function it holds. In its own pattern it exists as soon as its part is done
  const G = new Map(),
    fns = declared(body),
    late = [];
  for (const s of body) {
    if (s.type === 'VariableDeclaration' && s.kind !== 'var')
      for (const d of s.declarations)
        for (const [n, end] of settled(d.id)) G.set(n, { at: to(d), in: [from(d.id), to(d.id)], end });
    else if (s.type === 'ClassDeclaration') G.set(s.id.name, { at: to(s) });
    else if (s.type === 'ExpressionStatement') {
      const a = s.expression;
      if (a.type === 'AssignmentExpression' && a.operator === '=' && a.left.type === 'Identifier')
        late.push([a.left.name, to(a), RUN.test(a.right.type) ? a.right : null]);
    }
  }
  const early_ = (g, at) => g && (g.in && at >= g.in[0] && at < g.in[1] ? g.end : g.at) > at;
  const memo = new Map(),
    // what calling n does at that moment: the last function it was given by then
    inside = (n, at) => {
      const l = late.findLast(q => q[0] === n && q[1] <= at),
        f = l ? l[2] : fns.get(n);
      if (!f) return [];
      if (!memo.has(f)) memo.set(f, happens(f, true));
      return memo.get(f);
    };
  const bad = new Map();
  for (const s of body) {
    if (s.type === 'FunctionDeclaration') continue;
    for (const u of happens(s)) {
      const seen = new Set();
      const go = (q, way) => {
        const t = G.get(q.name);
        // a function that is not there yet cannot be called, so there is no need to look inside
        if (early_(t, u.at)) {
          const k = q.name + '|' + (way[0] || '');
          if (!bad.has(k))
            bad.set(
              k,
              `${where(u.at)} uses ${q.name}${way.length ? ` (through ${way.join(', ')}, at ${where(q.at)})` : ''} before ${where(t.at)} makes it`
            );
          return;
        }
        if (!q.call || seen.has(q.name)) return;
        seen.add(q.name);
        for (const r of inside(q.name, u.at)) go(r, [...way, q.name + '()']);
      };
      go(u, []);
    }
  }
  return [...bad.values()];
}
