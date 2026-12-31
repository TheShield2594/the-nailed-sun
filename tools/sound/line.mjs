// The key of a spoken line. The game finds a recording by the exact words, so changing a word needs a new one.
//   node tools/sound/line.mjs "Gus" "I pour."            prints the key and whether it is recorded
//   node tools/sound/line.mjs "Gus" "I pour." --add      adds it to assets/voices/lines.json for voices.py to speak
import fs from 'node:fs';
const [who, t, add] = process.argv.slice(2);
if (!t) {
  console.error('Use: node tools/sound/line.mjs "Who" "What they say" [--add]');
  process.exit(1);
}
const key = s => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36);
};
const dir = new URL('../../assets/voices/', import.meta.url),
  L = JSON.parse(fs.readFileSync(new URL('lines.json', dir), 'utf8')),
  of = k => L.find(q => q.k === k);
// the words alone, unless somebody else already says exactly the same: then name and words
const both = key(who + ':' + t),
  words = key(t);
const k = of(both) || (of(words) && of(words).who !== who) ? both : words,
  known = of(k);
console.log(k, fs.existsSync(new URL(k + '.mp3', dir)) ? 'is recorded' : 'has no recording');
if (add === '--add' && !known) {
  L.push({ k, who, t });
  fs.writeFileSync(new URL('lines.json', dir), JSON.stringify(L));
  console.log('added to assets/voices/lines.json');
}
