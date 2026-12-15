/* Explicit, complete-edition downloads. No automatic meal downloads. */
(()=>{'use strict';
const msg=(tr,en)=>window.SalatUI.language==='en'?en:tr;
const allowed=id=>id==='quran-simple'||sources().some(s=>s.id===id);
const API='https://api.alquran.cloud/v1/',CHAPTERS='https://api.quran.com/api/v4/chapters?language=tr';
let dbPromise,busy=false,controller,ui,dialog,selectedOffer,activeId=null;
function db(){return dbPromise??=new Promise((resolve,reject)=>{const r=indexedDB.open('nur-quran-offline',1);r.onupgradeneeded=()=>r.result.createObjectStore('data');r.onsuccess=()=>resolve(r.result);r.onerror=()=>{dbPromise=null;reject(r.error);};});}
async function get(key){const d=await db();return new Promise((resolve,reject)=>{const r=d.transaction('data').objectStore('data').get(key);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});}
async function commit(entries){const d=await db();return new Promise((resolve,reject)=>{const t=d.transaction('data','readwrite');for(const [key,value] of entries)t.objectStore('data').put(value,key);t.oncomplete=resolve;t.onabort=()=>reject(t.error||Error('Kayıt başarısız'));t.onerror=()=>{};});}
const response=data=>new Response(JSON.stringify(data),{headers:{'Content-Type':'application/json'}});
async function resolve(url,network){
 if(url.href!==CHAPTERS&&url.hostname!=='api.alquran.cloud')return null;
 try{await db();}catch{return null;}
 try{
  if(url.href===CHAPTERS){const v=await get('chapters');return v?response(v):null;}
  if(url.hostname!=='api.alquran.cloud')return null;
  if(url.pathname==='/v1/surah'){const v=await get('surahs');return v?response(v):null;}
  const m=url.pathname.match(/^\/v1\/(surah|ayah)\/(\d+)(?::(\d+))?\/editions\/(.+)$/);if(!m)return null;
  const ids=decodeURIComponent(m[4]).split(',');if(!ids.every(allowed))throw Error('Invalid edition');const stored=await Promise.all(ids.map(get));if(!stored.some(Boolean))return null;
  const data=await Promise.all(ids.map(async(id,i)=>{if(stored[i]){const s=stored[i].data.surahs.find(s=>s.number===Number(m[2]));if(!s)throw Error('Sûre bulunamadı');if(m[1]==='surah')return {...s,edition:stored[i].data.edition};const ayah=s.ayahs.find(a=>a.numberInSurah===Number(m[3]));if(!ayah)throw Error('Âyet bulunamadı');return {...ayah,surah:{...s,ayahs:undefined},edition:stored[i].data.edition};}const r=await network(API+m[1]+'/'+m[2]+(m[3]?':'+m[3]:'')+'/'+encodeURIComponent(id));if(!r.ok)throw Error('Kaynak alınamadı');return (await r.json()).data;}));return response({code:200,status:'OK',data});
 }catch(e){if(url.hostname==='api.alquran.cloud'&&url.pathname.includes('/editions/'))throw e;return null;}
}
function validate(payload,id){const d=payload?.data;if((id!=='quran-simple'&&d?.edition?.language&&d.edition.language!==SalatUI.language)||d?.edition?.identifier!==id||d.surahs?.length!==114)throw Error('Eksik meal');let count=0;d.surahs.forEach((s,i)=>{if(s.number!==i+1||!s.ayahs?.length||(s.numberOfAyahs!==undefined&&s.ayahs.length!==s.numberOfAyahs))throw Error('Eksik sûre');s.ayahs.forEach((a,j)=>{if(a.numberInSurah!==j+1||typeof a.text!=='string'||!a.text.trim())throw Error('Eksik âyet');});s.numberOfAyahs=s.ayahs.length;count+=s.ayahs.length;});if(count!==6236)throw Error('Eksik âyetler');}
async function fetchJson(url){const timer=setTimeout(()=>controller.abort(),120000);try{const r=await fetch(url,{signal:controller.signal,credentials:'omit'});if(!r.ok)throw Error('İndirme başarısız');return await r.json();}finally{clearTimeout(timer);}}
function sources(){return [...document.querySelector('#quran-translation-select').options].map(o=>({id:o.value,name:o.text}));}
function status(text){ui.querySelector('[role=status]').textContent=text;}
async function refresh(){if(!ui)return;const select=document.getElementById('quran-translation-select');ui.querySelector('[data-selected-name]').textContent=select.selectedOptions[0]?.text||'Meal seçin';for(const b of ui.querySelectorAll('[data-download]')){let ready=false;try{ready=!!(await get(b.dataset.download));}catch{}const row=b.closest('.quran-meal-row'),active=busy&&activeId===b.dataset.download;row.querySelector('input').checked=select.value===b.dataset.download;b.textContent=ready?msg('İndirildi','Downloaded'):msg('İndir','Download');b.disabled=busy||ready;b.hidden=ready||active;const remove=b.nextElementSibling;remove.hidden=!ready;remove.disabled=busy;row.querySelector('[data-row-cancel]').hidden=!active;row.querySelector('small').textContent=active?msg('İndiriliyor…','Downloading…'):ready?msg('✓ Çevrimdışı hazır','✓ Available offline')+(select.value===b.dataset.download?msg(' · Seçili',' · Selected'):''):select.value===b.dataset.download?msg('Seçili','Selected'):'';row.querySelector('progress').hidden=!active;}ui.querySelector('[data-all]').disabled=busy;ui.querySelector('[data-cancel]').hidden=!busy;}
async function download(ids){if(busy||!ids.length||!ids.every(allowed))return;const panel=ui;busy=true;activeId=ids[0]||null;controller=new AbortController();let completed=0;await refresh();try{
 const shared=[];let arabic=await get('quran-simple');if(!arabic){status(msg('Arapça metin indiriliyor…','Downloading Arabic text…'));arabic=await fetchJson(API+'quran/quran-simple');validate(arabic,'quran-simple');shared.push(['quran-simple',arabic]);}
 if(!await get('surahs')){const data=arabic.data.surahs.map(({ayahs,...s})=>s);shared.push(['surahs',{code:200,data}]);}
 if(!await get('chapters')){status(msg('Sûre bilgileri indiriliyor…','Downloading chapter details…'));const c=await fetchJson(CHAPTERS);if(c.chapters?.length!==114||c.chapters.some((x,i)=>x.id!==i+1||!Number.isInteger(x.revelation_order)))throw Error('Eksik sûre bilgisi');shared.push(['chapters',c]);}
 for(const id of ids){if(controller.signal.aborted||!allowed(id))return;activeId=id;await refresh();if(await get(id)){completed++;continue;}status(`${sources().find(s=>s.id===id).name}${msg(' indiriliyor…',' downloading…')} (${completed+1}/${ids.length})`);const data=await fetchJson(API+'quran/'+encodeURIComponent(id));validate(data,id);if(data.data.surahs.some((s,i)=>s.ayahs.length!==arabic.data.surahs[i].ayahs.length))throw Error('Âyet sayıları uyuşmuyor');if(controller.signal.aborted)throw Error('İptal');await commit([...shared,[id,data]]);shared.length=0;completed++;}
 status(msg('İndirme tamamlandı. İndirilen mealler ve Arapça metin çevrimdışı okunabilir.','Download complete. The Arabic text and downloaded translations are available offline.'));
 }catch(e){if(panel!==ui)return;status(SalatUI.language==='en'?(controller.signal.aborted?'Download stopped. Completed downloads are saved.':'Download failed. Check your connection and available space. Completed downloads are saved.'):controller.signal.aborted?'İndirme durduruldu. Tamamlanan mealler korunuyor; kalanları yeniden indirebilirsiniz.':'İndirme tamamlanamadı. Bağlantınızı ve cihazın boş alanını kontrol edip yeniden deneyin. Tamamlanan mealler korunuyor.');}finally{busy=false;activeId=null;await refresh();}}
function offer(id){if(!allowed(id)||id==='quran-simple')return;selectedOffer=id;dialog.querySelector('p').textContent=SalatUI.language==='en'?'Download this translation and the Arabic text for offline reading? This uses data and device storage. Other translations will not be downloaded.':'Seçtiğiniz meâli ve Arapça metni indirerek internet olmadan okuyabilirsiniz. İndirme internet ve depolama alanı kullanır. Diğer mealler otomatik indirilmez.';dialog.querySelector('[data-offer-source]').textContent=sources().find(s=>s.id===id)?.name||'Seçtiğiniz meal';if(!dialog.open)dialog.showModal();}
async function visit(callback){
 const ids=[...sources().map(s=>s.id),'quran-simple'];
 for(const id of ids){
  const stored=await get(id);
  if(!allowed(id))return;if(!stored?.data?.surahs)continue;
  for(const s of stored.data.surahs)for(const a of s.ayahs)callback(id,s.number,a.numberInSurah,a.text);
 }
}
window.NurQuranOffline={resolve,offer,refresh,visit};
function build(){
 const select=document.getElementById('quran-translation-select');if(!select)return;
 ui=document.createElement('details');ui.id='quran-offline-downloads';ui.innerHTML=`<summary><svg class="quran-meal-symbol" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M12 5C8 2 3 3 2 4v16c3-2 7-2 10 0 3-2 7-2 10 0V4c-3-2-7-1-10 1Zm0 0v15"/></svg><span class="quran-meal-summary-copy"><small>MEAL KAYNAĞI</small><strong data-selected-name></strong></span><span class="quran-meal-chevron" aria-hidden="true">⌄</span></summary><div class="quran-meal-panel"><h3>Meal seçimi ve çevrimdışı okuma</h3><p>Meali seçin; indirmek isteğe bağlıdır.</p><div data-list role="radiogroup" aria-label="Meal kaynağı"></div><button type="button" class="quran-primary-btn" data-all>↓ Tüm mealleri indir</button><button type="button" class="quran-secondary-btn" data-cancel hidden>İndirmeyi durdur</button><p>Yalnızca seçerek indirdiğiniz mealler cihazınızda saklanır. Tefsir ve dış kaynaklar internet gerektirir.</p><p role="status" aria-live="polite"></p></div>`;
 for(const source of sources()){
 const row=document.createElement('div');row.className='quran-meal-row';const label=document.createElement('label');label.className='quran-meal-choice';const radio=document.createElement('input');radio.type='radio';radio.name='nur-meal-source';radio.value=source.id;radio.onchange=()=>{select.value=source.id;select.dispatchEvent(new Event('change',{bubbles:true}));refresh();};const name=document.createElement('span');name.textContent=source.name;label.append(radio,name);
 const actions=document.createElement('div');actions.className='quran-meal-actions';const b=document.createElement('button');b.type='button';b.className='quran-secondary-btn';b.dataset.download=source.id;b.textContent=msg('İndir','Download');b.setAttribute('aria-label',msg(source.name+' indir','Download '+source.name));b.onclick=()=>download([source.id]);
 const remove=document.createElement('button');remove.type='button';remove.className='quran-secondary-btn';remove.textContent=msg('Kaldır','Remove');remove.setAttribute('aria-label',msg(source.name+' çevrimdışı kopyasını kaldır','Remove offline copy of '+source.name));remove.hidden=true;remove.onclick=async()=>{if(busy)return;try{const d=await db();await new Promise((res,rej)=>{const t=d.transaction('data','readwrite');t.objectStore('data').delete(source.id);t.oncomplete=res;t.onabort=()=>rej(t.error);});status(msg('Bu mealin çevrimdışı kopyası kaldırıldı.','Offline copy removed.'));await refresh();}catch{status(msg('Kopya kaldırılamadı. Yeniden deneyin.','Could not remove the copy. Try again.'));}};
 const cancel=document.createElement('button');cancel.type='button';cancel.className='quran-secondary-btn';cancel.dataset.rowCancel='';cancel.textContent=msg('Durdur','Stop');cancel.hidden=true;cancel.onclick=()=>controller?.abort();actions.append(b,remove,cancel);const state=document.createElement('small');const progress=document.createElement('progress');progress.hidden=true;progress.setAttribute('aria-label',msg(source.name+' indiriliyor','Downloading '+source.name));row.append(label,actions,state,progress);ui.querySelector('[data-list]').append(row);
 }
 select.closest('.quran-source-card').after(ui);select.addEventListener('change',refresh);ui.querySelector('[data-all]').onclick=()=>download(sources().map(s=>s.id));ui.querySelector('[data-cancel]').onclick=()=>controller?.abort();ui.addEventListener('toggle',()=>{if(ui.open)refresh();});
 dialog=document.createElement('dialog');dialog.id='quran-offline-offer';dialog.setAttribute('aria-labelledby','quran-offer-title');dialog.setAttribute('aria-describedby','quran-offer-copy');dialog.innerHTML='<img class="quran-offer-icon" src="quran-design/meal.png" alt=""><h2 id="quran-offer-title">Çevrimdışı okumak ister misiniz?</h2><p id="quran-offer-copy"></p><strong class="quran-offer-source" data-offer-source></strong><div class="quran-offer-actions"><button type="button" class="quran-secondary-btn" data-later autofocus>Şimdi değil</button><button type="button" class="quran-primary-btn" data-yes>İndir</button></div>';if(SalatUI.language==='en'){
   ui.querySelector('summary small').textContent='TRANSLATION';
   ui.querySelector('h3').textContent='Translations and offline reading';
   ui.querySelector('p').textContent='Choose a translation. Downloads are optional.';
   ui.querySelector('[data-list]').setAttribute('aria-label','Translation');
   ui.querySelector('[data-all]').textContent='↓ Download all English translations';
   ui.querySelector('[data-cancel]').textContent='Stop download';
   ui.querySelector('[data-cancel]+p').textContent='Only the translations you download are stored on this device. Commentary and external sources require internet access.';
   dialog.querySelector('h2').textContent='Read offline?';
   dialog.querySelector('[data-later]').textContent='Not now';
   dialog.querySelector('[data-yes]').textContent='Download';
 }
 document.body.append(dialog);dialog.querySelector('[data-later]').onclick=()=>dialog.close();dialog.querySelector('[data-yes]').onclick=()=>{dialog.close();ui.open=true;download([selectedOffer]);};refresh();
}
document.addEventListener('DOMContentLoaded',build);
window.addEventListener('salat-quran-editions-changed',()=>{
 controller?.abort();dialog?.close();dialog?.remove();ui?.remove();selectedOffer=null;build();
});
})();
