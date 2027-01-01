/* Offline, scoped history index. Existing period readers stay intact. */
(()=>{'use strict';
function init(){
 if(!window.SalatHistoryPeriods){window.addEventListener('salat-history-ready',init,{once:true});return;}
 const page=document.getElementById('islam-history-page'),shell=page?.querySelector('.history-shell');
 if(!shell||shell.dataset.libraryReady)return;shell.dataset.libraryReady='true';
 const en=()=>SalatUI.language==='en';
 const originalRecords=window.SalatHistoryLibrary?.records||[];
 const enKinds={periods:'Periods',all:'All topics',turkish:'Turkic history',people:'People',states:'States',leaders:'Leaders',events:'Events',battles:'Battles',concepts:'Institutions and ideas'};
 let records=originalRecords,byId,searchable;
 const trKinds={periods:'Tarih Dönemleri',all:'Tüm Başlıklar',turkish:'Türk-İslâm Tarihi',people:'Öne Çıkan İsimler',states:'Devletler',leaders:'Liderler',events:'Olaylar',battles:'Savaşlar',concepts:'Kavramlar ve Kurumlar'};
 let kinds=trKinds;
 const old=[...shell.children];
 const library=document.createElement('div');library.id='history-library';
 const controls=document.createElement('section');controls.className='hl-controls';controls.setAttribute('aria-label','Tarih külliyatında ara ve filtrele');
 controls.innerHTML='<label class="hl-search"><span class="hl-search-label">Başlık veya kelime ara</span><input id="hl-search" type="search" placeholder="Başlık veya kelime ara…" autocomplete="off"></label><div class="hl-search-tools"><label>Arama alanı <select id="hl-search-scope"><option value="content">Başlık ve içerik</option><option value="title">Yalnız başlıklar</option></select></label><button type="button" id="hl-search-clear" hidden>Aramayı temizle</button></div><div class="hl-categories" aria-label="Konu seçimi"></div><div class="hl-sort"><div class="hl-sort-buttons"><button type="button" data-hl-sort="time" aria-pressed="true">Kronolojik</button><button type="button" data-hl-sort="name" aria-pressed="false">Alfabetik</button></div><label class="hl-native-sort">Sıralama <select id="hl-sort"><option value="time">Kronolojik</option><option value="name">Alfabetik</option></select></label><span id="hl-count" role="status"></span></div>';
 library.append(controls);old.forEach(e=>library.append(e));shell.append(library);
 const collection=document.createElement('section');collection.className='hl-collection';collection.hidden=true;collection.innerHTML='<h3>Türk-İslâm Tarihi</h3><p>Devletler, kişiler, olaylar ve ortak kültür mirası. Bu derleme farklı halkların katkılarını da tarihî bağlamlarıyla ele alır.</p><label>Konular <select id="hl-collection-kind"><option value="all">Tüm konular</option><option value="periods">Dönem anlatımları</option><option value="states">Devletler</option><option value="people">Âlimler ve kültür insanları</option><option value="leaders">Liderler</option><option value="events">Olaylar</option><option value="battles">Savaşlar</option><option value="concepts">Kurumlar ve kültür</option></select></label>';library.append(collection);const collectionKind=collection.querySelector('select');
 const grid=document.createElement('div');grid.className='hl-grid';grid.id='hl-grid';library.append(grid);
 const reader=document.createElement('section');reader.id='hl-reader';reader.hidden=true;reader.setAttribute('aria-label','Tarih maddesi');shell.append(reader);
 const cats=controls.querySelector('.hl-categories'),search=controls.querySelector('input'),sort=controls.querySelector('#hl-sort'),count=controls.querySelector('#hl-count');
 let category='all',origin=null,stack=[];
 const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const normalize=s=>String(s).toLocaleLowerCase('tr-TR').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i');
 const plain=text=>{const el=document.createElement('div');el.innerHTML=text;return el.textContent||'';};
 let periodRecords=[...library.querySelectorAll('[data-history-era],[data-history-dynamic]')].map((button,i)=>{
  const key=button.dataset.historyEra||button.dataset.historyDynamic,dynamic=window.SalatHistoryPeriods?.[key];
  const target=document.getElementById(({jahiliyyah:'history-reader',prophet:'history-prophet-reader',rashidun:'history-rashidun-reader'})[key]);
  const title=button.querySelector('strong')?.textContent||key;
  const headings=dynamic?[dynamic.hero,...dynamic.chapters.map(c=>c.title)].join(' '):[...target.querySelectorAll('h2,h3')].map(e=>e.textContent).join(' ');
  const text=dynamic?plain([dynamic.intro,...dynamic.chapters.flatMap(c=>[...c.text,c.fact||''])].join(' ')):[...target.querySelectorAll('.history-reader-hero p,.history-article p,.history-fact')].map(e=>e.textContent).join(' ');
  return {id:'period-'+key,title,kind:'periods',collections:['seljuk','ottoman'].includes(key)?['turkish']:[],date:dynamic?.range||target.querySelector('.history-reader-hero small')?.textContent||'',sortYear:({jahiliyyah:-600,prophet:610,rashidun:632})[key]??parseInt(dynamic.range,10),headings,searchText:text,button};
 });
 window.SalatHistoryLibrary.periods=periodRecords;
 window.SalatHistoryLibrary.openEntry=id=>{
  if(byId.has(id))open(id);else periodRecords.find(r=>r.id===id)?.button.click();
 };
 const makeIndex=()=>new Map([...records,...periodRecords].map(r=>[r.id,{
  title:normalize([r.title,r.headings||'',...(r.sections||[]).map(x=>x.title)].join(' ')),
  content:normalize([r.title,r.region||'',r.date,r.summary||'',r.headings||'',r.searchText||'',...(r.sections||[]).flatMap(x=>[x.title,x.text])].join(' '))
 }]));
 const scope=controls.querySelector('#hl-search-scope'),clear=controls.querySelector('#hl-search-clear');
 function excerpt(r,q){const text=r.searchText||(r.sections||[]).map(s=>s.text).join(' ');const at=Math.max(0,normalize(text).indexOf(q[0]||'')),from=Math.max(0,at-35);return (from?'…':'')+text.slice(from,from+150)+(text.length>from+150?'…':'');}


 const iconShapes={periods:'<path d="M15 8h34v6H15zM15 50h34v6H15zM19 14c0 13 9 13 13 18-4 5-13 5-13 18h26c0-13-9-13-13-18 4-5 13-5 13-18Z"/><path d="m24 22 8 8 8-8M23 47l9-10 9 10"/>',all:'<path d="m9 18 30-9 17 8-30 10Z M9 18v10l17 9 30-10V17 M9 33v10l17 9 30-10 M26 27v10 M26 42v10"/>',people:'<path d="M17 11h30c-8 4-5 13-5 21v18H13c9-3 7-10 7-17V19c0-5-6-6-7-2s3 5 7 4M42 50c0 8 13 8 13 0V37H42M25 23h12M25 30h12M25 37h10"/>',leaders:'<path d="m10 21 10 12 12-18 12 18 10-12-6 28H16Z M16 49h32v7H16Z"/><circle cx="10" cy="18" r="3"/><circle cx="32" cy="12" r="3"/><circle cx="54" cy="18" r="3"/>',states:'<path d="M8 55V27h6v28M50 55V27h6v28M5 27l6-10 6 10M47 27l6-10 6 10M19 55V30h26v25M19 30c0-11 13-10 13-19 0 9 13 8 13 19Z M27 55V43a5 5 0 0 1 10 0v12"/>',events:'<path d="M14 57V8M16 12c15-10 20 10 37 0v27c-17 10-22-10-37 0Z"/><path d="M36 19a8 8 0 1 0 6 13 9 9 0 0 1-6-13Z"/>',battles:'<path d="M12 8 47 39l-7 7L9 12ZM52 8 17 39l7 7 31-34ZM34 44l13-13M17 31l13 13M43 43l11 12M21 43 10 55"/>',concepts:'<path d="M32 17C23 11 13 9 5 13v37c9-4 18-2 27 4 9-6 18-8 27-4V13c-8-4-18-2-27 4Zm0 0v37M11 20l14 4M11 28l14 4M11 36l14 4M39 24l14-4M39 32l14-4M39 40l14-4"/>'};
 iconShapes.turkish=iconShapes.states;
 const categoryIcon=key=>'<svg class="hl-category-icon" viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="hl-gold-'+key+'" x2=".8" y2="1"><stop stop-color="#ffdf87"/><stop offset=".5" stop-color="#c39335"/><stop offset="1" stop-color="#8e611a"/></linearGradient></defs><g fill="url(#hl-gold-'+key+')" stroke="#8e611a" stroke-width="1.8" stroke-linejoin="round">'+iconShapes[key]+'</g></svg>';
 for(const [key,label] of Object.entries(kinds)){const b=document.createElement('button');b.type='button';b.dataset.historyCategory=key;b.setAttribute('aria-pressed',String(key===category));b.innerHTML=categoryIcon(key)+'<span>'+esc(({people:'İsimler',concepts:'Kavramlar'})[key]||label)+'<small>'+ (key==='periods'?8:key==='turkish'?[...records,...periodRecords].filter(r=>r.collections?.includes('turkish')).length:key==='all'?records.length:records.filter(r=>r.kind===key).length)+' başlık</small></span>';cats.append(b);}
 collectionKind.addEventListener('change',render);
 function render(){
  collection.hidden=category!=='turkish';
  controls.querySelectorAll('[data-hl-sort]').forEach(b=>{b.setAttribute('aria-pressed',String(b.dataset.hlSort===sort.value));b.disabled=category==='periods';});
  const q=normalize(search.value.trim()).split(/\s+/).filter(Boolean);clear.hidden=!search.value;const isPeriods=category==='periods'&&!q.length;old.forEach(e=>e.hidden=!isPeriods);grid.hidden=isPeriods;sort.disabled=isPeriods;
  cats.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.historyCategory===category)));
  if(isPeriods){count.textContent=en()?'8 periods':'8 dönem anlatımı';grid.replaceChildren();return;}
  const pool=category==='turkish'?[...records,...periodRecords]:category==='periods'?periodRecords:category==='all'&&q.length?[...records,...periodRecords]:records;let list=pool.filter(r=>(category==='turkish'?r.collections?.includes('turkish')&&(collectionKind.value==='all'||r.kind===collectionKind.value):(category==='all'||r.kind===category))&&q.every(word=>searchable.get(r.id)[scope.value].includes(word)));
  list.sort(sort.value==='name'?(a,b)=>a.title.localeCompare(b.title,en()?'en':'tr'):(a,b)=>a.sortYear-b.sortYear||a.title.localeCompare(b.title,en()?'en':'tr'));
  count.textContent=list.length+(en()?(q.length?' result':' topic')+(list.length===1?'':'s'):(q.length?' arama sonucu':' başlık'));grid.replaceChildren();
  if(!list.length){const p=document.createElement('p');p.textContent=en()?'No matches. Try another word or category.':'Aramanıza uygun başlık bulunamadı. Başka bir kelime veya kategori deneyin.';grid.append(p);return;}
  for(const r of list){const b=document.createElement('button');b.type='button';b.className='history-era is-ready hl-card';if(r.kind==='periods')b.dataset.historyPeriod=r.id;else b.dataset.historyEntry=r.id;b.innerHTML='<span class="history-era-copy"><small>'+esc(en()?({periods:'Period',people:'Biography',states:'State',leaders:'Leader',events:'Event',battles:'Battle',concepts:'Concept'})[r.kind]:({periods:'Dönem anlatımı',people:'İsim',states:'Devlet',leaders:'Lider',events:'Olay',battles:'Savaş',concepts:'Kavram'})[r.kind])+'</small><strong>'+esc(r.title)+'</strong><p>'+esc(r.date)+'</p>'+(q.length&&scope.value==='content'?'<p class="hl-search-excerpt">'+esc(excerpt(r,q))+'</p>':'')+'</span><span class="history-era-state" aria-hidden="true">›</span>';grid.append(b);}
 }

 const artGroups={anatolia:['selcuklular','alparslan','malazgirt'],desert:['hicret','kerbela','bedir','uhud','hendek','yermuk','kadisiye','hittin','aynicalut','ebu-bekir','omer','osman','ali','hatice','aise','fatima'],istanbul:['osmanlilar','fatih','istanbul-1453'],andalusia:['endulus','granada','ibn-rusd'],city:['emeviler','abbasiler','fatimiler','eyyubiler','memlukler','omer-abdulaziz','harun','selahaddin','bagdat-1258','vakif','hilafet','hisbe']};
 const artLabel=key=>en()?({anatolia:'Anatolian landscape',desert:'Desert landscape',istanbul:'Ottoman cityscape',andalusia:'Andalusian courtyard',city:'Historic Muslim city',manuscripts:'Manuscripts and scholarship'})[key]:artLabels[key];
 const artLabels={anatolia:'Anadolu coğrafyasından esinlenen manzara',desert:'Erken dönem tarihini çağrıştıran çöl coğrafyası',istanbul:'Osmanlı şehir mirasını çağrıştıran manzara',andalusia:'Endülüs mimarisinden esinlenen avlu',city:'Tarihî İslâm şehirlerinden esinlenen manzara',manuscripts:'Yazma eserler ve bilim mirası'};
 const artKey=id=>Object.keys(artGroups).find(k=>artGroups[k].includes(id))||'manuscripts';
 const figure=key=>'<figure class="ha-figure"><img src="history-library/art/'+key+'.webp" width="960" height="640" alt="'+artLabel(key)+'" decoding="async"><figcaption>'+(en()?'Illustration · ':'Temsilî görsel · ')+artLabel(key)+'</figcaption></figure>';
 // Period readers retain their existing chapter navigation and original text.
 const periodArt={jahiliyyah:'desert',prophet:'desert',rashidun:'desert'};
 function decoratePeriod(el){
  if(el.hidden)return;
  const hero=el.querySelector('.history-reader-hero');if(!hero)return;
  let key=el.id==='history-reader'?'desert':periodArt[el.id.replace('history-','').replace('-reader','')];
  if(!key){const title=el.querySelector('h2')?.textContent||'';key=/Selçuk|Seljuk/.test(title)?'anatolia':/Osmanlı|Ottoman/.test(title)?'istanbul':/Emev|Abbâs|Abbâsî|Umayyad|Abbasid/.test(title)?'city':'manuscripts';}
  let art=hero.querySelector('.ha-figure');if(art)art.remove();
  hero.insertAdjacentHTML('beforeend',figure(key));
 }
 page.querySelectorAll('.history-reader').forEach(el=>{
  new MutationObserver(()=>decoratePeriod(el)).observe(el,{attributes:true,attributeFilter:['hidden']});
  decoratePeriod(el);
 });

 function open(id,related=false,refresh=false){
  const r=byId.get(id);if(!r)return;
  if(!refresh&&!related){origin={scroll:window.scrollY,id};stack=[];}else if(!refresh)stack.push({id:reader.dataset.entry,scroll:window.scrollY});
  reader.dataset.entry=id;library.hidden=true;reader.hidden=false;
  reader.innerHTML='<div class="hl-reader-actions"><button type="button" data-hl-back>← '+SalatUI.t(stack.length?'Önceki başlık':'Listeye dön')+'</button><button type="button" data-hl-list>'+SalatUI.t('Tüm başlıklar')+'</button></div><article class="history-article"><span class="history-article-kicker">'+esc(kinds[r.kind])+'</span><h3 tabindex="-1" id="hl-reader-title">'+esc(r.title)+'</h3><p class="hl-meta">'+esc(r.date)+' · '+esc(r.region)+'</p>'+figure(artKey(r.id))+'<div class="ha-date"><span>'+esc(r.date)+'</span></div><div class="ha-timeline">'+r.sections.map(s=>'<section class="ha-chapter"><h4>'+esc(s.title)+'</h4><p>'+esc(s.text)+'</p></section>').join('')+'</div><section class="hl-sources"><h4>'+(en()?'Sources and further reading':'Kaynak ve ileri okuma')+'</h4>'+r.sources.map(s=>'<a target="_blank" rel="noopener noreferrer" href="'+esc(s.url)+'">'+esc(s.label)+' ↗</a>').join('')+'</section><section><h4>'+(en()?'Related topics':'İlgili başlıklar')+'</h4><div class="hl-related">'+r.related.map(id=>'<button type="button" data-hl-related="'+esc(id)+'">'+esc(byId.get(id).title)+' →</button>').join('')+'</div></section></article>';
  if(refresh)return;
  reader.querySelector('#hl-reader-title').focus({preventScroll:true});reader.scrollIntoView({block:'start',behavior:'instant'});
 }
 function close(){reader.hidden=true;library.hidden=false;stack=[];render();const b=origin&&grid.querySelector('[data-history-entry="'+origin.id+'"]');b?.focus({preventScroll:true});window.scrollTo({top:origin?.scroll||0,behavior:'instant'});}
 cats.addEventListener('click',e=>{const b=e.target.closest('[data-history-category]');if(!b)return;category=b.dataset.historyCategory;render();});
 search.addEventListener('input',render);scope.addEventListener('change',render);clear.addEventListener('click',()=>{search.value='';render();search.focus();});sort.addEventListener('change',render);controls.querySelector('.hl-sort-buttons').addEventListener('click',e=>{const b=e.target.closest('[data-hl-sort]');if(b){sort.value=b.dataset.hlSort;render();}});
 grid.addEventListener('click',e=>{const period=e.target.closest('[data-history-period]');if(period){periodRecords.find(r=>r.id===period.dataset.historyPeriod)?.button.click();return;}const b=e.target.closest('[data-history-entry]');if(b)open(b.dataset.historyEntry);});
 reader.addEventListener('click',e=>{const related=e.target.closest('[data-hl-related]');if(related){open(related.dataset.hlRelated,true);return;}if(e.target.closest('[data-hl-list]')){close();return;}if(e.target.closest('[data-hl-back]')){if(!stack.length){close();return;}const prev=stack.pop(),remaining=[...stack];open(prev.id,true);stack=remaining;reader.querySelector('[data-hl-back]').textContent='← '+SalatUI.t(stack.length?'Önceki başlık':'Listeye dön');window.scrollTo({top:prev.scroll,behavior:'instant'});}});
 new MutationObserver(()=>{if(page.hidden){reader.hidden=true;library.hidden=false;stack=[];}}).observe(page,{attributes:true,attributeFilter:['hidden']});
 const english=window.SalatHistoryEN;
 const originalPeriods=periodRecords;
 const enRecords=originalRecords.map(english.article);
 const enPeriods=originalPeriods.map(r=>{
  const p=english.periods[r.id.slice(7)];
  return {...r,title:p.title,date:p.range,headings:[p.hero,...p.chapters.map(c=>c.title)].join(' '),searchText:[p.intro,...p.chapters.flatMap(c=>c.text)].join(' ')};
 });
 const labels={
  'Başlık veya kelime ara':'Search titles or keywords','Başlık veya kelime ara…':'Search titles or keywords…','Arama alanı':'Search in','Başlık ve içerik':'Titles and text','Yalnız başlıklar':'Titles only','Aramayı temizle':'Clear search','Kronolojik':'By date','Alfabetik':'A–Z','Sıralama':'Sort by','Konu seçimi':'Topics',
  'Türk-İslâm Tarihi':'Turkic Muslim history','Devletler, kişiler, olaylar ve ortak kültür mirası. Bu derleme farklı halkların katkılarını da tarihî bağlamlarıyla ele alır.':'Explore the people, states and events that shaped Turkic Muslim societies and the cultures they shared with their neighbours.',
  'Konular':'Topics','Tüm konular':'All topics','Dönem anlatımları':'Periods','Âlimler ve kültür insanları':'Scholars and writers','Kurumlar ve kültür':'Institutions and culture','İsimler':'People','Kavramlar':'Concepts',
  'ASIRLAR BOYUNCA İSLAM DÜNYASI':'THE MUSLIM WORLD','Kronolojik Bir Tarih Yolculuğu':'Through the centuries','İslâm öncesi Arabistan’dan Hz. Peygamber dönemine, dört halifeden büyük devlet ve medeniyetlere uzanan gelişmeleri dönem dönem inceleyin.':'Start with Arabia before Islam and follow the story of the Muslim world from the Prophet’s lifetime to the present.',
  'KRONOLOJİK SIRA':'IN DATE ORDER','Oku':'Read'
 };
 Object.keys(trKinds).forEach(k=>labels[trKinds[k]]=enKinds[k]);
 labels[page.querySelector('.history-note').textContent.trim()]='These accounts compare historical sources and note where traditions differ.';
 enPeriods.forEach(r=>{
  const p=english.periods[r.id.slice(7)];
  for(const [sel,value] of [['small',p.range],['strong',p.title],['p',p.intro],['.history-era-state','Read']]){
   const el=r.button.querySelector(sel);if(el)labels[el.textContent.trim()]=value;
  }
 });
 const bindings=[];
 const walker=document.createTreeWalker(library,NodeFilter.SHOW_TEXT);
 while(walker.nextNode()){
  const node=walker.currentNode,raw=node.data,key=raw.trim();
  if(!key)continue;
  const value=labels[key]||(/^\d+ başlık$/.test(key)?key.replace('başlık','topics'):null);
  if(value)bindings.push(()=>node.data=en()?raw.replace(key,value):raw);
 }
 const sync=()=>{
  records=en()?enRecords:originalRecords;
  periodRecords=en()?enPeriods:originalPeriods;
  kinds=en()?enKinds:trKinds;
  byId=new Map(records.map(r=>[r.id,r]));
  searchable=makeIndex();
  bindings.forEach(apply=>apply());
  controls.setAttribute('aria-label',en()?'Search and filter history':'Tarih külliyatında ara ve filtrele');
  cats.setAttribute('aria-label',en()?'Topics':'Konu seçimi');
  search.placeholder=en()?'Search titles or keywords…':'Başlık veya kelime ara…';
  reader.setAttribute('aria-label',en()?'History article':'Tarih maddesi');
  render();
  if(!reader.hidden)open(reader.dataset.entry,false,true);
 };
 window.addEventListener('salat-language-change',sync);
 sync();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
