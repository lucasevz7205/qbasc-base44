import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
const ser=(a,n)=>n==='line'?'[\n'+a.map(x=>JSON.stringify(x)).join(',\n')+'\n]':JSON.stringify(a,null,n);
const ROOT='src/data/kits'; const apply=process.argv.includes('--write');
const digits=fs.readFileSync('.tmp-dificuldade/kitdigits.txt','utf8').replace(/\s/g,'');
const todo=[]; const files={};
{ const f=path.join(ROOT,'da-10-1','itens.json'); const text=fs.readFileSync(f,'utf8'); const arr=JSON.parse(text); const p='kits/da-10-1'; files[p]={f,text,arr}; arr.forEach((it,idx)=>{ if(it.dificuldade===undefined||it.dificuldade===null||it.dificuldade==='') todo.push([p,it.id,idx]); }); }
for (const m of fs.readdirSync(ROOT)) { const md=path.join(ROOT,m); if(!fs.statSync(md).isDirectory()) continue;
  for (const k of fs.readdirSync(md)) { const f=path.join(md,k,'itens.json'); if(!fs.existsSync(f)) continue;
    const text=fs.readFileSync(f,'utf8'); const arr=JSON.parse(text); const p=`${m}/${k}`;
    files[p]={f,text,arr};
    arr.forEach((it,idx)=>{ if(it.dificuldade===undefined||it.dificuldade===null||it.dificuldade==='') todo.push([p,it.id,idx]); }); } }
const cmp=(a,b)=>a<b?-1:a>b?1:0; todo.sort((a,b)=>cmp(a[0],b[0])||cmp(a[1],b[1]));
console.log('idsha',crypto.createHash('sha256').update(todo.map(t=>t[1]).join('\n')).digest('hex'));console.log('todo',todo.length,'digits',digits.length);
if(todo.length!==digits.length) process.exit(2);
let fmtOk=0,fmtBad=[];
for (const [p,o] of Object.entries(files)) { o.ind=[2,1,4,'\t','line'].find(n=>{const re=ser(o.arr,n);return re===o.text||re+'\n'===o.text}); if(o.ind!==undefined) fmtOk++; else fmtBad.push(p); }
console.log('format-preserving',fmtOk,'bad',fmtBad.length,fmtBad.slice(0,5));
todo.forEach(([p,id,idx],n)=>{ const it=files[p].arr[idx]; it.dificuldade=Number(digits[n]); it.dificuldadeOrigem='classificacao-lote-2026-12-08'; });
const touched=new Set(todo.map(t=>t[0]));
if(apply) for(const p of touched){ const {f,text,arr}=files[p]; if(files[p].ind===undefined) throw new Error("fmt "+p); fs.writeFileSync(f, ser(arr,files[p].ind)+(text.endsWith('\n')?'\n':'')); }
console.log('files touched',touched.size, apply?'WRITTEN':'dry-run');
