/* Salât — local public content only. No account, diary, form or chat indexing. */
window.createSalatSearch=function(sections){
 const norm=s=>String(s??'').toLocaleLowerCase('tr-TR').normalize('NFD').replace(/\p{M}/gu,'').replace(/ı/g,'i').replace(/[’‘'ـ]/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
 const words=s=>norm(s).split(' ').filter(Boolean);
 const skip=new Set(words('şeyler şey nedir bulurum bulabilirim yönünü yönü arar bana hakkında nerededir anlatır anlatabilir okuyabilir ve veya bir bu bana ben için hakkında konusunda ile ilgili anlat bilgi verir ver verebilir misin musun mısın mü müsün mi mı mu ne nedir nasıl kim kimdir nerede neden hangi neyi nelerdir neler var mıdır midir açıkla açıklar göster gösterir bul ara arıyorum lütfen uygulamada öğrenmek istiyorum git aç açar yazar yaz söyler söyle olarak da de tam kelime kelimesi kelimesini geçen geçiyor geçer bölümünde bölümünü bölümüne daha biraz rica ediyorum eder yardımcı olabilir olur kimlere neye yapabilirim'));
 const aliases={savasi:'savas',muharebesi:'savas',muharebe:'savas',savasinda:'savas',namazi:'namaz',namazlari:'namaz',namazinin:'namaz',bozmaz:'boz',bozuyor:'boz',bozulmasi:'boz',bozuldu:'boz',sartlari:'sart',sartlar:'sart',farzlari:'farz',farzdir:'farz',farzlar:'farz',bozanlar:'boz',oructa:'oruc',zekatinin:'zekat',kissasi:'kissa',hayati:'hayat',hayatini:'hayat',peygamberi:'peygamber',peygamberlerimiz:'peygamber',sabr:'sabir',sabri:'sabir',sabirla:'sabir',orucu:'oruc',orucun:'oruc',namazin:'namaz',zekatin:'zekat',zekati:'zekat',abdesti:'abdest',abdestin:'abdest',abdeste:'abdest',sureleri:'sure',suresi:'sure',suresinin:'sure',suresinde:'sure',suresini:'sure',ayetleri:'ayet',ayeti:'ayet',ayetler:'ayet',ayetinde:'ayet',hadisleri:'hadis',hadisler:'hadis',hadisi:'hadis',duasi:'dua',dualar:'dua',dualari:'dua',kuranin:'kuran',kuranda:'kuran',peygamberin:'peygamber',peygamberler:'peygamber',tovbeyle:'tovbe',merhametle:'merhamet',orucuyla:'oruc',zekatla:'zekat',namazla:'namaz',kilinir:'kilinis',kilinisi:'kilinis',kilmak:'kilinis',alinir:'alinis',almak:'alinis',alinisi:'alinis',bozar:'boz',bozan:'boz',bozulan:'boz',bozulur:'boz',bozacak:'boz',anlami:'anlam',verilir:'ver',verilecek:'ver',verilecegi:'ver',verilen:'ver',verilebilir:'ver',kimin:'kim',yapilir:'yapilis',yapilisi:'yapilis',indirildi:'indi',inmistir:'indi',inmis:'indi',ramazanda:'ramazan',sahurda:'sahur',iftarda:'iftar'};
 function root(w){return Object.hasOwn(aliases,w)?aliases[w]:w}
 const modes={kible:'qibla',pusula:'qibla',esmaul:'esma',husna:'esma',hadis:'hadiths',dua:'duas',kuran:'quran',ayet:'quran',sure:'quran',meal:'quran',ilmihal:'ilmihal',siyer:'siyer',peygamber:'prophets',hz:'prophets',esma:'esma',hutbe:'sermon',hutbesi:'sermon',tesbihat:'tasbihat',egitim:'education',mufessir:'mufassirs'};
 const books=[['buhari','bukhari'],['muslim','muslim'],['ebu davud','abudawud'],['tirmizi','tirmidhi'],['nesai','nasai'],['ibn mace','ibnmajah']];
 const data=id=>JSON.parse(document.getElementById(id).textContent);
 const flatten=v=>Array.isArray(v)?v.map(flatten).join(' '):v&&typeof v==='object'?Object.entries(v).filter(([k])=>!['id','icon','url','link','image','sortYear','monogram','type','prophet','kind'].includes(k)).map(([,x])=>flatten(x)).join(' '):typeof v==='string'&&!/^(https?:|data:)/.test(v)?v.replace(/<[^>]*>/g,' '):'';
 let fixed,about,counts,editions;
 const exactText=s=>' '+norm(s)+' ';
 function doc(title,body,entry,source,extra){
  source=flatten(source).trim();
  const text=flatten(body).replace(/\s+/g,' ').trim();
  const header=norm(title),all=exactText([title,text,flatten(extra),source].join(' '));
  return {title,header,text,entry,source:source||sections[entry.page],all,roots:' '+all.trim().split(' ').map(root).join(' ')+' '};
 }
 function build(){
  const list=[],d=NurAppBridge.library(),add=(page,kind,id,title,body,source,more={},extra)=>list.push(doc(title,body,{page,kind,id,...more},source,extra));
  editions=d.editions;
  for(const [page,title] of Object.entries(sections))if(page==='home'||document.getElementById(page+'-page'))add(page,'page',page,title,[]);
  add('ramadan','ramadan','ramadan','Ramazan İmsakiyesi','Ramazan günlerini seçerek imsak ve iftar vakitlerine bakabilir, oruç günlüğüne kayıt ekleyebilirsiniz.');
  add('fasting','journal','journal','Oruç Günlüğüm','Takvimden bir gün seçin, tuttuğunuz veya planladığınız oruçları kaydedin.','Oruç Takibi',{},'oruç günlüğü takibi');
  add('hijri','page','hijri','Hicri Takvim','Hicri ay ve yıl seçebilir veya miladi bir tarih girerek günün karşılığını bulabilirsiniz.');
  add('qibla','direction','compass','Kıble yönü',document.querySelector('.qibla-intro')?.textContent,'Kıble',{},'pusula kıbleyi bulma');
  add('qibla','calibrate','calibrate','Pusulayı Kalibre Et',[...document.querySelectorAll('#qibla-calibration p')].map(el=>el.textContent),'Kıble',{},'pusula kalibrasyonu sıfırlama');
  add('dhikr','counter','counter','Zikirmatik',['Zikir sayacını ve günlük, aylık zikir geçmişinizi Zikirmatik bölümünde bulabilirsiniz.'],'Zikirmatik',{},'zikir kayıtları sayacı');
  for(const c of d.education){
   add('education','course',c.id,c.title,c.description);
   for(const r of c.lessons)add('education','lesson',r.id,r.title,[r.summary,d.lessons[r.id],r.body,r.content,r.text,r.drills,r.source],c.title,{course:c.id});
  }
  for(const [page,kind] of Object.entries({duas:'dua',tasbihat:'tasbihat',esma:'esma-name',mufassirs:'mufassir'}))for(const r of d[page])
   add(page,kind,r.id??r.number,r.title||r.name,[r.meaning,r.summary,r.bio,r.context,r.arabic,r.transliteration,r.usage,r.works,r.approaches,r.importance,r.fullname,r.life,r.period,d.mufassirBiographies[r.id]],r.source,{},r.tags);
  for(const [mode,items] of Object.entries(d.siyer))for(const r of items)add('siyer','siyer',r.id,r.title||r.name,r,sections.siyer,{mode});
  for(const [key,info] of Object.entries(d.sources)){
   add('hadiths','hadith-source',key,info.title,info.description);
   add('hadiths','hadith-scholar',key,info.author,[d.scholars[key],info.description]);
   for(const r of d.hadiths[key]||[])add('hadiths','hadith-read',key,r.topic,[r.text,r.arabic,r.narrator],r.ref,{topic:r.topic,ref:r.ref});
  }
  for(const r of window.SalatHistoryLibrary?.records||[])add('islam-history','history',r.id,r.title,[r.summary,r.sections,r.date,r.region]);
  for(const r of window.SalatHistoryLibrary?.periods||[])add('islam-history','history',r.id,r.title,[r.searchText,r.headings]);
  for(const g of window.NurIlmihal?.groups||[]){
   add('ilmihal','guide',g.id,g.name,g.summary,'İlmihal',{group:g.id});
   for(const r of g.items)add('ilmihal','guide',r.id,r.title,[r.body,r.differences,r.question,r.sections,r.reports,r.sources],r.source||g.name,{group:g.id,item:true},[r.kind,g.name]);
  }
  const prophets=data('nur-prophets-data').records;
  for(const p of prophets)add('prophets','prophet',p.id,p.name,[p.life,p.period,p.summary,Object.fromEntries(Object.entries(p).filter(([k])=>!["life","period","summary","name"].includes(k)))]);
  for(const r of data('nur-prophets-stories').stories)add('prophets','prophet',r.prophet,prophets.find(p=>p.id===r.prophet).name+' · '+r.title,[r.paragraphs,r.refs],({quran:'Kur’an kıssası',hadith:'Hadis özeti',tradition:'Sonraki rivayet'})[r.kind],{story:r.id});
  about=data('nur-surah-about').surahs;counts=data('nur-quran-topics').ayahCounts;
  for(const [id,r] of Object.entries(about))add('quran','surah',+id,r.name+' Sûresi',[r.revelation,r.meaning,r.nameOrigin], 'Sûre hakkında');
  for(const t of d.topics)add('quran','quran-topics',t.id||t.title,t.title,[t.description,t.verses.slice(0,5).map(([s,a])=>(about[s]?.name||s)+' '+a).join(' · ')],'Kur’an · '+t.category,{topic:t.title},[t.aliases,t.category]);
  for(const r of d.days)add('religious-days','day',r.date,r.title,[r.text,r.hijri,r.date],r.date,{official:r.official});
  for(const el of document.querySelectorAll('#fasting-guide details')){
   const title=el.querySelector('summary')?.textContent.trim();
   if(title)add('fasting','fast',title,title,[...el.querySelectorAll('p')].map(p=>p.textContent));
  }
  for(const b of document.querySelectorAll('[data-settings-panel]')){
   const id=b.dataset.settingsPanel,panel=document.getElementById('settings-'+id+'-panel');
   add('settings','setting',id,b.querySelector('strong')?.textContent||b.textContent,[...panel?.querySelectorAll('h2,h3,h4,label,legend')||[]].map(el=>el.firstChild?.nodeValue?.trim()).filter(Boolean));
  }
  return list;
 }
 function daily(){
  const d=NurAppBridge.library(),out=[];
  for(const r of d.sermon)out.push(doc(r.title,[r.summary,r.text],{page:'sermon',kind:'sermon',id:r.date},r.date));
  for(const r of window.NurAgenda?.records()||[])out.push(doc(r.title,[r.summary,r.body,r.paragraphs],{page:'religious-agenda',kind:'article',id:r.id},r.source));
  for(const [key,r] of d.verseCache){
   out.push(verse(r.surahNumber,r.ayahNumber,r.translation,key.split(':')[0]));
   out.push(verse(r.surahNumber,r.ayahNumber,r.arabic,'quran-simple'));
  }
  if(d.loaded&&d.surah)for(const [source,rows] of Object.entries({...d.loaded.translations,'quran-simple':d.loaded.arabic}))rows.forEach((a,i)=>out.push(verse(d.surah.number,i+1,a.text,source)));
  return out;
 }
 function verse(s,a,text,edition){return doc(about[s].name+' '+a+'. âyet',text,{page:'quran',kind:'quran-verse',surah:s,ayah:a,edition},editions[edition]||'Kur’an')}
 function parse(input){
  fixed??=build();
  const quoted=input.match(/["“]([^"”]+)["”]/u),q=norm(quoted?.[1]||input);
  const raw=words(quoted?q:input.replace(/[’'](?:ın|in|un|ün|ın|nin|nın|nün|nun|den|dan|ten|tan|da|de|ya|ye|a|e|u|ü|ı|i)(?!\p{L})/giu,'')),keys=raw.map(root);
  const book=!quoted&&books.find(([name])=>(' '+q+' ').includes(' '+name+' '));
  const page=quoted?null:book?'hadiths':keys.map(k=>Object.hasOwn(modes,k)?modes[k]:null).find(Boolean);
  const terms=quoted?raw:raw.filter((w,i)=>!skip.has(w)&&!Object.hasOwn(modes,keys[i])&&!book?.[0].split(' ').includes(w));
  if(page==='prophets'&&terms.length>1)for(const w of ['hayati','hayatini','hayat']){if(terms.includes(w))terms.splice(terms.indexOf(w),1)}
  const tokens=[...new Set(terms.length?terms:raw.filter(w=>!skip.has(w)))];
  return {q,page,book:book?.[1],tokens,strict:!!quoted,number:raw.find(w=>/^\d+$/.test(w)),keys};
 }
 function direct(p){
  if(p.strict)return;
  const nums=p.keys.filter(x=>/^\d+$/.test(x)).map(Number);
  const pair=p.keys.length===2&&nums.length===2;
  const s=pair?nums[0]:Number(Object.keys(about).find(k=>(' '+p.q+' ').includes(exactText(about[k].name))));
  if(!s||!about[s]||p.book||(!pair&&!p.keys.includes('sure')&&!p.keys.includes('ayet')&&!nums.length))return;
  const a=nums[nums.length-1];
  if(a!==undefined&&(a<1||a>counts[s-1]))return {text:about[s].name+' sûresinde '+counts[s-1]+' âyet var. Geçerli bir âyet numarası seçin.'};
  const r=about[s],title=r.name+' Sûresi';
  return {text:a?title+' · '+a+'. âyet':title+' · '+counts[s-1]+' âyet\n\n'+[r.revelation,r.meaning,r.nameOrigin].join(' '),actions:[{label:a?'Âyeti aç':title,entry:a?{page:'quran',kind:'quran-verse',surah:s,ayah:a}:{page:'quran',kind:'surah',id:s}}],source:'Kur’an'};
 }

 function rank(row,p){
  if(!p.tokens.length||p.book&&(row.entry.id!==p.book||p.number))return 0;
  const title=' '+row.header+' ';
  if(p.strict)return row.all.includes(' '+p.q+' ')?(row.header===p.q?220:title.includes(' '+p.q+' ')?145:70):0;
  let score=0,n=0;
  for(const w of p.tokens){
   const k=' '+w+' ';
   if(title.includes(k))score+=32;
   else if(row.all.includes(k))score+=10;
   else if(row.roots.includes(' '+root(w)+' '))score+=7;
   else continue;
   n++;
  }
  if(!n||n<Math.ceil(p.tokens.length*.6))return 0;
  if(n===p.tokens.length)score+=45;
  if(p.tokens.length>1&&['boz','kilinis','alinis','ver'].some(k=>p.tokens.map(root).includes(k))){
   if(p.tokens.map(root).includes('kilinis')&&!row.roots.includes(' kilinis '))return 0;
   const subject=p.tokens.filter(w=>!['boz','kilinis','alinis','ver'].includes(root(w)));
   if(!subject.every(w=>row.roots.includes(' '+root(w)+' ')))return 0;
   if((row.entry.kind==='corpus'||!subject.some(w=>words(row.title).map(root).includes(root(w))))&&!row.text.split(/[.!?؟]/).some(t=>{
    const set=new Set(words(t).map(root));return p.tokens.every(w=>set.has(root(w)));
   }))return 0;
  }
  if(p.tokens.join(' ')===row.header)score+=55;
  if(row.entry.page===p.page)score+=105;
  if(row.entry.kind==='direction'&&p.page==='qibla'&&!p.q.includes('kalibr'))score+=60;
  if(row.entry.kind==='guide'&&row.entry.item&&row.header.startsWith('orucun zamani')&&p.q==='oruc nedir')score+=150;
  if(row.entry.kind==='hadith-scholar'&&/kimdir|hayati|biyografi/.test(p.q))score+=90;
  if(row.entry.kind==='guide'&&!row.entry.item)score-=45;
  if(row.entry.kind==='prophet'&&!row.entry.story&&/hayat|kimdir/.test(p.q))score+=45;
  if(row.entry.kind==='page')score-=row.text?10:30;
  if(row.entry.page==='ilmihal'&&/\b(nasil|nedir|farz|bozar|kimlere|sartlari)\b/.test(p.q))score+=19;
  if(row.entry.page==='prophets'&&/\b(hz|peygamber|kissa|kissasi)\b/.test(p.q))score+=20;
  if(row.entry.kind==='day'&&row.entry.id<new Date().toISOString().slice(0,10))score-=12;
  return score;
 }
 function rowTitleMatch(r,p){return p.strict?(' '+r.header+' ').includes(' '+p.q+' '):p.tokens.every(w=>words(r.header).map(root).includes(root(w)))}
 function snippet(r,p){
  if(rowTitleMatch(r,p)&&r.text.length>480)return r.text.slice(0,480).replace(/\s+\S*$/,'')+'…';
  if(['guide','surah','prophet','lesson','corpus','hadith-read','quran-verse','quran-topics','fast'].includes(r.entry.kind)&&r.text.length<=650)return r.text;
  if(rowTitleMatch(r,p))return r.text;
  const chunks=r.text.match(/[^.!?؟\n]+[.!?؟]*/gu)||[];
  let best=0,max=0;
  for(let i=0;i<chunks.length;i++){
   const tokens=words(chunks[i]).map(root),score=p.tokens.filter(w=>tokens.includes(root(w))).length;
   if(score>max){max=score;best=i}
  }
  const t=(best&&/\d\.$/.test(chunks[best-1])?chunks.slice(best-1):chunks.slice(best)).join('').trim()||r.text;
  if(t.length<=480)return t;
  const idx=words(t).findIndex(w=>p.tokens.includes(w));
  const at=idx>50?t.indexOf(t.split(/\s+/).slice(idx-12,idx-8).join(' ')):0;
  const part=t.slice(Math.max(0,at),Math.max(0,at)+480);
  return (at>0?'…':'')+part.slice(0,part.lastIndexOf(' ')>250?part.lastIndexOf(' '):480)+'…';
 }
 function reply(p,hits,incomplete=false){
  hits.sort((a,b)=>b.score-a.score);
  const selected=[],seen=new Set();
  for(const {row} of hits){
   const e=row.entry,id=e.kind==='quran-verse'?[e.surah,e.ayah].join(':'):JSON.stringify(e);
   if(seen.has(id))continue;seen.add(id);selected.push(row);if(selected.length===6)break;
  }
  const first=selected[0],note=incomplete?'\nBazı yerel arşivler taranamadı.':'';
  if(!first&&p.tokens.some(k=>root(k)==='oruc')&&!p.strict)return {text:'Bu sorunun doğrudan cevabını bulamadım. Oruçla ilgili kayıtları aşağıdaki bölümlerde inceleyebilirsiniz.',actions:[{label:'İlmihal · Oruç',entry:{page:'ilmihal',kind:'guide',group:'oruc',id:'oruc'}},{label:'Oruç Rehberi',entry:{page:'fasting'}}]};
  if(!first)return {text:'Bu ifadeyle eşleşen bir kayıt bulamadım. Daha kısa bir konu adı veya farklı bir yazım deneyin.'+note};
  const excerpt=snippet(first,p);
  const heading=first.entry.kind==='corpus'?'İlgili rivayet · '+first.title:first.title;
  return {evidence:selected.slice(0,3).map(r=>({title:r.title,excerpt:snippet(r,p),source:r.source,kind:r.entry.kind})),
   text:heading+'\n\n'+(excerpt||'Bu bölümü aşağıdaki bağlantıdan açabilirsiniz.')+note,
   actions:selected.map(r=>({label:sections[r.entry.page]+' · '+r.title+(r.entry.kind==='day'?' · '+r.entry.id:''),entry:r.entry})),
   source:String(first.source).slice(0,250)};
 }
 const cache=new Map();
 async function file(name){
  if(cache.has(name))return cache.get(name);
  const res=await fetch('hadith-corpus/words/'+name+'.json');
  if(!res.ok)throw Error('Dizin bulunamadı');
  const value=await res.json();if(cache.size>=10)cache.delete(cache.keys().next().value);cache.set(name,value);return value;
 }
 async function corpus(p,hits){
  if(!p.tokens.length||p.tokens.length>32)return;
  const numbered=p.book&&p.number;
  let ids;
  if(!numbered){
   for(const term of p.tokens){
    let h=0;for(const c of term)h=(h*31+c.charCodeAt(0))&127;
    const bucket=await file(h),values=Object.hasOwn(bucket,term)?bucket[term]:[];
    if(!values.length)return;
    if(!ids)ids=values;else{const set=new Set(values);ids=ids.filter(i=>set.has(i))}
    if(!ids.length)return;
   }
  }
  const rows=await file('rows');let count=0;
  for(const i of ids||rows.keys()){
   const [key,number,section,title]=rows[i];
   if(p.book&&p.book!==key||numbered&&number!==p.number)continue;
   const r=await NurHadithCorpus.record(key,number);
   if(!r)continue;
   const text=/[\u0600-\u06ff]/.test(p.q)?r.arabic:r.text||r.arabic;
   const row=doc(title+' '+number+' · '+section,text,{page:'hadiths',kind:'corpus',id:key,number},title+' · '+number);
   const score=numbered?400:rank(row,p);
   if(score>0){hits.push({row,score:score-4});if(++count===4)break}
  }
 }
 async function offline(p,hits,ref){
  if(!window.NurQuranOffline?.visit)return;
  let count=0;
  await NurQuranOffline.visit((source,s,a,text)=>{
   if(count>=6)return;
   if(ref&&(ref.surah!==s||ref.ayah!==a))return;
   if(!ref){
    const body=exactText(text);
    if(p.strict?!body.includes(' '+p.q+' '):!p.tokens.every(w=>body.includes(' '+w+' ')))return;
   }
   count++;const row=verse(s,a,text,source);
   hits.push({row,score:ref?500:rank(row,p)+3});
  });
 }
 const local=p=>fixed.concat(daily()).map(row=>({row,score:rank(row,p)})).filter(x=>x.score>0);
 function search(input,deep=false){
  const p=parse(input);if(!p.tokens.length)return {text:'Aramak istediğiniz konuyu veya kelimeyi yazın.'};const answer=direct(p),ref=answer?.actions?.[0]?.entry;
  if(answer&&(!deep||ref?.kind!=='quran-verse'))return answer;
  const hits=local(p);
  if(!p.strict&&/^(namaz nasil kilinir|namaz kilinisi|namaz nasil kilinir anlat)$/.test(p.q)){
   const row=fixed.find(r=>r.entry.kind==='guide'&&r.entry.item&&r.entry.id==='namaz');
   if(row)return reply(p,[{row,score:300}]);
  }
  if(!p.strict&&p.q==='gunun duasi'){
   const row=fixed.find(r=>r.entry.kind==='dua'&&r.entry.id===NurAppBridge.library().dailyDua);
   if(row)return reply(p,[{row,score:300}]);
  }
  if(!deep)return reply(p,hits);
  return (async()=>{
   const jobs=[];
   if(!answer&&(!p.page||p.page==='hadiths'))jobs.push(corpus(p,hits));
   if(p.tokens.length&&(!p.page||p.page==='quran'))jobs.push(offline(p,hits,ref));
   const results=await Promise.allSettled(jobs);
   if(ref&&!hits.some(x=>x.score===500)){
    const loaded=daily().find(r=>r.entry.surah===ref.surah&&r.entry.ayah===ref.ayah);
    return loaded?reply(p,[{row:loaded,score:500}]):answer;
   }
   return reply(p,hits,results.some(r=>r.status==='rejected'));
  })();
 }
 return search;
};

