(()=>{
 const trigger=document.getElementById('quran-choose-hatim');
 const dialog=document.createElement('dialog');
 dialog.id='ht-panel';
 dialog.setAttribute('aria-labelledby','ht-title');
 document.body.append(dialog);
 dialog.addEventListener('close',()=>window.dispatchEvent(new Event('salat-hatim-closed')));
 window.addEventListener('salat-hatim-updated',()=>{
  if(!dialog.open||key!==ownerKey())return;
  const saved=localStorage.getItem(key);
  if(saved){data=JSON.parse(saved);display()}
 });
 const ownerKey=()=>'salat.hatim.v1:'+(localStorage.getItem('nurAccountOwnerV2')||'guest');
 let data,key,en;
 const t=(tr,english)=>en?english:tr;
 const el=id=>dialog.querySelector('#ht-'+id);
 const active=()=>data.books[data.selected];
 const juz=n=>en?'Juz '+n:n+'. Cüz';
 // Zero-based [surah, first verse, last verse] from Diyanet 949, pages 0–604.
 const parts=[[[0,0,6],[1,0,140]],[[1,141,251]],[[1,252,285],[2,0,90]],[[2,91,199],[3,0,22]],[[3,23,146]],[[3,147,175],[4,0,81]],[[4,82,119],[5,0,109]],[[5,110,164],[6,0,86]],[[6,87,205],[7,0,39]],[[7,40,74],[8,0,92]],[[8,93,128],[9,0,108],[10,0,4]],[[10,5,122],[11,0,51]],[[11,52,110],[12,0,42],[13,0,51]],[[14,0,98],[15,0,127]],[[16,0,110],[17,0,73]],[[17,74,109],[18,0,97],[19,0,134]],[[20,0,111],[21,0,77]],[[22,0,117],[23,0,63],[24,0,19]],[[24,20,76],[25,0,226],[26,0,54]],[[26,55,92],[27,0,87],[28,0,44]],[[28,45,68],[29,0,59],[30,0,33],[31,0,29],[32,0,29]],[[32,30,72],[33,0,53],[34,0,44],[35,0,26]],[[35,27,82],[36,0,181],[37,0,87],[38,0,30]],[[38,31,74],[39,0,84],[40,0,45]],[[40,46,53],[41,0,52],[42,0,88],[43,0,58],[44,0,31]],[[44,32,36],[45,0,34],[46,0,37],[47,0,28],[48,0,17],[49,0,44],[50,0,29]],[[50,30,59],[51,0,48],[52,0,61],[53,0,54],[54,0,77],[55,0,95],[56,0,28]],[[57,0,21],[58,0,23],[59,0,12],[60,0,13],[61,0,10],[62,0,10],[63,0,17],[64,0,11],[65,0,11]],[[66,0,29],[67,0,51],[68,0,51],[69,0,43],[70,0,27],[71,0,27],[72,0,19],[73,0,55],[74,0,39],[75,0,30],[76,0,49]],[[77,0,39],[78,0,45],[79,0,41],[80,0,28],[81,0,18],[82,0,35],[83,0,24],[84,0,21],[85,0,16],[86,0,18],[87,0,25],[88,0,29],[89,0,19],[90,0,14],[91,0,20],[92,0,10],[93,0,7],[94,0,7],[95,0,18],[96,0,4],[97,0,7],[98,0,7],[99,0,10],[100,0,10],[101,0,7],[102,0,2],[103,0,8],[104,0,4],[105,0,3],[106,0,6],[107,0,2],[108,0,5],[109,0,2],[110,0,4],[111,0,3],[112,0,4],[113,0,5]]];
 const ranges=parts.map(items=>[items[0][0]+1,items.at(-1)[0]+1]);
 const trNames=["Fâtiha","Bakara","Âl-i İmrân","Nisâ","Mâide","En‘âm","A‘râf","Enfâl","Tevbe","Yûnus","Hûd","Yûsuf","Ra‘d","İbrâhim","Hicr","Nahl","İsrâ","Kehf","Meryem","Tâhâ","Enbiyâ","Hac","Mü’minûn","Nûr","Furkān","Şuarâ","Neml","Kasas","Ankebût","Rûm","Lokmân","Secde","Ahzâb","Sebe’","Fâtır","Yâsîn","Sâffât","Sâd","Zümer","Mü’min","Fussılet","Şûrâ","Zuhruf","Duhân","Câsiye","Ahkāf","Muhammed","Fetih","Hucurât","Kāf","Zâriyât","Tûr","Necm","Kamer","Rahmân","Vâkıa","Hadîd","Mücâdile","Haşr","Mümtehine","Saf","Cuma","Münâfikūn","Tegābün","Talâk","Tahrîm","Mülk","Kalem","Hâkka","Meâric","Nûh","Cin","Müzzemmil","Müddessir","Kıyâmet","İnsan","Mürselât","Nebe’","Nâziât","Abese","Tekvîr","İnfitâr","Mutaffifîn","İnşikāk","Burûc","Târık","A‘lâ","Gāşiye","Fecr","Beled","Şems","Leyl","Duhâ","İnşirâh","Tîn","Alak","Kadir","Beyyine","Zilzâl","Âdiyât","Kāria","Tekâsür","Asr","Hümeze","Fîl","Kureyş","Mâûn","Kevser","Kâfirûn","Nasr","Tebbet","İhlâs","Felak","Nâs"];
 const enNames="Al-Fatihah Al-Baqarah Ali-Imran An-Nisa Al-Ma'idah Al-An'am Al-A'raf Al-Anfal At-Tawbah Yunus Hud Yusuf Ar-Ra'd Ibrahim Al-Hijr An-Nahl Al-Isra Al-Kahf Maryam Ta-Ha Al-Anbiya Al-Hajj Al-Mu'minun An-Nur Al-Furqan Ash-Shu'ara An-Naml Al-Qasas Al-Ankabut Ar-Rum Luqman As-Sajdah Al-Ahzab Saba Fatir Ya-Sin As-Saffat Sad Az-Zumar Ghafir Fussilat Ash-Shura Az-Zukhruf Ad-Dukhan Al-Jathiyah Al-Ahqaf Muhammad Al-Fath Al-Hujurat Qaf Adh-Dhariyat At-Tur An-Najm Al-Qamar Ar-Rahman Al-Waqi'ah Al-Hadid Al-Mujadilah Al-Hashr Al-Mumtahanah As-Saff Al-Jumu'ah Al-Munafiqun At-Taghabun At-Talaq At-Tahrim Al-Mulk Al-Qalam Al-Haqqah Al-Ma'arij Nuh Al-Jinn Al-Muzzammil Al-Muddaththir Al-Qiyamah Al-Insan Al-Mursalat An-Naba An-Nazi'at Abasa At-Takwir Al-Infitar Al-Mutaffifin Al-Inshiqaq Al-Buruj At-Tariq Al-A'la Al-Ghashiyah Al-Fajr Al-Balad Ash-Shams Al-Layl Ad-Duha Ash-Sharh At-Tin Al-Alaq Al-Qadr Al-Bayyinah Az-Zalzalah Al-Adiyat Al-Qari'ah At-Takathur Al-Asr Al-Humazah Al-Fil Quraysh Al-Ma'un Al-Kawthar Al-Kafirun An-Nasr Al-Masad Al-Ikhlas Al-Falaq An-Nas".split(' ');
 const normalize=text=>text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i').replace(/[\s.‘’'ʼ-]+/g,'');
 const ordinals='birinci ikinci üçüncü dördüncü beşinci altıncı yedinci sekizinci dokuzuncu onuncu'.split(' ');
 function ordinal(n){
  if(n===30)return 'otuzuncu';
  if(n===20)return 'yirminci';
  return (n>20?'yirmi ':n>10?'on ':'')+ordinals[(n-1)%10];
 }
 function filterParts(){
  const raw=el('search').value.trim(),query=normalize(raw)||raw;
  const num=query.match(/^(?:cuz|juz)?0*(\d+)(?:cuz|juz)?$/);
  const surah=query.replace(/^(?:surah|sure)(?=.)/,'').replace(/(?:suresi|suresinin)$/,'');
  let count=0;
  Array.from(el('list').children).forEach((row,i)=>{
   const n=i+1,[first,last]=ranges[i];
   const names=(en?enNames:trNames).slice(first-1,last);
   const matches=surah&&!num?names.filter(name=>normalize(name).includes(surah)):[];
   const note=active().parts[i].note;
   const hit=query&&!num&&normalize(note).includes(query);
   const byName=num?+num[1]===n:[juz(n),ordinal(n)+' cüz','cüz '+n].some(label=>normalize(label).startsWith(query));
   row.hidden=!!query&&!byName&&!hit&&!matches.length;
   if(row.hidden)return;
   count++;
   const hint=row.querySelector('.ht-match');
   hint.textContent=[matches.join(', '),hit?t('Notta bulundu','Found in notes'):''].filter(Boolean).join(' · ');
   hint.hidden=!hint.textContent;
  });
  el('clear').hidden=!raw;
  el('results').textContent=!raw?'':!count?t('Eşleşen cüz bulunamadı.','No matching juz.'):t(count+' cüz bulundu',count+' matching juz');
 }

 function commit(change){
  try{
   if(key!==ownerKey())throw Error();
   const next=JSON.parse(JSON.stringify(data));
   change(next,next.books[next.selected]);
   localStorage.setItem(key,JSON.stringify(next));
   data=next;
   el('error').textContent='';
   return true;
  }catch{
   el('error').textContent=t('Kaydedilemedi. Hesabınızı ve cihazdaki boş alanı kontrol edin.','Could not save. Check your account and available storage.');
   return false;
  }
 }
 function validPosition(p){
  return p&&Number.isInteger(p.part)&&Number.isInteger(p.verse)&&[24,102].includes(p.reader)
   &&parts[p.part-1]?.some(([c,lo,hi])=>c===p.chapter&&p.verse>=lo&&p.verse<=hi);
 }
 function updateResume(){
  const p=active().position,button=el('resume');
  button.hidden=!validPosition(p);
  if(button.hidden){button.onclick=null;return}
  const name=(en?enNames:trNames)[p.chapter];
  button.querySelector('strong').textContent=juz(p.part)+' · '+name+' · '+t((p.verse+1)+'. ayet','Verse '+(p.verse+1));
  button.querySelector('small').textContent=p.reader===24?'Khalifah Al Tunaiji':'Mahir el-Muaykili';
  button.onclick=()=>openReader(p.part,p.chapter,p.verse,p.reader);
 }
 function markRead(book,n,reader){
  book.parts[n-1].read=true;
  if(book.parts.every(p=>p.read)){delete book.position;return}
  if(!reader&&book.position?.part!==n)return;
  const next=book.parts.findIndex((p,i)=>i>=n&&!p.read);
  const i=next<0?book.parts.findIndex(p=>!p.read):next;
  const [chapter,verse]=parts[i][0];
  book.position={part:i+1,chapter,verse,reader:reader||book.position.reader};
 }
 function progress(){
  updateResume();
  const done=active().parts.filter(p=>p.read).length;
  el('count').textContent=done===30?t('Hatim tamamlandı','Khatm complete'):t(done+' / 30 cüz okundu',done+' of 30 juz read');
  el('left').textContent=t((30-done)+' cüz kaldı',(30-done)+' remaining');
  el('bar').value=done;
 }
 function showCompletion(){
  const notice=document.createElement('dialog');
  notice.className='ht-congrats';
  notice.innerHTML='<span aria-hidden="true">✓</span><h2>'+t('Hatim tamamlandı','Khatm complete')+'</h2><p>'+t('30 / 30 cüz okundu. Allah kabul etsin.','All 30 juz read. May Allah accept your recitation.')+'</p><button>'+t('Hatime dön','Back to khatm')+'</button>';
  dialog.append(notice);
  notice.querySelector('button').onclick=()=>notice.close();
  notice.onclose=()=>notice.remove();
  notice.showModal();
 }
 function openReader(part,chapter,verse,reader){
  const selected=data.selected;
  const overlay=document.createElement('dialog'),frame=document.createElement('iframe');
  overlay.className='ht-reader';
  frame.title=t('Mushaf Takibi','Follow the recitation');
  frame.allow='autoplay';
  frame.hatimSession={part,chapter,verse,reader,en,names:en?enNames:trNames,parts,
   close:()=>overlay.close(),
   remember(part,chapter,verse){
    if(!overlay.open||data.selected!==selected||!validPosition({part,chapter,verse,reader}))return;
    const old=active().position;
    if(old?.part===part&&old.chapter===chapter&&old.verse===verse&&old.reader===reader)return;
    if(commit((_,book)=>book.position={part,chapter,verse,reader}))updateResume();
   },
   finish(n){
    if(!overlay.open||selected!==data.selected||!parts[n-1])return null;
    if(!commit((_,book)=>markRead(book,n,reader)))return null;
    el('list').children[n-1].refreshState();
    progress();
    return active().parts.filter(p=>!p.read).length;
   }
  };
  overlay.onclose=()=>overlay.remove();
  dialog.append(overlay);overlay.append(frame);
  overlay.showModal();
  frame.src='quran-design/hatim-reader.html';
  const audio=window.SalatTilavetPlugin;
  if(audio)audio.state().then(s=>{if(s.playing&&overlay.open)return audio.command({action:'pause'})}).catch(()=>{});
 }
 function setupPart(row,i){
  const n=i+1,items=parts[i],button=row.querySelector('.ht-read'),box=row.querySelector('.ht-content');
  const chapter=row.querySelector('.ht-chapter'),verse=row.querySelector('.ht-verse'),voice=row.querySelector('.ht-voice');
  const title=c=>(en?enNames:trNames)[c];
  const position=(c,a)=>title(c)+' · '+t((a+1)+'. ayet','Verse '+(a+1));
  const [first,lo]=items[0];
  const range=row.querySelector('.ht-range');
  items.forEach(([c,a,b])=>{
   chapter.add(new Option(title(c),c));
   const item=document.createElement('div'),name=document.createElement('strong'),span=document.createElement('small');
   name.textContent=title(c);
   span.textContent=t((a+1)+'–'+(b+1)+'. ayetler','Verses '+(a+1)+'–'+(b+1));
   item.append(name,span);range.append(item);
  });
  function prepare(){
  const state=active().parts[i];
  if(items.some(([c])=>c===state.chapter))chapter.value=state.chapter;
  voice.value=state.reader===24?'24':'102';
  const update=()=>row.querySelector('.ht-place').textContent=position(+chapter.value,+verse.value);
  function fill(){
   const [,a,b]=items[chapter.selectedIndex];
   verse.replaceChildren(...Array.from({length:b-a+1},(_,j)=>new Option(a+j+1,a+j)));
  }
  function save(){
   update();
   commit((_,book)=>Object.assign(book.parts[i],{chapter:+chapter.value,verse:+verse.value,reader:+voice.value}));
  }
  fill();
  if([...verse.options].some(o=>+o.value===state.verse))verse.value=state.verse;
  update();
  chapter.onchange=()=>{fill();save()};
  voice.onchange=verse.onchange=save;
  row.querySelector('.ht-begin').textContent=t('Baştan başla','Start from the beginning')+' · '+title(first)+' '+(lo+1);
  row.querySelector('.ht-begin').onclick=()=>openReader(n,first,lo,+voice.value);
  row.querySelector('.ht-selected').onclick=()=>openReader(n,+chapter.value,+verse.value,+voice.value);
  }
  box.id='ht-content-'+n;
  button.setAttribute('aria-controls',box.id);
  button.setAttribute('aria-expanded','false');
  button.onclick=()=>{
   const expand=box.hidden;
   if(expand&&!verse.length)prepare();
   box.hidden=!expand;
   button.setAttribute('aria-expanded',String(expand));
   if(expand&&button.getBoundingClientRect().top>innerHeight*.33)row.scrollIntoView({block:'start'});
  };
 }
 function display(){
  const book=active();
  el('tracker').hidden=!book;
  el('create').hidden=!!book;
  el('new').hidden=!book;
  el('cancel').hidden=!book;
  el('name').value='';
  if(!book)return;
  el('books').replaceChildren(...data.books.map((b,i)=>new Option(b.name,i)));
  el('books').value=data.selected;
  progress();
  el('search').value='';
  el('list').replaceChildren();
  book.parts.forEach((part,i)=>{
   const n=i+1,first=i*20+1,last=n===30?604:n*20;
   const row=document.createElement('li');
   row.innerHTML='<div class="ht-line"><span class="ht-medal" aria-hidden="true">'+n+'</span><button class="ht-read" type="button"><strong>'+juz(n)+'</strong><small>'+(n===1?t('Fâtiha · ','Al-Fatihah · '):'')+t('s. ','pp. ')+first+'–'+last+'</small></button><label><input type="checkbox"><span></span></label></div>'+
    '<div class="ht-match" hidden></div>'+
    '<section class="ht-content" hidden><h3>'+t('Cüzün kapsamı','Included in this juz')+'</h3><div class="ht-range"></div>'+
    '<div class="ht-pair"><label>'+t('Başlangıç sûresi','Start surah')+'<select class="ht-chapter"></select></label><label>'+t('Ayet','Verse')+'<select class="ht-verse"></select></label></div>'+
    '<label>'+t('Kâri','Reciter')+'<select class="ht-voice"><option value="102">Mahir el-Muaykili</option><option value="24">Khalifah Al Tunaiji</option></select></label>'+
    '<label>'+t('Cüz notum','My notes')+'<textarea rows="2" maxlength="2000"></textarea><small role="status"></small></label>'+
    '<button class="ht-selected">'+t('Seçtiğim yerden başla','Start here')+'<small class="ht-place"></small></button>'+
    '<button class="ht-begin"></button></section>';

   const check=row.querySelector('input'),note=row.querySelector('textarea');
   const update=()=>{
    const p=active().parts[i];
    check.checked=p.read;
    check.nextElementSibling.textContent=p.read?t('Okundu','Read'):t('Okunmadı','Unread');
    check.setAttribute('aria-label',juz(n)+' · '+check.nextElementSibling.textContent);
    row.classList.toggle('done',p.read);
    row.classList.toggle('has-note',!!p.note.trim());
   };
   note.value=part.note;
   note.setAttribute('aria-label',juz(n)+' '+t('notu','notes'));
   note.placeholder=t('Bu cüz için notunuzu yazın…','Write a note for this juz…');
   note.oninput=()=>{
    const ok=commit((_,b)=>b.parts[i].note=note.value);
    note.nextElementSibling.textContent=ok?t('Kaydedildi','Saved'):t('Kaydedilemedi','Not saved');
    update();
   };
   note.onblur=()=>{if(el('search').value)filterParts()};
   check.onchange=()=>{
    const completed=commit((_,book)=>{
     if(check.checked)markRead(book,n);
     else book.parts[i].read=false;
    })&&check.checked;
    update();progress();
    if(completed&&active().parts.every(p=>p.read))showCompletion();
   };
   row.refreshState=update;
   setupPart(row,i);
   update();el('list').append(row);
  });
  filterParts();
 }
 trigger.onclick=()=>{
  en=(window.SalatUI?.language||document.documentElement.lang).startsWith('en');
  dialog.innerHTML=`<header><button id="ht-back" type="button">← ${t('Geri','Back')}</button><h2 id="ht-title">${t('Hatim','Khatm')}</h2><button id="ht-new" type="button" hidden>＋ ${t('Yeni','New')}</button></header>
   <div id="ht-error" role="alert"></div>
   <form id="ht-create" hidden>
    <img src="quran-design/hatim.png" alt=""><h3>${t('Hatim oluştur','Start a khatm')}</h3>
    <p>${t('30 cüz boyunca ilerlemenizi takip edin, her cüz için ayrı not tutun.','Track all 30 juz and keep a separate note for each one.')}</p>
    <label for="ht-name">${t('Hatim adı','Khatm name')}</label>
    <input id="ht-name" required maxlength="80" placeholder="${t('Ör. Ramazan hatmim','e.g. My Ramadan khatm')}">
    <button type="submit">${t('Hatim oluştur','Create khatm')}</button>
    <button type="button" id="ht-cancel">${t('Vazgeç','Cancel')}</button>
   </form>
   <section id="ht-tracker" hidden>
   <select id="ht-books" aria-label="${t('Hatimlerim','My khatms')}"></select>
   <button id="ht-resume" type="button" hidden>
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4Z"/></svg>
    <span><b>${t('Kaldığım yer','My place')}</b><strong></strong><small></small></span>
    <span>${t('Devam et','Resume')} ›</span>
   </button>
   <div class="ht-progress"><strong id="ht-count"></strong><span id="ht-left"></span><progress id="ht-bar" aria-labelledby="ht-count" max="30"></progress></div>
   <div class="ht-search" role="search">
    <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
    <input id="ht-search" type="search" autocomplete="off" aria-controls="ht-list" aria-label="${t('Cüz, sûre veya not ara','Search by juz, surah or note')}" placeholder="${t('Cüz, sûre veya not ara…','Search by juz, surah or note…')}">
    <button id="ht-clear" type="button" hidden aria-label="${t('Aramayı temizle','Clear search')}">×</button>
   </div>
   <div id="ht-results" role="status"></div>
   <ol id="ht-list"></ol></section>`;
  if(window.openHatimSurahs){
   const follow=document.createElement('button');
   follow.type='button';
   follow.textContent=t('Sûreler ve Mushaf Takibi ›','Surahs and recitation tracking ›');
   follow.onclick=()=>{dialog.close();window.openHatimSurahs()};
   el('tracker').insertBefore(follow,el('list'));
  }
  dialog.showModal();dialog.scrollTop=0;
  el('search').oninput=filterParts;
  el('clear').onclick=()=>{el('search').value='';filterParts();el('search').focus()};
  el('back').onclick=()=>dialog.close();
  try{
   key=ownerKey();
   data=JSON.parse(localStorage.getItem(key)||'{"books":[],"selected":0}');
   display();
  }catch{el('error').textContent=t('Hatim kayıtları açılamadı.','Could not load your khatms.');return}
  el('new').onclick=()=>{el('create').hidden=false;el('new').hidden=el('tracker').hidden=true;dialog.scrollTop=0;el('name').focus()};
  el('cancel').onclick=display;
  el('books').onchange=e=>{commit(d=>d.selected=Number(e.target.value));display();dialog.scrollTop=0};
  el('name').oninput=e=>e.target.setCustomValidity('');
  el('create').onsubmit=e=>{
   e.preventDefault();
   const input=el('name'),name=input.value.trim();
   if(!name||data.books.some(b=>b.name.toLocaleLowerCase('tr')===name.toLocaleLowerCase('tr'))){
    input.setCustomValidity(t('Yeni ve farklı bir hatim adı girin.','Choose a unique name for your khatm.'));input.reportValidity();return;
   }
   if(commit(d=>{
    d.selected=d.books.length;
    d.books.push({name,parts:Array.from({length:30},()=>({read:false,note:''}))});
   })){display();dialog.scrollTop=0;el('books').focus()}
  };
 };
})();
