(() => {
'use strict';
const KEY='nurFastingProgressV1',types={ramadan:'Ramazan',makeup:'Kaza',voluntary:'Nafile',vow:'Adak'},states={completed:'Tutuldu',planned:'Planlandı',missed:'Tutulmadı'},marks={completed:'●',planned:'◇',missed:'−'};
const dateKey=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const parse=k=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(k))throw Error();const [y,m,d]=k.split('-').map(Number),v=new Date(y,m-1,d,12);if(dateKey(v)!==k)throw Error();return v;};
function setupRamadan($,api,getRecord,save,onSelect){
 const panel=$('ramadan'),select=$('season'),grid=$('ramadan-days'),times=$('times');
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
 const format=(key,options)=>parse(key).toLocaleDateString('tr-TR',options);
 const short=k=>format(k,{day:'numeric',month:'long'});
 function options(){
 select.replaceChildren();
 for(const [start] of seasons){
   const year=start.slice(0,4),twice=seasons.filter(([k])=>k.startsWith(year)).length>1;
   select.add(new Option((twice?format(start,{month:'long'})+' ':'')+year+' Ramazanı',start));
 }
 select.add(new Option('Ramazan dışındaki günler','other'));
 }
 options();
 window.addEventListener('salat-calendar-updated',()=>{
   const prev=select.value;buildSeasons();options();select.value=prev;
   if(!select.value||current&&prev==='other'&&seasonFor(current))goTo(current||today());
 });
 select.value=(seasons.find(days=>days.at(-1)>=today())||seasons.at(-1))?.[0]||'other';
 const seasonFor=key=>seasons.find(days=>days.includes(key));
 const inScope=key=>select.value==='other'?!seasonFor(key):seasons[select.selectedIndex].includes(key);
 let current,request=0,signature;
 const months=new Map();
 function updateMarks(){
   if(!current)return;
   for(const cell of grid.children){
     const r=getRecord(cell.dataset.ramadan);
     cell.querySelector('span').textContent=r?marks[r.status]:'';
     cell.setAttribute('aria-label',cell.dataset.title+(r?', '+types[r.type]+', '+states[r.status]:''));
   }
   const key=current,r=getRecord(key),future=key>today();
   $('check-state').textContent='Oruç Günlüğü · '+(r?types[r.type]+' · '+states[r.status]:'Henüz işaretlenmedi');
   for(const action of $('check').querySelectorAll('[data-status]')){
     const status=action.dataset.status;
     action.hidden=future!==(status==='planned');
     action.setAttribute('aria-pressed',String(r?.status===status));
     action.onclick=()=>save(false,key,status);
   }
 }
 async function showDay(key){
   const token=++request,location=api.parseSavedLocation();
   const button=grid.querySelector('[data-ramadan="'+key+'"]');
   for(const cell of grid.querySelectorAll('button'))cell.setAttribute('aria-pressed',String(cell===button));
   $('ramadan-title').textContent=button?.dataset.title||format(key,{dateStyle:'full'});
   if(current!==key){current=key;onSelect(key);}else updateMarks();
   $('place').textContent=api.locationLabel(location);
   $('retry').hidden=true;times.classList.remove('has-times');
   if(!location){times.textContent='Vakitleri görmek için konum seçin.';return;}
   const id=api.prayerLocationSignature(location),month=key.slice(0,7);
   if(signature!==id){months.clear();signature=id;}
   times.textContent='Vakitler yükleniyor…';
   try{
     let schedule=api.cachedDay(id,key);
     if(!api.validPrayerSchedule(schedule)){
       const date=parse(key);
       if(!months.has(month))months.set(month,api.fetchPrayerMonthData(location,date.getFullYear(),date.getMonth()+1));
       const rows=await months.get(month);
       if(token!==request)return;
       schedule=rows.find(row=>row.date===key)?.schedule;
       if(!api.validPrayerSchedule(schedule))throw Error();
     }
     if(id!==api.prayerLocationSignature(api.parseSavedLocation()))return showDay(key);
     times.classList.add('has-times');
     times.replaceChildren(...schedule.map(item=>{
       const slot=document.createElement('span'),time=document.createElement('strong');
       slot.textContent=item.key==='Maghrib'?'İftar (Akşam)':item.label;
       time.textContent=item.time;slot.append(time);slot.dataset.key=item.key;return slot;
     }));
   }catch{
     if(token!==request)return;
     months.delete(month);times.textContent='Bu günün vakitleri alınamadı.';$('retry').hidden=false;
   }
 }
 function renderSeason(preferred){
   const days=seasons[select.selectedIndex],now=today();
   $('season-view').hidden=!days;
   $('other').hidden=!!days;
   $('history-title').textContent=days?'Ramazan kayıtlarım':'Diğer oruç kayıtlarım';
   grid.replaceChildren();
   if(!days){
     const key=preferred||now;
     if(seasonFor(key))return goTo(key);
     $('date').value=key;
     return showDay(key);
   }
   $('range').textContent=`${short(days[0])} – ${short(days[days.length-1])} · ${days.length} gün`;
   days.forEach((key,i)=>{
     const b=document.createElement('button'),small=document.createElement('small');
     if(!i)b.style.gridColumnStart=String((parse(key).getDay()+6)%7+1);
     b.type='button';b.dataset.ramadan=key;b.textContent=String(i+1);
     small.textContent=format(key,{day:'numeric',month:'short'});b.append(document.createElement('span'),small);
     b.dataset.title=`${i+1} Ramazan · ${format(key,{dateStyle:'full'})}`;
     if(key===now)b.setAttribute('aria-current','date');
     b.onclick=()=>showDay(key);grid.append(b);
   });
   showDay(days.includes(preferred)?preferred:days.includes(now)?now:days[0]);
 }
 function goTo(key){
   select.value=seasonFor(key)?.[0]||'other';
   renderSeason(key);
 }
 select.onchange=()=>{
   let key;
   if(select.value==='other'){
     const d=api.prayerToday();
     while(seasonFor(dateKey(d)))d.setDate(d.getDate()+1);
     key=dateKey(d);
   }
   renderSeason(key);
 };
 $('date').onchange=()=>{
   const key=$('date').value;
   try{parse(key);}catch{$('date').value=current;return;}
   goTo(key);
 };
 $('today').onclick=()=>goTo(today());
 panel.ontoggle=()=>{if(panel.open)renderSeason(current);else request++;};
 $('retry').onclick=()=>showDay(current);
 return {updateMarks,inScope,goTo,refreshLocation(){if(panel.open&&current)showDay(current);}};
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
   title.textContent=entry.title;
   item.append(title);
   for(const text of entry.body){
     const p=document.createElement('p');p.textContent=text;item.append(p);
   }
   const link=document.createElement('a');
   link.href=entry.url;link.target='_blank';link.rel='noopener';
   link.textContent=entry.source;link.className='fasting-legend';item.append(link);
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
 const message=text=>$('message').textContent=text;
 function read(){try{const v=JSON.parse(localStorage.getItem(KEY)||'{}');if(!v||typeof v!=='object'||Array.isArray(v))throw Error();for(const [k,r]of Object.entries(v)){parse(k);if(!r||!Object.hasOwn(types,r.type)||!Object.hasOwn(states,r.status)||typeof r.note!=='string'||r.note.length>300)throw Error();}records=v;broken=false;}catch{broken=true;message('Kayıtlar okunamadı. Mevcut verilerinizin üzerine yazılmadı.');}}
 function editor(){
   const r=records[selected];
   $('type').value=r?.type||($('season').value==='other'?'voluntary':'ramadan');
   $('status').value=r?.status||(selected>today()?'planned':'completed');
   $('note').value=r?.note||'';
   $('delete').hidden=!r;
 }
 function render(){
   ramadan.updateMarks();
   const entries=Object.entries(records).filter(([key])=>ramadan.inScope(key)).sort(([a],[b])=>a.localeCompare(b));
   const count=status=>entries.filter(([,r])=>r.status===status).length;
   $('summary').textContent=`${count('completed')} gün tutuldu · ${count('planned')} gün planlandı · ${count('missed')} gün tutulmadı`;
   $('history').replaceChildren();
   if(!entries.length)$('history').textContent='Bu dönem için henüz kayıt yok.';
   for(const [key,r] of entries){
     const b=document.createElement('button');
     b.type='button';b.className='fasting-record';
     b.textContent=parse(key).toLocaleDateString('tr-TR',{day:'numeric',month:'long',year:'numeric'})+' · '+types[r.type]+' · '+states[r.status]+(r.note?' — '+r.note:'');
     b.onclick=()=>{ramadan.goTo(key);$('editor').open=true;$('ramadan-title').scrollIntoView({block:'center'});};
     $('history').append(b);
   }
 }
 const ramadan=setupRamadan($,window.NurRamadanCalendar,key=>records[key],save,key=>{
   selected=key;if(!broken)message('');editor();render();
 });
 const refreshLocation=ramadan.refreshLocation;
 function refresh(){read();if(selected){editor();render();refreshLocation();}}
 window.NurFasting={refresh,refreshLocation};
 function save(remove=false,key=selected,quickStatus){
   if(!key)return;
   read();
   const error=text=>{message(text);if(quickStatus)$('check-state').textContent=text;};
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
