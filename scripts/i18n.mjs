// Translation helper.
//   node scripts/i18n.mjs extract   writes src/locales/en.json: every translatable English string by key
//   node scripts/i18n.mjs merge     folds src/locales/parts/<code>.*.json into src/locales/<code>.json
//   node scripts/i18n.mjs check     reports, per language: missing keys, keys that no longer exist, keys whose
//                                   English changed since en.json was extracted, and broken {placeholders},
//                                   `code`, **bold** or | line breaks. Exits 1 if anything needs fixing.
// To translate new or changed text: edit data.js / articles.js, run check, translate the keys it lists,
// then run extract so en.json matches the English you translated from.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = path.join(root, 'src/locales');
const { collect, CODES, DEFAULT } = await import(pathToFileURL(path.join(root, 'src/i18n.js')).href);
const read = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const write = (f, o) => fs.writeFileSync(f, JSON.stringify(o, null, 1) + '\n');
const cmd = process.argv[2];
const current = collect();

if (cmd === 'extract') {
  fs.mkdirSync(dir, { recursive: true });
  write(path.join(dir, 'en.json'), current);
  console.log(`en.json: ${Object.keys(current).length} strings`);
} else if (cmd === 'merge') {
  const parts = path.join(dir, 'parts');
  for (const code of CODES.filter(c => c !== DEFAULT)) {
    const files = fs.existsSync(parts) ? fs.readdirSync(parts).filter(f => f.startsWith(code + '.') && f.endsWith('.json')) : [];
    if (!files.length) continue;
    const out = fs.existsSync(path.join(dir, code + '.json')) ? read(path.join(dir, code + '.json')) : {};
    for (const f of files) Object.assign(out, read(path.join(parts, f)));
    // keep the English key order
    const sorted = Object.fromEntries(Object.keys(current).filter(k => k in out).map(k => [k, out[k]]));
    write(path.join(dir, code + '.json'), sorted);
    console.log(`${code}.json: ${Object.keys(sorted).length} strings from ${files.join(', ')}`);
  }
} else if (cmd === 'check') {
  const snap = fs.existsSync(path.join(dir, 'en.json')) ? read(path.join(dir, 'en.json')) : {};
  const changed = Object.keys(current).filter(k => k in snap && snap[k] !== current[k]);
  const added = Object.keys(current).filter(k => !(k in snap));
  let bad = 0;
  if (changed.length || added.length) {
    bad++;
    console.log(`English changed since en.json was extracted: ${changed.length} edited, ${added.length} new`);
    [...changed, ...added].slice(0, 40).forEach(k => console.log('  ' + k));
  }
  // things that must survive translation unchanged in number
  const marks = s => [(s.match(/\{\w+\}/g) || []).sort().join(','), (s.match(/`/g) || []).length, (s.match(/\*\*/g) || []).length, (s.match(/\|/g) || []).length].join(' / ');
  for (const code of CODES.filter(c => c !== DEFAULT)) {
    const f = path.join(dir, code + '.json');
    if (!fs.existsSync(f)) { console.log(`${code}: no file`); bad++; continue; }
    const t = read(f);
    const missing = Object.keys(current).filter(k => typeof t[k] !== 'string' || !t[k].trim());
    const extra = Object.keys(t).filter(k => !(k in current));
    const broken = Object.keys(current).filter(k => typeof t[k] === 'string' && marks(t[k]) !== marks(current[k]));
    const same = Object.keys(current).filter(k => t[k] === current[k] && current[k].split(/\s+/).length > 4);
    const ok = !missing.length && !extra.length && !broken.length;
    if (!ok) bad++;
    console.log(`${code}: ${Object.keys(t).length} strings, ${missing.length} missing, ${extra.length} unknown, ${broken.length} with broken markup, ${same.length} left in English`);
    for (const [name, list] of [['missing', missing], ['unknown', extra], ['broken', broken]])
      list.slice(0, 15).forEach(k => console.log(`  ${name}: ${k}${name === 'broken' ? `  (${marks(current[k])} vs ${marks(t[k])})` : ''}`));
  }
  process.exit(bad ? 1 : 0);
} else {
  console.log('usage: node scripts/i18n.mjs extract | merge | check');
}
