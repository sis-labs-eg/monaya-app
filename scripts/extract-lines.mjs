// Every Arabic line the app can speak, so we can pre-record Egyptian clips.
import fs from 'node:fs';
import path from 'node:path';
const ROOT = new URL('..', import.meta.url).pathname;
const files = [];
(function walk(dir){ for (const e of fs.readdirSync(dir,{withFileTypes:true})) { const p=path.join(dir,e.name);
  if (e.isDirectory()) walk(p); else if (/\.(ts|tsx)$/.test(e.name)) files.push(p); } })(path.join(ROOT,'src'));
const out = new Set();
const AR = /[\u0600-\u06FF]/;
for (const f of files) {
  const src = fs.readFileSync(f,'utf8');
  for (const m of src.matchAll(/(['"`])((?:\\.|(?!\1)[^\\])*)\1/g)) {
    const v = m[2];
    if (!AR.test(v)) continue;
    if (v.length < 2) continue;
    out.add(v.replace(/\$\{[^}]*\}/g, '{x}'));
  }
}
const clean = (s) => s
  .replace(/\{name\}/g,'مُنايا').replace(/\{x\}/g,' ')
  .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{2B00}-\u{2BFF}]/gu,'')
  .replace(/\s+/g,' ').replace(/^[\s.،!?]+|[\s.،!?]+$/g,'').trim();
const final = new Set();
for (const s of out) { const c = clean(s); if (c.length>1 && c.split(' ').length<=14) final.add(c); }
const list = [...final].sort();
fs.writeFileSync('/tmp/strings.json', JSON.stringify(list,null,1));
console.log('lines:', list.length);
