import fs from 'node:fs';
const R=process.cwd();
const src=fs.readFileSync(R+'/app/api/chat/route.ts','utf8');
const re={};for(const m of src.matchAll(/const (OFFSPEC_[A-Z]+) =\s*\n?\s*(\/(?:\\.|[^\/\n])+\/[a-z]*);/g))re[m[1]]=eval(m[2]);
const kindOf={'aqa-biology':'OFFSPEC_BIOLOGY','aqa-chemistry':'OFFSPEC_CHEMISTRY','edexcel-maths':'OFFSPEC_MATHS','aqa-physics':'OFFSPEC_PHYSICS','edexcel-further-maths':'OFFSPEC_FURTHERMATHS','ocr-computer-science':'OFFSPEC_COMPSCI','edexcel-economics':'OFFSPEC_ECONOMICS'};
const subs=JSON.parse(fs.readFileSync(R+'/content/subjects.json','utf8'));
const readJ=p=>{try{return JSON.parse(fs.readFileSync(p,'utf8'))}catch{return null}};
const strs=(o,out=[])=>{if(typeof o==='string')out.push(o);else if(Array.isArray(o))o.forEach(x=>strs(x,out));else if(o&&typeof o==='object')Object.values(o).forEach(x=>strs(x,out));return out};
let total=0;
for(const s of subs){const rx=re[kindOf[s.id]];if(!rx){console.log('NO REGEX',s.id);continue}
  const texts=[];
  for(const d of ['questions','glossary','topics','sequences']){const j=readJ(`${R}/content/${d}/${s.id}.json`);if(j)strs(j,texts)}
  const nd=`${R}/content/notes`;if(fs.existsSync(nd))for(const f of fs.readdirSync(nd))if(f.includes(s.id)){const j=readJ(`${nd}/${f}`);if(j)strs(j,texts)}
  const pr=readJ(R+'/content/prompts.json');if(pr)strs(pr[s.id]??[],texts);
  const hits=new Map();let n=0;
  for(const t of texts){const m=rx.exec(t);if(m){n++;const k=m[0].trim().slice(0,40).toLowerCase();hits.set(k,(hits.get(k)||0)+1)}}
  total+=n;console.log(`${s.id}: ${texts.length} strings scanned, ${n} flagged`,[...hits].sort((a,b)=>b[1]-a[1]).slice(0,8).map(([k,v])=>`"${k}"×${v}`).join(', '));
}
console.log('total flagged:',total);
