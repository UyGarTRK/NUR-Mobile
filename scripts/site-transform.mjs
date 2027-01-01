// Web-only adaptations. The canonical Android HTML is never modified.
export function prepareSite(html) {
  html=html.replace(/<!-- mobile-text-policy -->[\s\S]*?<!-- \/mobile-text-policy -->/,"");
  function replaceOnce(before, after) {
    if (!html.includes(before)) throw new Error('Web uyarlama noktası bulunamadı: '+before);
    html=html.replace(before, after);
  }
  if(!html.includes("frame-src 'self'"))replaceOnce("frame-src 'none'", "frame-src 'self'");
  replaceOnce('const top=target==="home"?0:Math.max(0,window.scrollY+element.getBoundingClientRect().top);window.scrollTo({top,behavior});', "window.scrollTo({top:0,behavior:'instant'});");
  replaceOnce("window.scrollTo({top:Math.max(0,window.scrollY+heading.getBoundingClientRect().top),behavior:'auto'});", "window.scrollTo({top:0,behavior:'instant'});");
  // Web reading stays in the document flow; keep the original controls and handlers.
  replaceOnce("const quranActionBar=readerSurface.querySelector('.quran-action-bar');", "const quranActionBar=readerSurface.querySelector('.quran-action-bar');readerSurface.prepend(quranActionBar);");
  replaceOnce('previousScroll=reader.scrollTop,source=', 'previousScroll=window.scrollY,source=');
  replaceOnce('reader.scrollTop=preserveScroll?previousScroll:0;', `requestAnimationFrame(()=>window.scrollTo({top:preserveScroll?previousScroll:0,behavior:'instant'}));`);
  replaceOnce('initializeStoryViewer();', `initializeStoryViewer();
      const mapMonths=new Map(),mapQueue=[];let mapActive=0;
      function mapRun(){while(mapActive<4&&mapQueue.length){mapActive++;const work=mapQueue.shift();work().finally(()=>{mapActive--;mapRun();});}}
      const mapDate=()=>prayerDateKey(prayerToday());
      const mapLocation=(province,district)=>({type:'manual',province,district:district||province});
      function mapMonth(province,district){const today=prayerToday(),key=mapDate()+'|'+province+'|'+district;
        if(!mapMonths.has(key)){const promise=new Promise((resolve,reject)=>{mapQueue.push(async()=>{try{const days=await fetchPrayerMonthData(mapLocation(province,district),today.getFullYear(),today.getMonth()+1);resolve(days.filter(day=>validPrayerSchedule(day.schedule)));}catch(e){mapMonths.delete(key);reject(e);}});mapRun();});mapMonths.set(key,promise);}return mapMonths.get(key);}
      window.NurSitePrayerMap={current:parseSavedLocation,today:mapDate,month:mapMonth,
        async select(province,district){const request=++prayerRequestId,days=await mapMonth(province,district);if(request!==prayerRequestId)return false;const day=days.find(d=>d.date===mapDate());if(!day)throw new Error('Bugünün vakitleri alınamadı; mevcut konum korundu.');const timings=Object.fromEntries(day.schedule.map(p=>[p.key,p.time]));const date=mapDate().split('-').reverse().join('-');applyPrayerResponse({data:{timings,date:{gregorian:{date}}}},mapLocation(province,district));return true;}};`);
  replaceOnce('function showPage(page,key=page,{deferSurahs=false}={}) {', 'function showPage(page,key=page,{deferSurahs=false}={}) {\n        if(page==="settings"){page="home";key="home";}');
  replaceOnce('if(!initialLocation){onboarding.hidden=false;document.body.style.overflow="hidden";}', 'if(!initialLocation){onboarding.hidden=true;}');
  replaceOnce('if(leavingHome)floatNextPrayerCard();currentPage=target;', 'currentPage=target;window.dispatchEvent(new CustomEvent("nur-site-page",{detail:target}));');
  // Exclude hidden settings from the assistant's searchable page catalog.
  replaceOnce('function renderQuranAyah(){','function renderQuranAyah(){\n      window.nurSiteAyahRefresh?.();window.nurSiteNextSurahRefresh?.();');
  replaceOnce('initializeStoryViewer();', `initializeStoryViewer();
      window.nurSiteAyahRefresh=window.NurSitePager(readerSurface.querySelector('.quran-swipe-hint'),'site-ayah-pager','Ayet',changeQuranAyah,()=>[!!quranAyahs&&quranAyahIndex>0,!!quranAyahs&&quranAyahIndex<quranAyahs.arabic.length-1]);
      const nextSurahButton=document.createElement('button');nextSurahButton.type='button';nextSurahButton.id='site-next-surah';nextSurahButton.className='quran-inline-back';nextSurahButton.hidden=true;document.getElementById('site-ayah-pager').after(nextSurahButton);
      function siteNextSurah(){const sorted=orderedQuranSurahs(),index=sorted.findIndex(s=>s.number===quranSelectedSurah?.number);return index<0?null:sorted[index+1];}
      window.nurSiteNextSurahRefresh=()=>{const next=siteNextSurah();nextSurahButton.hidden=!(quranAyahs&&quranAyahIndex===quranAyahs.arabic.length-1&&next);nextSurahButton.textContent=next?'Sonraki sûreye geç: '+next.turkishName+' →':'';};
      nextSurahButton.addEventListener('click',async()=>{const next=siteNextSurah();if(!next||nextSurahButton.disabled)return;nextSurahButton.disabled=true;try{openQuranIntro(next,{preserveLibraryScroll:true});await startQuranReading();}finally{nextSurahButton.disabled=false;window.nurSiteNextSurahRefresh();}});
      window.NurSitePager(document.getElementById('story-stage'),'site-story-pager','Hikâye içeriği',changeStorySlide,null,'append');
      window.NurSitePager(document.getElementById('site-story-pager'),'site-story-group-pager','Hikâye grubu',direction=>{if(storyTransitioning||storySharing)return;const target=storyIndex+direction;if(target>=0&&target<STORY_GROUPS.length)switchStoryGroup(target,false,true);},null);
      document.getElementById('site-story-group-pager').prepend(Object.assign(document.createElement('span'),{textContent:'Hikâye grubu'}));`);
  replaceOnce("homeCard.addEventListener('pointerdown',event=>{", `const homePager=document.createElement('div');homePager.className='site-agenda-wrap';homeCard.before(homePager);homePager.append(homeCard);
 window.NurSitePager(homePager,'site-agenda-pager','Haber',shiftHome,()=>[homeItems.length>1,homeItems.length>1],'append');
 homeCard.addEventListener('pointerdown',event=>{`);
  // The feed may acquire more items after its initial render.
  replaceOnce("homeCard.setAttribute('aria-label',item?", "document.querySelectorAll('#site-agenda-pager button').forEach(button=>button.disabled=homeItems.length<2);homeCard.setAttribute('aria-label',item?");
  replaceOnce('Object.entries(pages).map(([key,element])', 'Object.entries(pages).filter(([key])=>key!=="settings").map(([key,element])');
  html=html.replace('Ana Sayfa, Ekstra, Ayarlar ve Düzenle sabittir.','Ana Sayfa, Ekstra ve Düzenle sabittir.');
  html=html.replace('Bu seçim yalnızca ilk açılışta sorulur. Daha sonra Ayarlar bölümünden manuel olarak değiştirebilirsiniz.','Konumunuzu seçin. Daha sonra ana ekrandaki konum adına dokunarak değiştirebilirsiniz.');
  html=html.replaceAll('Konum hazırlanıyor…','Konum seçilmedi').replaceAll('İlk konum seçiminizi yapın.','Namaz vakitleri için dilerseniz konum seçebilirsiniz.').replaceAll('Konum bekleniyor','Konumla birlikte hava durumu gösterilir');
  replaceOnce("if(!document.getElementById('nur-site-style'))installPrayerPull(home);","installPrayerPull(home);");
  // Avoid ten concurrent archive requests. Reuse complete texts and fetch older entries on demand.
  replaceOnce('remote=await Promise.all(remote.slice(0,10).map(completeRemoteSermon));',`
    remote=normalizeSermons(remote).slice(0,10).map(item=>{
      const prior=sermonArchive.find(old=>old.date===item.date&&old.link===item.link&&old.title===item.title);
      return prior?.text?.length>900&&!(item.text?.length>900)?{...item,text:prior.text}:item;
    });
    if(remote.length)remote[0]=await completeRemoteSermon(remote[0]);`);
  replaceOnce('function openSermonReader(item){',`
    let activeSermon=null;
    function openSermonReader(item){
      activeSermon=item;
      if(item.link&&!(item.text?.length>900)){
        completeRemoteSermon(item).then(full=>{
          if(!(full.text?.length>900))return;
          item.text=full.text;
          if(activeSermon===item)document.getElementById('sermon-full-text').innerHTML=sermonTextHtml(full.text);
        });
      }`);
  const sections=[['home','Ana Sayfa'],['quran','Kur’an'],['prophets','Peygamberler Tarihi'],['ilmihal','İlmihal'],['education','Eğitim'],['religious-agenda','Dini Gündem'],['qibla','Kıble'],['sermon','Cuma Hutbesi'],['dhikr','Zikirmatik'],['hijri','Hicri Takvim'],['religious-days','Dini Günler'],['siyer','Siyer'],['duas','Dualar'],['hadiths','Hadisler'],['islam-history','İslam Tarihi'],['mufassirs','İslam Müfessirleri'],['tasbihat','Tesbihat'],['esma','Esmâ-i Hüsnâ'],['ramadan','Ramazan'],['fasting','Oruç Takibi'],['history-today','İslam Tarihinde Bugün']];
  html=html.replace(/(<body\b[^>]*>)/i,`$1<header class="site-header"><div class="site-header-inner"><a class="site-brand" href="#home" aria-label="Salât Ana Sayfa">Salât<span>UyGar Medya</span></a><nav class="site-primary" aria-label="Ana gezinme">${sections.map(([id,name])=>`<a href="#${id}">${name}</a>`).join('')}</nav><details class="site-discover"><summary aria-label="Diğer bölümler"><span>Diğer</span><span class="site-chevron" aria-hidden="true">⌄</span></summary><nav aria-label="Tüm bölümler">${sections.map(([id,name])=>`<a href="#${id}">${name}</a>`).join('')}</nav></details></div></header>`);
  html=html.replace('</body>','<footer class="site-footer"><a href="#home">Salât</a><p>UyGar Medya · Namaz, Kur’an ve İbadet Rehberi</p><a href="#prophets">Peygamberler Tarihi</a> · <a href="#ilmihal">İlmihal</a></footer></body>');
  return html.replace('</head>', `<meta name="description" content="Salât · UyGar Medya. Namaz vakitleri, Kur’an ve meal, Peygamberler Tarihi, İlmihal ve kaynaklı dinî içerikler.">
<style id="nur-site-style">#settings-page,[data-menu-id="settings"],[data-nav="settings"],[data-home-widget="settings"]{display:none!important}</style>
<link rel="stylesheet" href="assets/site-layout.css">
<script src="assets/site-runtime.js"></script></head>`);
}


