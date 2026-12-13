import fs from 'node:fs';
const l = JSON.parse(fs.readFileSync('/tmp/strings.json','utf8'));
const bad = /[\\/(){}[\]<>=;|%_+*#"]/;
const AR = /[\u0600-\u06FF]/g;
const keep = l.filter(s => {
  if (bad.test(s)) return false;
  if (!/^[\u0600-\u06FF0-9\s.,!?؟،:؛\-–]+$/.test(s)) return false;
  const ar = (s.match(AR)||[]).length;
  if (ar / s.length < 0.6) return false;
  if (s.length > 90) return false;
  return true;
});
fs.writeFileSync('/tmp/lines.json', JSON.stringify(keep,null,1));
console.log('kept', keep.length, 'dropped', l.length-keep.length);
console.log(keep.slice(0,8).join('\n'));
