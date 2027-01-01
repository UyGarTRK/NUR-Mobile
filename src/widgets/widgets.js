import {mergeWidgetCounts} from './widget-state.mjs';
const native=window.Capacitor?.isNativePlatform?.();
const titles=['Sıradaki Vakit','Günün Vakitleri','Günün Ayeti','Zikirmatik','Kaldığın Yerden'];
const read=(key,fallback=null)=>{try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}};
const owner=()=>localStorage.getItem('nurAccountOwnerV2')||'guest';
let plugin,busy=false,timer,ready=false;
const status=text=>{const e=document.getElementById('nur-widget-status');if(e)e.textContent=text;};
function pool(){const seen=new Set();return (window.NurAppBridge?.records().duas||[]).filter(r=>r.category==='quran'&&r.meaning&&r.meaning.length<=340).flatMap(r=>{const ref=r.source?.match(/\b(\d+)\/(\d+)/);if(!ref||seen.has(ref[0]))return [];seen.add(ref[0]);return [{text:r.meaning,reference:r.source,surah:Number(ref[1]),ayah:Number(ref[2])}];}).slice(0,100);}
async function run(){
 if(!native||!ready||busy||!window.NurAppBridge)return;busy=true;
 try{
  const who=owner(),pending=await plugin.pending({owner:who});if(owner()!==who)return;
  const result=mergeWidgetCounts(read('nurDhikrHistoryV1',[]),pending.entries,who);
  if(result.acks.length){localStorage.setItem('nurDhikrHistoryV1',JSON.stringify(result.history));const selection=read('nurDhikrSelection');const active=result.history.find(r=>r.sessionId===selection?.sessionId)||(!selection?result.history.find(r=>pending.entries.some(e=>e.selection?.sessionId===r.sessionId)):null);if(active){localStorage.setItem('nurDhikrSelection',JSON.stringify({id:active.id,title:active.title,target:active.target,sessionId:active.sessionId,startedAt:active.startedAt}));localStorage.setItem('nurDhikrCount',String(active.count));}window.NurAppBridge.refreshWidgetDhikr();await plugin.acknowledge({entries:result.acks});}
  if(owner()!==who)return;
  await plugin.snapshot({data:{owner:who,selection:read('nurDhikrSelection'),count:read('nurDhikrCount',0),bookmark:read('nurQuranBookmark'),mushaf:read('nurMushafPositionV1')},prayers:window.NUR_PRAYER_CARD_DATA,verses:pool()});
  const action=await plugin.route();if(owner()!==who)return;
  if(action.route==='tilavet')window.openSalatTilavet();
  else if(action.route==='mushaf')await window.NurMushaf.resume();
  else if(action.route==='meal')await window.NurAppBridge.navigate({page:'quran',kind:'bookmark'});
  else if(action.route==='verse'&&action.verse?.surah)await window.NurAppBridge.navigate({page:'quran',kind:'quran-verse',surah:action.verse.surah,ayah:action.verse.ayah});
  else if(action.route==='dhikr'||action.route==='home')await window.NurAppBridge.navigate({page:action.route});
 }catch(e){status('Widget kayıtları yenilenemedi. Kayıtlar saklanıyor; uygulamayı yeniden açıp deneyin.');}finally{busy=false;}
}
function schedule(){clearTimeout(timer);timer=setTimeout(run,250);}
const previews=['next','times','verse','dhikr','reading'];
function setupPersonalTabs(bar){
 if(!bar||bar.dataset.ready)return;
 bar.dataset.ready='true';
 const tabs=[...bar.querySelectorAll('[role="tab"]')];
 function choose(tab){
  for(const item of tabs){
   const selected=item===tab;
   item.setAttribute('aria-selected',String(selected));
   item.tabIndex=selected?0:-1;
   document.getElementById(item.getAttribute('aria-controls')).hidden=!selected;
  }
 }
 tabs.forEach((tab,i)=>{
  tab.addEventListener('click',()=>choose(tab));
  tab.addEventListener('keydown',e=>{
   const next={Home:0,End:tabs.length-1,ArrowRight:(i+1)%tabs.length,ArrowLeft:(i+tabs.length-1)%tabs.length}[e.key];
   if(next===undefined)return;
   e.preventDefault();choose(tabs[next]);tabs[next].focus();
  });
 });
}
function init(){
 document.querySelectorAll('#settings-page .personal-tabs').forEach(setupPersonalTabs);
 const holder=document.getElementById('nur-widget-buttons');if(holder&&!holder.children.length)titles.forEach((title,kind)=>{const button=document.createElement('button');button.type='button';button.className='action-btn';
 const size=kind===2||kind===3?'2×2':'4×2';
 const image=document.createElement('img');
 image.alt='';image.src='widgets/nur_widget_preview_'+previews[kind]+'.png';
 const label=document.createElement('strong'),dimensions=document.createElement('small');
 label.textContent=title;dimensions.textContent=size;
 button.append(image,label,dimensions);
 button.setAttribute('aria-label',title+' · '+size+' · Ana ekrana ekle');
 button.disabled=!native;button.onclick=async()=>{try{await run();const r=await plugin.pin({kind});status(r.supported?'Telefonun açtığı ekleme penceresinden onaylayın.':'Ana ekrana uzun basın → Widget’lar → Salât bölümünden seçin.');}catch{status('Ana ekrana uzun basın → Widget’lar → Salât bölümünden ekleyebilirsiniz.');}};holder.append(button);});
 if(!native){status('Ana ekran widget’ları Android uygulamasında kullanılabilir.');return;}
 if(ready)return;const register=window.capacitorExports?.registerPlugin||window.Capacitor?.registerPlugin;plugin=register?register('NurWidgets'):window.Capacitor.Plugins.NurWidgets;ready=true;
 const set=Storage.prototype.setItem,remove=Storage.prototype.removeItem;const relevant=k=>['nurDhikrCount','nurDhikrSelection','nurDhikrHistoryV1','nurQuranBookmark','nurMushafPositionV1','nurAccountOwnerV2'].includes(k);
 Storage.prototype.setItem=function(k,v){set.call(this,k,v);if(this===localStorage&&relevant(k))schedule();};Storage.prototype.removeItem=function(k){remove.call(this,k);if(this===localStorage&&relevant(k))schedule();};
 window.addEventListener('nur-prayer-card-data',schedule);window.addEventListener('nur-widget-account-changed',schedule);document.addEventListener('visibilitychange',()=>{if(!document.hidden)schedule();});window.capacitorApp?.App?.addListener('appStateChange',({isActive})=>{if(isActive)schedule();});setInterval(()=>{if(!document.hidden)run();},5000);run();
}
window.addEventListener('nur-app-ready',init);if(window.NurAppBridge)init();
