import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {join} from 'node:path';
export async function assistantIndex(output){
 const dir=join(output,'hadith-corpus'),dest=join(dir,'words');
 await mkdir(dest,{recursive:true});
 const json=async name=>JSON.parse(await readFile(join(dir,name+'.json'),'utf8'));
 const {books}=await json('manifest'),sections=await json('sections-tr');
 const buckets=Array.from({length:128},()=>new Map()), rows=[];
 for(const {key,title} of books){
  const data=await json(key);
  for(const r of data.records){
   if(!r.text&&!r.arabic)continue;
   const name=sections[key][r.book]||data.sections[r.book]||'Giriş';
   const id=rows.push([key,r.number,name,title])-1;
   const text=[name,r.text,r.arabic].join(' ').toLocaleLowerCase('tr-TR').normalize('NFD').replace(/\p{M}/gu,'').replace(/ı/g,'i').replace(/[’‘'ـ]/g,'');
   for(const token of new Set(text.match(/[\p{L}\p{N}]+/gu))){
    let hash=0;for(const c of token)hash=(hash*31+c.charCodeAt(0))&127;
    const map=buckets[hash];if(!map.has(token))map.set(token,[]);
    map.get(token).push(id);
   }
  }
 }
 await writeFile(join(dest,'rows.json'),JSON.stringify(rows));
 for(const [i,m] of buckets.entries())await writeFile(join(dest,i+'.json'),JSON.stringify(Object.fromEntries(m)));
}
