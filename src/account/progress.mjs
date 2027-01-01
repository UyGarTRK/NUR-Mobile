// Shared by the Android shell, website and synchronization tests.
export const hatimKey='nurHatimProgressV1';
export const hatimStorage=uid=>'salat.hatim.v1:'+(uid||'guest');
function validateHatim(data){
 const invalid=()=>{throw Error('İlerleme kaydındaki hatim verileri geçersiz.')};
 if(!Array.isArray(data?.books)||!Number.isInteger(data.selected)||data.selected<0||data.selected>=Math.max(1,data.books.length))invalid();
 const names=new Set();
 for(const b of data.books){
  if(typeof b?.name!=='string'||!b.name.trim()||b.name.length>80||names.has(b.name)||!Array.isArray(b.parts)||b.parts.length!==30)invalid();
  names.add(b.name);
  for(const p of b.parts){
   if(!plain(p)||typeof p.read!=='boolean'||typeof p.note!=='string'||p.note.length>2000)invalid();
  }
  const pos=b.position;
  if(pos!==undefined&&(!plain(pos)||!Number.isInteger(pos.part)||pos.part<1||pos.part>30||!Number.isInteger(pos.chapter)||pos.chapter<0||pos.chapter>113||!Number.isInteger(pos.verse)||pos.verse<0||pos.verse>285||![24,102].includes(pos.reader)))invalid();
 }
}
// Names are unique and immutable within a user's hatim list. Array order can differ by device.
function mergeHatim(base,local,remote,choose){
 const byName=data=>new Map((data?.books||[]).map(book=>[book.name,book]));
 const prev=byName(base),left=byName(local),right=byName(remote);
 const books=[];
 for(const name of new Set([...left.keys(),...right.keys()])){
  const b=prev.get(name),l=left.get(name),r=right.get(name);
  if(!l||!r){
   const value=choose(b,l,r,'Hatim · '+name);
   if(value)books.push(value);
   continue;
  }
  const parts=l.parts.map((item,i)=>{
   const old=b?.parts[i],other=r.parts[i],label=name+' · '+(i+1)+'. cüz';
   const settings=p=>p?.chapter===undefined?undefined:{chapter:p.chapter,verse:p.verse,reader:p.reader};
   return {
    read:choose(old?.read??false,item.read,other.read,label),
    note:choose(old?.note??'',item.note,other.note,label+' notu'),
    ...choose(settings(old),settings(item),settings(other),label+' başlangıcı')
   };
  });
  const book={name,parts};
  if(!parts.every(p=>p.read)){
   const pos=choose(b?.position,l.position,r.position,name+' · Kaldığım yer');
   if(pos)book.position=pos;
  }
  books.push(book);
 }
 const selected=d=>d?.books[d.selected]?.name;
 const current=selected(local)===selected(base)?selected(remote):selected(local);
 return {books,selected:Math.max(0,books.findIndex(b=>b.name===current))};
}

export const keys=[hatimKey,'nurEducationProgressV1','nurAlphabetTrainingV1','nurLetterFormsTrainingV1','nurHarakatTrainingV1','nurJoiningTrainingV1','nurQuranNotes','nurQuranBookmark','nurMushafPositionV1','nurDhikrCount','nurDhikrSelection','nurDhikrHistoryV1','nurFastingProgressV1'];
export const tracked=key=>keys.includes(key)||/^nurGuidedTrainingV1:[a-z0-9-]+$/.test(key);
const plain=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
function safe(v){if(v&&typeof v==='object')for(const k of Object.keys(v)){if(['__proto__','prototype','constructor'].includes(k))throw Error('Geçersiz kayıt alanı');safe(v[k]);}}
export function validate(values){
 if(!plain(values)||Object.keys(values).length>100||new TextEncoder().encode(JSON.stringify(values)).length>700000)throw Error('İlerleme kaydı çok büyük veya geçersiz.');
 for(const [key,value]of Object.entries(values)){if(!tracked(key)||typeof value!=='string')throw Error('Beklenmeyen ilerleme kaydı.');const parsed=JSON.parse(value);safe(parsed);if(key===hatimKey)validateHatim(parsed);}
 return values;
}
const canonical=v=>JSON.stringify(v&&typeof v==='object'?(Array.isArray(v)?v.map(x=>JSON.parse(canonical(x))):Object.fromEntries(Object.keys(v).sort().map(k=>[k,JSON.parse(canonical(v[k]))]))):v);
export const equal=(a,b)=>a===b||(a!==undefined&&b!==undefined&&canonical(a)===canonical(b));
export function snapshot(storage,uid=storage.getItem('nurAccountOwnerV2')){
 const values={},personal=hatimStorage(uid);
 for(let i=0;i<storage.length;i++){
  const key=storage.key(i);
  if(key===personal)values[hatimKey]=storage.getItem(key);
  else if(key!==hatimKey&&tracked(key))values[key]=storage.getItem(key);
 }
 return validate(values);
}
export function merge(base,local,remote,choice=null){
 [base,local,remote].forEach(validate);const values={},conflicts=[];
 const choose=(b,l,r,path)=>{if(equal(l,b))return r;if(equal(r,b)||equal(l,r))return l;conflicts.push(path);return choice==='remote'?r:l;};
 const group=['nurDhikrCount','nurDhikrSelection'];
 const groupValues=v=>Object.fromEntries(group.filter(k=>Object.hasOwn(v,k)).map(k=>[k,v[k]]));
 Object.assign(values,choose(groupValues(base),groupValues(local),groupValues(remote),'Aktif zikir oturumu'));
 for(const key of new Set([...Object.keys(base),...Object.keys(local),...Object.keys(remote)])){
  if(group.includes(key))continue;
  const decode=v=>v[key]===undefined?undefined:JSON.parse(v[key]);const b=decode(base),l=decode(local),r=decode(remote);let value;
  if(key===hatimKey&&l&&r){
   if(equal(l,b))value=r;
   else if(equal(r,b)||equal(l,r))value=l;
   else value=mergeHatim(b,l,r,choose);
  }
  else if(key==='nurGuidedTrainingV1:salat-center-v1'&&[l,r].every(x=>x?.version===1&&plain(x.progress))&&(!b||b.version===1)){
   function combine(prev,left,right,path){
    if(equal(left,prev))return right;
    if(equal(right,prev)||equal(left,right))return left;
    if((path==='done'||/^journal[.][0-9]+[.](lessons|correct)$/.test(path))&&Array.isArray(left)&&Array.isArray(right))return [...new Set([...left,...right])];
    if(path==='resume')return left;
    if(path.startsWith('badges.')&&Number.isInteger(left)&&Number.isInteger(right))return Math.min(left,right);
    if(!['plan','report'].includes(path)&&plain(left)&&plain(right)&&(!prev||plain(prev))){
     const merged={};
     for(const k of new Set([...Object.keys(prev||{}),...Object.keys(left),...Object.keys(right)])){
      const v=combine(prev?.[k],left[k],right[k],path?path+'.'+k:k);
      if(v!==undefined)merged[k]=v;
     }
     return merged;
    }
    return choose(prev,left,right,'Eğitim Merkezi · '+path);
   }
   value={version:1,progress:combine(b?.progress,l.progress,r.progress,'')};
  }
  else if(['nurEducationProgressV1','nurQuranNotes','nurFastingProgressV1'].includes(key)&&plain(l)&&plain(r)&&(b===undefined||plain(b))){value={};for(const field of new Set([...Object.keys(b||{}),...Object.keys(l),...Object.keys(r)])){const v=choose(b?.[field],l[field],r[field],key+':'+field);if(v!==undefined)value[field]=v;}}
  else if(key==='nurDhikrHistoryV1'&&Array.isArray(l)&&Array.isArray(r)&&(b===undefined||Array.isArray(b))&&[...(b||[]),...l,...r].every(v=>typeof v.sessionId==='string')){
   const map=a=>Object.fromEntries((a||[]).map(v=>[v.sessionId,v])),bm=map(b),lm=map(l),rm=map(r);value=[];for(const id of new Set([...Object.keys(bm),...Object.keys(lm),...Object.keys(rm)])){const v=choose(bm[id],lm[id],rm[id],'Zikir oturumu:'+id);if(v!==undefined)value.push(v);}
  }else value=choose(b,l,r,key);
  if(value!==undefined)values[key]=JSON.stringify(value);
 }
 return {values:validate(values),conflicts};
}
