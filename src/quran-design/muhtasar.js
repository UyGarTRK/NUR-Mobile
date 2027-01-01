(()=>{
 const entry=document.getElementById('quran-choose-tafsir');
 const dialog=document.createElement('dialog');
 dialog.id='muhtasar';
 dialog.setAttribute('aria-labelledby','mt-title');
 dialog.innerHTML=`<style>
 #muhtasar{padding:0 1rem 1rem;box-sizing:border-box;width:min(100%,530px);max-width:100%;height:100%;max-height:100%;margin:auto;border:0;color:#10253f;background:#fbf7ed;overscroll-behavior:contain}
 #muhtasar::backdrop{background:#07192da8}
 body:has(#muhtasar[open]){overflow:hidden}
 #muhtasar .mt-row{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr);gap:.65rem}
 #muhtasar nav{display:flex;justify-content:space-between;gap:.5rem;margin-top:1rem}
 #muhtasar nav button{font:inherit;font-size:.8rem;font-weight:700;padding:.7rem;border:1px solid #dbc187;border-radius:.75rem;background:#fffaf0;color:#173754;min-height:44px}
 #muhtasar nav button:disabled{opacity:.4}
 #muhtasar [lang=ar]{font-size:1.65rem;line-height:2;overflow-wrap:anywhere}
 </style>
 <header class="quran-tafsir-header"><button class="quran-tafsir-back" aria-label="Geri">←</button>
 <div class="quran-tafsir-title"><span>AYET TEFSİRİ</span><h3 id="mt-title">Muhtasar Tefsiri</h3></div>
 <span class="quran-tafsir-header-mark"><img alt="" width="25" src="mufassir-design/book-quill.svg"></span></header>
 <p role="status"></p>
 <main hidden>
 <div class="mt-row quran-tafsir-source-card"><label><span>SÛRE</span><select id="mt-s"></select></label><label><span>AYET</span><select id="mt-a"></select></label></div>
 <article class="quran-tafsir-content"><p class="quran-topic-reading-arabic" dir="rtl" lang="ar"></p></article>
 <div class="quran-tafsir-meal"><span></span><p></p></div>
 <article class="quran-tafsir-content"><div class="quran-tafsir-content-heading"><strong></strong></div><p class="quran-tafsir-text" translate="no"></p></article>
 <nav><button id="mt-prev">← Önceki ayet</button><button id="mt-next">Sonraki ayet →</button></nav>
 <p class="quran-tafsir-source-note"><span></span> · <a target="_blank" rel="noopener noreferrer">QuranEnc.com ↗</a></p>
 </main>`;
 document.body.append(dialog);
 const el=q=>dialog.querySelector(q),s=el('#mt-s'),a=el('#mt-a'),status=el('[role=status]');
 let book,request=0;
 function language(){
   entry.disabled=SalatUI.language!=='tr';
   entry.querySelector('small').textContent=entry.disabled?'Coming soon':'Muhtasar Tefsiri';
   if(entry.disabled&&dialog.open)dialog.close();
 }
 language();window.addEventListener('salat-language-change',language);
 el('button').onclick=()=>dialog.close();
 dialog.onclose=()=>request++;
 function chapter(n,v){
   s.value=n;
   a.replaceChildren(...book.chapters[n-1].verses.map((_,i)=>new Option(i+1,i+1)));
   a.value=v;render();
 }
 async function render(){
   const token=++request,n=+s.value,v=+a.value,c=book.chapters[n-1];
   const [ar,body,note]=c.verses[v-1];
   el('[lang=ar]').textContent=ar;
   el('strong').textContent=c.name+' · '+v+'. ayet tefsiri';
   el('.quran-tafsir-text').textContent=body+(note?'\n\n'+note:'');
   el('.quran-tafsir-source-note span').textContent=book.publisher+' · v'+book.version;
   el('a').href=book.source+n;
   el('#mt-prev').disabled=n===1&&v===1;
   el('#mt-next').disabled=n===114&&v===c.verses.length;
   dialog.scrollTop=0;
   const source=quranSource(),meal=el('.quran-tafsir-meal p');
   el('.quran-tafsir-meal span').textContent=quranSources[source]||'Meâl';
   meal.textContent='Meâl yükleniyor…';
   try{
     if(!quranSources[source]||!source.startsWith('tr.'))throw Error();
     if(quranSelectedSurah?.number===n&&quranAyahs?.translations?.[source]?.[v-1]?.text){
       meal.textContent=quranAyahs.translations[source][v-1].text;
       return;
     }
     const item=await loadQuranTopicAyah({surahNumber:n,ayahNumber:v},source);
     if(token===request)meal.textContent=item.translation;
   }catch{if(token===request)meal.textContent='Seçili meâl şu anda alınamadı.'}
 }
 s.onchange=()=>chapter(+s.value,1);
 a.onchange=render;
 el('#mt-prev').onclick=()=>+a.value===1?chapter(+s.value-1,book.chapters[+s.value-2].verses.length):(a.selectedIndex--,render());
 el('#mt-next').onclick=()=>+a.value===a.length?chapter(+s.value+1,1):(a.selectedIndex++,render());
 window.openMuhtasar=async(n=1,v=1)=>{
   if(SalatUI.language!=='tr')return;
   const token=++request;
   dialog.showModal();el('main').hidden=true;status.textContent='Tefsir açılıyor…';
   try{
     if(!book){
       const data=await (await fetch('quran-design/muhtasar.json')).json();
       if(token!==request)return;
       if(data.chapters.length!==114)throw Error();
       book=data;s.replaceChildren(...book.chapters.map((c,i)=>new Option((i+1)+'. '+c.name,i+1)));
     }
     if(!book.chapters[n-1]?.verses[v-1])throw Error();
     status.textContent='';el('main').hidden=false;chapter(n,v);
   }catch{status.textContent='Tefsir açılamadı. Lütfen tekrar deneyin.'}
 };
 entry.onclick=()=>window.openMuhtasar();
})();
