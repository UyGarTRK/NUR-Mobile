(() => {
'use strict';
const t=SalatUI.t,en=()=>SalatUI.language==='en';
const captions=[];
function caption(node,key,english){
 const value=()=>en()&&english?english:t(key);
 const text=document.createTextNode(value());
 node.append(text);
 captions.push(()=>text.data=value());
}
const KEY='nurFastingProgressV1',types={ramadan:'Ramazan',makeup:'Kaza',voluntary:'Nafile',vow:'Adak'},states={completed:'Tutuldu',planned:'Planlandı',missed:'Tutulmadı'},marks={completed:'●',planned:'◇',missed:'−'};
const dateKey=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const parse=k=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(k))throw Error();const [y,m,d]=k.split('-').map(Number),v=new Date(y,m-1,d,12);if(dateKey(v)!==k)throw Error();return v;};
function setupRamadan($,api,getRecord,save,onSelect){
 const panel=document.getElementById('ramadan-page'),select=$('season'),grid=$('ramadan-days'),times=$('times');
 const seasons=[];
 function buildSeasons(){
 seasons.length=0;
 for(const start of api.religiousDays.filter(d=>d.title==='Ramazan Başlangıcı')){
   const end=api.religiousDays.find(d=>d.title==='Ramazan Bayramı Arefesi'&&d.date>=start.date);
   if(!end)continue;
   const days=[];
   for(let d=parse(start.date);dateKey(d)<=end.date&&days.length<31;d.setDate(d.getDate()+1))days.push(dateKey(d));
   if(days.length===29||days.length===30)seasons.push(days);
 }

 }
 buildSeasons();
 const today=()=>dateKey(api.prayerToday());
 const format=(key,options)=>parse(key).toLocaleDateString(SalatUI.locale(),options);
 const short=k=>format(k,{day:'numeric',month:'long'});
 function options(){
 select.replaceChildren();
 for(const [start] of seasons){
   const year=start.slice(0,4),twice=seasons.filter(([k])=>k.startsWith(year)).length>1;
   const month=twice?format(start,{month:'long'})+' ':'';
     select.add(new Option(en()?'Ramadan · '+month+year:month+year+' Ramazanı',start));
 }
 if(!seasons.length)select.add(new Option(t('Ramazan günleri henüz yayımlanmadı'),''));
 }
 options();
 window.addEventListener('salat-calendar-updated',()=>{
   buildSeasons();options();selectSeason();if(!panel.hidden)renderSeason(current);
 });
 const seasonFor=key=>seasons.find(days=>days.includes(key));
 function selectSeason(){
   select.value=(seasonFor(current)||seasons.find(days=>days.at(-1)>=today())||seasons.at(-1))?.[0]||'';
 }
 let current,request=0,signature;
 const months=new Map();
 function updateMarks(){
   for(const cell of $('days').children){
     const r=getRecord(cell.dataset.date);
     cell.querySelector('span').textContent=r?marks[r.status]:'';
     cell.setAttribute('aria-label',cell.dataset.title+(r?', '+t(types[r.type])+', '+t(states[r.status]):''));
   }
   for(const cell of grid.children){
     const r=getRecord(cell.dataset.ramadan);
     cell.querySelector('span').textContent=r?marks[r.status]:'';
     cell.setAttribute('aria-label',cell.dataset.title+(r?', '+t(types[r.type])+', '+t(states[r.status]):''));
   }
   const key=$('date').value,r=getRecord(key),future=key>today();
   $('check-state').textContent=t('Oruç Günlüğü')+' · '+(r?t(types[r.type])+' · '+t(states[r.status]):t('Henüz işaretlenmedi'));
   for(const action of $('check').querySelectorAll('[data-status]')){
     const status=action.dataset.status;
     action.hidden=future!==(status==='planned');
     action.setAttribute('aria-pressed',String(r?.status===status));
     action.onclick=()=>save(false,key,status);
   }
 }
 function setPair(nodes,schedule){
   const [a,b]=nodes;
   a.textContent=schedule?.find(t=>t.key==='Fajr')?.time||'—';
   b.textContent=schedule?.find(t=>t.key==='Maghrib')?.time||'—';
 }
 async function showDay(key){
   const token=++request,location=api.parseSavedLocation(),buttons=[...grid.children];
   const button=buttons.find(b=>b.dataset.ramadan===key);
   if(!button)return;
   for(const cell of buttons)cell.setAttribute('aria-pressed',String(cell===button));
   $('ramadan-title').textContent=button.dataset.title;
   current=key;updateMarks();
   $('place').textContent=location?api.locationLabel(location):t('Konum seçilmedi');
   $('retry').hidden=true;times.classList.remove('has-times');
   const pair=[$('dawn'),$('dusk')],id=location?api.prayerLocationSignature(location):null;
   if(signature!==id){months.clear();signature=id;}
   setPair(pair);
   const pending=new Map();
   function fill(cell,schedule){
     const slots=cell.querySelectorAll('time');
     setPair(slots,schedule);
     cell.setAttribute('aria-description',schedule?t('İmsak')+' '+slots[0].textContent+', '+t('İftar')+' '+slots[1].textContent:t('Vakitler henüz alınamadı'));
     if(cell!==button)return;
     setPair(pair,schedule);
     if(!schedule)return;
     times.classList.add('has-times');
     times.replaceChildren(...schedule.filter(t=>!['Fajr','Maghrib'].includes(t.key)).map(item=>{
       const slot=document.createElement('span'),time=document.createElement('strong');
       slot.textContent=t(item.label);time.textContent=item.time;slot.append(time);return slot;
     }));
   }
   times.textContent=location?t('Vakitler yükleniyor…'):t('Vakitleri görmek için konum seçin.');
   for(const cell of buttons){
     const date=cell.dataset.ramadan,month=date.slice(0,7);
     const cached=location&&api.cachedDay(id,date);
     if(cached&&api.validPrayerSchedule(cached)){fill(cell,cached);continue;}
     fill(cell,null);
     if(!pending.has(month))pending.set(month,[]);
     pending.get(month).push(cell);
   }
   if(!location)return;
   await Promise.all([...pending].map(async([month,cells])=>{
     try{
       const [year,m]=month.split('-').map(Number);
       if(!months.has(month))months.set(month,api.fetchPrayerMonthData(location,year,m));
       const rows=await months.get(month);
       if(token!==request)return;
       if(id!==api.prayerLocationSignature(api.parseSavedLocation()))return showDay(key);
       let missing=false;
       for(const cell of cells){
         const schedule=rows.find(row=>row.date===cell.dataset.ramadan)?.schedule;
         if(schedule&&api.validPrayerSchedule(schedule))fill(cell,schedule);
         else missing=true;
       }
       if(missing)throw Error();
     }catch{
       if(token!==request)return;
       months.delete(month);
       if(!times.classList.contains('has-times')&&cells.includes(button))times.textContent=t('Bu günün vakitleri alınamadı.');
       $('retry').hidden=false;
     }
   }));
 }
 function renderSeason(preferred){
   ++request;
   const days=seasons[select.selectedIndex],now=today();
   $('season-view').hidden=!days;
   grid.replaceChildren();
   if(!days)return;
   $('range').textContent=short(days[0])+' – '+short(days.at(-1))+' · '+days.length+(en()?' days':' gün');
   days.forEach((key,i)=>{
     const b=document.createElement('button');
     b.type='button';b.dataset.ramadan=key;
     b.innerHTML='<b></b><small></small><time></time><time></time><span></span>';
     b.firstElementChild.textContent=i+1;
     b.querySelector('small').textContent=format(key,{day:'numeric',month:'short'});
     b.dataset.title=(i+1)+' '+t('Ramazan')+' · '+format(key,{day:'numeric',month:'long',weekday:'long'});
     if(key===now)b.setAttribute('aria-current','date');
     b.onclick=()=>showDay(key);grid.append(b);
   });
   const key=days.includes(preferred)?preferred:days.includes(now)?now:days[0];
   showDay(key);
   grid.scrollTop=Math.max(0,(days.indexOf(key)-3)*grid.firstElementChild.offsetHeight);
 }
 function goTo(key){
   const date=parse(key),now=today(),month=date.getMonth(),year=date.getFullYear();
   $('month').textContent=format(key,{month:'long',year:'numeric'});
   $('date').value=key;
   $('selected').textContent=format(key,{dateStyle:'full'});
   $('prev').disabled=key.startsWith('1000-01');
   $('next').disabled=key.startsWith('9999-12');
   const cells=[];
   for(date.setDate(1);date.getMonth()===month;date.setDate(date.getDate()+1)){
     const day=dateKey(date),b=document.createElement('button');
     if(!cells.length)b.style.gridColumnStart=String((date.getDay()+6)%7+1);
     b.type='button';b.dataset.date=day;b.dataset.title=format(day,{dateStyle:'full'});
     b.textContent=String(date.getDate());b.append(document.createElement('span'));
     b.setAttribute('aria-pressed',String(day===key));
     if(day===now)b.setAttribute('aria-current','date');
     b.onclick=()=>goTo(day);cells.push(b);
   }
   $('days').replaceChildren(...cells);
   onSelect(key);
 }
 function move(delta){
   const d=parse($('date').value),day=d.getDate();
   d.setDate(1);d.setMonth(d.getMonth()+delta);
   d.setDate(Math.min(day,new Date(d.getFullYear(),d.getMonth()+1,0).getDate()));
   goTo(dateKey(d));
 }
 $('prev').onclick=()=>move(-1);
 $('next').onclick=()=>move(1);
 select.onchange=()=>renderSeason();
 $('open-day').onclick=()=>{
   if(!current)return;
   window.NurAppBridge.navigate({page:'fasting'});
   goTo(current);
   requestAnimationFrame(()=>requestAnimationFrame(()=>$('selected').scrollIntoView({block:'center'})));
 };
 $('date').onchange=()=>{
   const key=$('date').value;
   try{if(!$('date').validity.valid)throw Error();parse(key);}catch{$('date').value=$('days').querySelector('[aria-pressed=true]').dataset.date;return;}
   goTo(key);
 };
 $('today').onclick=()=>goTo(today());
 $('retry').onclick=()=>showDay(current);
 return {updateMarks,goTo,seasonFor,localize(){
   const year=select.value;
   options();select.value=year;
   if(!panel.hidden)renderSeason(current);
 },refreshLocation(){
   if(!panel.hidden){selectSeason();renderSeason(current);}
 }};
}
function setupRamadanReadings(){
 const groups=[
  ['ramadan-verses',[
   ['Orucun amacı ve kolaylık', 'Oruç emrinin takvâ ile ilişkisini ve hastalık veya yolculuk hâlinde tanınan kolaylığı okuyun.',[
    [183,'Oruç ve takvâ'],[184,'Sayılı günler, kaza ve fidye'],[185,'Ramazan ayı, Kur’an ve kolaylık']]],
   ['Dua, sahur ve iftar', 'Oruç âyetlerinin arasında dua ve Allah’a yakınlık anlatılır. Devamında orucun başlangıcı, bitişi ve itikâfın sınırları açıklanır.',[
    [186,'Dua ve Allah’a yakınlık'],[187,'Fecrin başlangıcından geceye kadar oruç']]],
   ['Kadir Gecesi', 'Kadr sûresinin beş âyetini sırasıyla okuyarak Kur’an’ın indirildiği gecenin anlamını takip edin.',[
    [1,'Kur’an’ın indirildiği gece'],[2,'Kadir Gecesi’nin değeri'],[3,'Bin aydan hayırlı gece'],[4,'Meleklerin ve Ruh’un inişi'],[5,'Tan yerinin ağarmasına kadar esenlik']]]
  ]],
  ['ramadan-hadiths',[
   ['Ramazan’a giriş ve niyet','Hilâlin görülmesi, Ramazan’ın gelişi ve oruç tutarken gözetilen niyet.',[
    [1900,'Hilâl ve oruca başlama'],[1899,'Ramazan geldiğinde'],[38,'İman ve sevabını Allah’tan umarak oruç tutmak']]],
   ['Sahur ve iftar','Sahur sofrasından güneşin batışına kadar bir oruç gününün vakitleri.',[
    [1923,'Sahurun bereketi'],[1921,'Sahur ile sabah namazı arasındaki süre'],[1954,'Güneşin batışı ve iftar'],[1957,'İftarı geciktirmemek']]],
   ['Orucun ahlâkı ve fazileti','Orucun kişinin sözlerine ve davranışlarına nasıl yansıdığına dair rivayetler.',[
    [1894,'Oruç bir kalkandır'],[1903,'Yalandan ve kötü davranıştan uzak durmak'],[1896,'Oruçluların gireceği Reyyân kapısı']]],
   ['Günlük hayatta oruç','Unutma, yolculukta güçlük ve daha sonra tutulan kaza oruçlarıyla ilgili örnekler.',[
    [1933,'Unutarak yemek veya içmek'],[1946,'Yolculukta güçlük çeken oruçlu'],[1950,'Hz. Âişe’nin kaza oruçları']]],
   ['Kur’an, cömertlik ve gece ibadeti','Resûlullah’ın Ramazan’da Kur’an okuyuşu, paylaşması ve geceleri değerlendirmesi.',[
    [6,'Cebrâil ile Kur’an müzakeresi ve cömertlik'],[37,'Ramazan gecelerini ihya etmek'],[1782,'Ramazan’da umrenin fazileti']]],
   ['Son on gün ve Kadir Gecesi','Ramazan’ın son günlerinde ibadete ayrılan vakit ve itikâf.',[
    [2024,'Son on gecede ailece ibadet'],[2017,'Kadir Gecesi’ni aramak'],[35,'Kadir Gecesi’ni ihya etmek'],[2026,'Son on günün itikâfı']]],
   ['Fitre ve bayram','Fıtır sadakasının kimler için verildiği ve bayram namazıyla ilişkisi.',[
    [1503,'Fıtır sadakası'],[1509,'Fitrenin verilme vakti']]]
  ]]
 ];
 for(const [id,topics] of groups){
  const root=document.getElementById(id),quran=id==='ramadan-verses';
  for(const [title,intro,refs] of topics){
   const item=document.createElement('details'),heading=document.createElement('summary'),p=document.createElement('p');
   item.className='guide-item';item.setAttribute('name',id+'-topics');caption(heading,title);caption(p,intro);
   item.append(heading,p);
   for(const [number,label] of refs){
    const b=document.createElement('button'),source=document.createElement('small'),surah=number<6?97:2;
    b.type='button';caption(b,label);
    caption(source,quran?(surah===97?'Kadr 97/':'Bakara 2/'):'Sahîh-i Buhârî ·');source.append((quran?'':' ')+number);
    b.append(source);
    b.onclick=()=>window.NurAppBridge.navigate(quran?
     {page:'quran',kind:'quran-verse',surah,ayah:number,ramadanOrigin:b}:
     {page:'hadiths',kind:'corpus',id:'bukhari',number,ramadanOrigin:b});
    item.append(b);
   }
   root.append(item);
  }
 }
}

function setupGuide($){
 const guide=$('guide');
 const {records}=JSON.parse(document.getElementById('nur-ilmihal-data').textContent);
 for(const entry of records.filter(item=>item.category===3)){
   const item=document.createElement('details');
   item.className='guide-item';
   item.setAttribute('name','fasting-rules-items');
   item.open=!$('rulings').childElementCount;
   $('rulings').append(item);
   const title=document.createElement('summary');
   const copy=window.SalatWorshipEN.localize(entry);
   caption(title,entry.title,copy.title);
   item.append(title);
   for(const [i,text] of entry.body.entries()){
     const p=document.createElement('p');caption(p,text,copy.body[i]);item.append(p);
   }
   const link=document.createElement('a');
   link.href=entry.url;link.target='_blank';link.rel='noopener';
   caption(link,entry.source,copy.source+' (Turkish)');link.className='fasting-legend';item.append(link);
 }
 // Keep one topic open per section on WebViews without native details grouping.
 for(const item of guide.querySelectorAll('.guide-item')){
   item.addEventListener('toggle',()=>{
     if(!item.open)return;
     for(const sibling of item.parentElement.querySelectorAll('.guide-item[open]')){
       if(sibling!==item)sibling.open=false;
     }
   });
 }
 guide.addEventListener('click',event=>{
   const button=event.target.closest('button');
   if(button?.dataset.ayah){
     window.NurAppBridge.navigate({page:'quran',kind:'quran-verse',surah:2,ayah:Number(button.dataset.ayah)});
   }else if(button?.dataset.guide){
     const target=$(button.dataset.guide);
     target.open=true;
     if(target===$('verses'))target.querySelector('[data-ayah="184"]').closest('details').open=true;
     target.scrollIntoView({block:'start'});
   }
 });
}
function init(){
 const root=document.getElementById('fasting-page');if(!root)return;
 const $=id=>document.getElementById('fasting-'+id);const today=()=>dateKey(window.NurRamadanCalendar.prayerToday());let selected,records={},broken=false;
 setupGuide($);
 setupRamadanReadings();
 let feedback='';const message=text=>{feedback=text;$('message').textContent=t(text);};
 function read(){try{const v=JSON.parse(localStorage.getItem(KEY)||'{}');if(!v||typeof v!=='object'||Array.isArray(v))throw Error();for(const [k,r]of Object.entries(v)){parse(k);if(!r||!Object.hasOwn(types,r.type)||!Object.hasOwn(states,r.status)||typeof r.note!=='string'||r.note.length>300)throw Error();}records=v;broken=false;}catch{broken=true;message('Kayıtlar okunamadı. Mevcut verilerinizin üzerine yazılmadı.');}}
 function editor(){
   const r=records[selected];
   $('type').value=r?.type||(ramadan.seasonFor(selected)?'ramadan':'voluntary');
   $('status').value=r?.status||(selected>today()?'planned':'completed');
   $('note').value=r?.note||'';
   $('delete').hidden=!r;
 }
 function render(){
   ramadan.updateMarks();
   const entries=Object.entries(records).sort(([a],[b])=>a.localeCompare(b));
   const monthly=entries.filter(([key])=>key.slice(0,7)===selected.slice(0,7));
   const count=status=>monthly.filter(([,r])=>r.status===status).length;
   $('summary').textContent=en()?`${$('month').textContent} · Fasted ${count('completed')} · Planned ${count('planned')} · Did not fast ${count('missed')}`:`${$('month').textContent} · ${count('completed')} gün tutuldu · ${count('planned')} gün planlandı · ${count('missed')} gün tutulmadı`;
   $('history').replaceChildren();
   if(!entries.length)$('history').textContent=t('Henüz kayıt yok.');
   for(const [key,r] of entries){
     const b=document.createElement('button');
     b.type='button';b.className='fasting-record';
     b.textContent=parse(key).toLocaleDateString(SalatUI.locale(),{day:'numeric',month:'long',year:'numeric'})+' · '+t(types[r.type])+' · '+t(states[r.status])+(r.note?' — '+r.note:'');
     b.onclick=()=>{ramadan.goTo(key);$('editor').open=true;$('selected').scrollIntoView({block:'center'});};
     $('history').append(b);
   }
 }
 const ramadan=setupRamadan($,window.NurRamadanCalendar,key=>records[key],save,key=>{
   selected=key;if(!broken)message('');editor();render();
 });
 const refreshLocation=ramadan.refreshLocation;
 function refresh(){read();ramadan.goTo(selected||today());refreshLocation();}
 window.addEventListener('salat-language-change',()=>{
   captions.forEach(update=>update());
   ramadan.localize();
   const draft=[$('type').value,$('status').value,$('note').value],previous=feedback;
   ramadan.goTo(selected||today());
   [$('type').value,$('status').value,$('note').value]=draft;
   message(previous);
 });
 window.NurFasting={refresh,refreshLocation,
   isFastDay(key){
     if(ramadan.seasonFor(key))return true;
     const status=!broken&&records[key]?.status;
     return status==='planned'||status==='completed';
   }
 };
 function save(remove=false,key=selected,quickStatus){
   if(!key)return;
   read();
   const error=text=>{message(text);if(quickStatus)$('check-state').textContent=t(text);};
   if(broken)return error('Kayıtlar okunamadı. Mevcut verilerinizin üzerine yazılmadı.');
   const status=quickStatus||$('status').value;
   const now=window.NurRamadanCalendar.prayerToday();
   if(!remove&&key>dateKey(now)&&status!=='planned')return error('Gelecek bir gün için yalnızca oruç planlayabilirsiniz.');
   const next={...records};
   if(remove)delete next[key];
   else if(quickStatus)next[key]={type:$('type').value,note:'',...records[key],status};
   else next[key]={type:$('type').value,status,note:$('note').value.trim().slice(0,300)};
   try{localStorage.setItem(KEY,JSON.stringify(next));}
   catch{return error('Kayıt saklanamadı. Lütfen cihaz depolama alanını kontrol edin.');}
   records=next;
   render();
   if(!quickStatus)editor();
   else if(selected===key){$('status').value=status;$('delete').hidden=false;}
   message(quickStatus?'':remove?'Kayıt silindi.':'Oruç kaydınız kaydedildi.');
 }
 $('form').onsubmit=e=>{e.preventDefault();save();};$('delete').onclick=()=>save(true);window.addEventListener('storage',e=>{if(e.key===KEY||e.key===null)refresh();});refresh();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
