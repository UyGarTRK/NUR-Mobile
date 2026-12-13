(() => {
'use strict';
const KEY='nurFastingProgressV1',types={ramadan:'Ramazan',makeup:'Kaza',voluntary:'Nafile',vow:'Adak'},states={completed:'Tutuldu',planned:'Planlandı',missed:'Tutulmadı'},marks={completed:'●',planned:'◇',missed:'−'};
const dateKey=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const parse=k=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(k))throw Error();const [y,m,d]=k.split('-').map(Number),v=new Date(y,m-1,d,12);if(dateKey(v)!==k)throw Error();return v;};
function setupRamadan($,api,getRecord,save){
 const panel=$('ramadan'),select=$('season'),grid=$('ramadan-days'),times=$('times');
 const seasons=[];
 for(const start of api.religiousDays.filter(d=>d.title==='Ramazan Başlangıcı')){
   const end=api.religiousDays.find(d=>d.title==='Ramazan Bayramı Arefesi'&&d.date>=start.date);
   if(!end)continue;
   const days=[];
   for(let d=parse(start.date);dateKey(d)<=end.date&&days.length<31;d.setDate(d.getDate()+1))days.push(dateKey(d));
   if(days.length===29||days.length===30)seasons.push(days);
 }
 if(!seasons.length){panel.hidden=true;return;}
 const today=()=>dateKey(api.prayerToday());
 const format=(key,options)=>parse(key).toLocaleDateString('tr-TR',options);
 const short=k=>format(k,{day:'numeric',month:'long'});
 seasons.forEach(days=>select.add(new Option(`${days[0].slice(0,4)} Ramazanı`,days[0])));
 select.value=(seasons.find(days=>days[days.length-1]>=today())||seasons[seasons.length-1])[0];
 let current,request=0,signature;
 const months=new Map();
 function updateMarks(){
   if(!current)return;
   for(const cell of grid.children){
     const r=getRecord(cell.dataset.ramadan);
     cell.querySelector('span').textContent=r?marks[r.status]:'';
     cell.setAttribute('aria-label',cell.dataset.title+(r?', '+types[r.type]+', '+states[r.status]:''));
   }
   const key=current.dataset.ramadan,r=getRecord(key),future=key>today();
   $('check-state').textContent='Oruç Günlüğü · '+(r?types[r.type]+' · '+states[r.status]:'Henüz işaretlenmedi');
   for(const action of $('check').querySelectorAll('[data-status]')){
     const status=action.dataset.status;
     action.hidden=future!==(status==='planned');
     action.setAttribute('aria-pressed',String(r?.status===status));
     action.onclick=()=>save(false,key,status);
   }
 }
 async function showDay(button){
   current=button;
   const key=button.dataset.ramadan,token=++request,location=api.parseSavedLocation();
   for(const cell of grid.querySelectorAll('button'))cell.setAttribute('aria-pressed',String(cell===button));
   $('ramadan-title').textContent=button.dataset.title;
   updateMarks();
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
     if(id!==api.prayerLocationSignature(api.parseSavedLocation()))return showDay(button);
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
 function renderSeason(){
   const days=seasons[select.selectedIndex],now=today();
   $('range').textContent=`${short(days[0])} – ${short(days[days.length-1])} · ${days.length} gün`;
   grid.replaceChildren();
   days.forEach((key,i)=>{
     const b=document.createElement('button'),small=document.createElement('small');
     if(!i)b.style.gridColumnStart=String((parse(key).getDay()+6)%7+1);
     b.type='button';b.dataset.ramadan=key;b.textContent=String(i+1);
     small.textContent=format(key,{day:'numeric',month:'short'});b.append(document.createElement('span'),small);
     b.dataset.title=`${i+1} Ramazan · ${format(key,{dateStyle:'full'})}`;
     if(key===now)b.setAttribute('aria-current','date');
     b.onclick=()=>showDay(b);grid.append(b);
   });
   showDay(grid.querySelector('[aria-current]')||grid.firstElementChild);
 }
 select.onchange=renderSeason;
 panel.ontoggle=()=>{if(panel.open)renderSeason();else request++;};
 $('retry').onclick=()=>showDay(current);
 return {updateMarks,refreshLocation(){if(panel.open&&current)showDay(current);}};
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
 const $=id=>document.getElementById('fasting-'+id);let selected=dateKey(new Date()),month=parse(selected),records={},broken=false;
 setupGuide($);
 const message=text=>$('message').textContent=text;
 function read(){try{const v=JSON.parse(localStorage.getItem(KEY)||'{}');if(!v||typeof v!=='object'||Array.isArray(v))throw Error();for(const [k,r]of Object.entries(v)){parse(k);if(!r||!Object.hasOwn(types,r.type)||!Object.hasOwn(states,r.status)||typeof r.note!=='string'||r.note.length>300)throw Error();}records=v;broken=false;}catch{broken=true;message('Kayıtlar okunamadı. Mevcut verilerinizin üzerine yazılmadı.');}}
 function editor(){const r=records[selected];$('date-title').textContent=parse(selected).toLocaleDateString('tr-TR',{day:'numeric',month:'long',year:'numeric'});$('type').value=r?.type||'ramadan';$('status').value=r?.status||(selected>dateKey(new Date())?'planned':'completed');$('note').value=r?.note||'';$('delete').hidden=!r;}
 function render(){
 ramadan?.updateMarks();
 $('month-title').textContent=month.toLocaleDateString('tr-TR',{month:'long',year:'numeric'});const y=month.getFullYear(),m=month.getMonth(),prefix=dateKey(new Date(y,m,1,12)).slice(0,7);$('days').replaceChildren();
 for(let i=0;i<(new Date(y,m,1).getDay()+6)%7;i++)$('days').append(document.createElement('span'));
 for(let d=1;d<=new Date(y,m+1,0).getDate();d++){const k=dateKey(new Date(y,m,d,12)),r=records[k],b=document.createElement('button');b.type='button';b.textContent=String(d)+(r?' '+marks[r.status]:'');b.dataset.date=k;b.setAttribute('aria-label',`${d} ${$('month-title').textContent}${r?', '+types[r.type]+', '+states[r.status]:''}`);b.setAttribute('aria-pressed',String(k===selected));if(k===dateKey(new Date()))b.setAttribute('aria-current','date');b.addEventListener('click',()=>{selected=k;message('');render();editor();});$('days').append(b);}
 const entries=Object.entries(records).filter(([k])=>k.startsWith(prefix)).sort(([a],[b])=>a.localeCompare(b));const count=s=>entries.filter(([,r])=>r.status===s).length;
 $('summary').textContent=`${count('completed')} gün tutuldu · ${count('planned')} gün planlandı · ${count('missed')} gün tutulmadı`;
 $('history').replaceChildren();if(!entries.length)$('history').textContent='Bu ay için henüz kayıt yok.';
 for(const [k,r]of entries){const b=document.createElement('button');b.type='button';b.className='fasting-record';b.textContent=`${parse(k).toLocaleDateString('tr-TR',{day:'numeric',month:'long'})} · ${types[r.type]} · ${states[r.status]}${r.note?' — '+r.note:''}`;b.onclick=()=>{selected=k;render();editor();$('date-title').scrollIntoView({block:'center',behavior:'smooth'});};$('history').append(b);}
 }
 const ramadan=setupRamadan($,window.NurRamadanCalendar,key=>records[key],save);
 const refreshLocation=ramadan?.refreshLocation;
 function refresh(){read();render();editor();refreshLocation?.();}window.NurFasting={refresh,refreshLocation};
 for(const [id,n]of [['prev',-1],['next',1]])$(id).onclick=()=>{month=new Date(month.getFullYear(),month.getMonth()+n,1,12);render();};
 $('today').onclick=()=>{selected=dateKey(new Date());month=parse(selected);render();editor();};
 function save(remove=false,key=selected,quickStatus){
   read();
   const error=text=>{message(text);if(quickStatus)$('check-state').textContent=text;};
   if(broken)return error('Kayıtlar okunamadı. Mevcut verilerinizin üzerine yazılmadı.');
   const status=quickStatus||$('status').value;
   const now=quickStatus?window.NurRamadanCalendar.prayerToday():new Date();
   if(!remove&&key>dateKey(now)&&status!=='planned')return error('Gelecek bir gün için yalnızca oruç planlayabilirsiniz.');
   const next={...records};
   if(remove)delete next[key];
   else if(quickStatus)next[key]={type:'ramadan',note:'',...records[key],status};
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
