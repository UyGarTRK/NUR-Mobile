/* Page-exact Diyanet edition. Reading position is not a completed-hatim record. */
const base=new URL('.',import.meta.url),key='nurMushafPositionV1';
let metadata,documentPromise,pdf,renderTask,token=0,page=0,zoom=1,opened=false,previousOverflow='',returnFocus,renderedPage=null,resizeTimer,pendingSurah=null,lastWidth=0;
let fullPage=false,pageRatio=0,fullTapUntil=0;
// Fit the complete printed page in BOTH modes, preserving its aspect ratio.
const fitWidth=()=>Math.max(1,Math.floor(pageRatio?Math.min(viewport.clientWidth,viewport.clientHeight*pageRatio):viewport.clientWidth));
function placeSheet(width){sheet.style.width=width+'px';sheet.style.marginTop=Math.max(0,Math.floor((viewport.clientHeight-width/pageRatio)/2))+'px';}
function sheetInset(){return {x:Math.max(0,(viewport.clientWidth-sheet.getBoundingClientRect().width)/2),y:parseFloat(sheet.style.marginTop)||0};}
const byId=id=>document.getElementById(id);
const view=document.createElement('section');view.id='nur-mushaf';view.hidden=true;view.setAttribute('role','dialog');view.setAttribute('aria-modal','true');view.setAttribute('aria-label','Kur’an mushaf okuyucusu');
view.innerHTML=`<header class="mushaf-header"><button id="mushaf-back" type="button" aria-label="Sûre bilgisine dön">← Geri</button><div class="mushaf-surah-heading"><select id="mushaf-surah" aria-label="Sûreye hızlı geçiş" disabled><option value="">Sûreye geç</option></select><small>Diyanet mushafı</small></div><button id="mushaf-resume" type="button" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4z"/></svg>Kaldığım sayfa</button></header>
<div class="mushaf-book"><div class="mushaf-toolbar"><label>Sayfa <select id="mushaf-page" aria-label="Mushaf sayfası"></select></label><label>Cüz <select id="mushaf-juz" aria-label="Cüz seçin"></select></label><span class="mushaf-desktop-zoom"><button id="mushaf-minus" type="button" aria-label="Sayfayı küçült">−</button><button id="mushaf-plus" type="button" aria-label="Sayfayı büyüt">+</button><button id="mushaf-fit" type="button">Sığdır</button></span><button id="mushaf-full" type="button" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/></svg>Tam sayfa</button></div>
<p id="mushaf-state" class="mushaf-state" role="status" aria-live="polite"></p><button id="mushaf-retry" type="button" hidden>Yeniden dene</button>
<div id="mushaf-viewport" class="mushaf-viewport"><div id="mushaf-sheet" class="mushaf-sheet"></div></div>
</div><button id="mushaf-full-exit" type="button" hidden aria-label="Tam sayfa okumadan çık">✕</button><p class="mushaf-source">Diyanet İşleri Başkanlığı · Yayın No: 949 · 2018</p>
<nav class="mushaf-nav" aria-label="Mushaf sayfaları"><button id="mushaf-previous" type="button">← Önceki</button><output id="mushaf-position"></output><button id="mushaf-next" type="button">Sonraki →</button></nav>`;
document.body.append(view);
const ui=window.SalatUI;
const english=()=>ui.language==='en';
ui.bindControls(view);
window.addEventListener('salat-language-change',()=>{
 if(meal.open)meal.close();
 byId('mushaf-page').options[0].textContent=english()?'Al-Fatihah':'Fâtiha';
 if(metadata)updateNames();
 if(opened){byId('mushaf-position').textContent=label(page);updateMark();}
});
function updateNames(){
 const names=JSON.parse(document.getElementById('nur-surah-about').textContent).surahs;
 const select=byId('mushaf-surah');
 for(let n=1;n<=114;n++){
  const title=english()?window.salatSurahName?.(n)||String(n):names[String(n)].name;
  if(select.options[n])select.options[n].textContent=n+'. '+title;
  else select.add(new Option(n+'. '+title,String(n)));
 }
}
function saved(){try{const v=JSON.parse(localStorage.getItem(key));return v?.edition===(metadata?.edition||'diyanet-949-2018-v1')&&Number.isInteger(v.page)&&v.page>=0&&v.page<=604?v:null;}catch{return null;}}
async function load(){
 if(!layout){const rows=await (await fetch(new URL('layout.json',base))).json();if(rows.length!==605)throw Error();layout=rows;}
 if(!metadata){const r=await fetch(new URL('manifest.json',base));if(!r.ok)throw Error('Mushaf dizini açılamadı.');metadata=await r.json();updateNames();byId('mushaf-surah').disabled=false;}
 if(!documentPromise){documentPromise=(async()=>{const lib=await import('./vendor/pdf.mjs');lib.GlobalWorkerOptions.workerSrc=new URL('vendor/pdf.worker.mjs',base).href;const result=await lib.getDocument({url:new URL('diyanet-949-2018.pdf',base).href,standardFontDataUrl:new URL('vendor/standard_fonts/',base).href,wasmUrl:new URL('vendor/wasm/',base).href,isEvalSupported:false,enableXfa:false}).promise;if(result.numPages!==metadata.pdfPageCount)throw Error('Mushaf sürümü doğrulanamadı.');return result;})().catch(e=>{documentPromise=null;throw e;});}
 pdf=await documentPromise;return pdf;
}
function controls(){const selection=byId('mushaf-surah');if(metadata){const selected=Number(selection.value);if(!selected||Number(metadata.surahStarts[String(selected)])!==page){const current=Object.entries(metadata.surahStarts).filter(([,start])=>Number(start)<=page).sort((a,b)=>Number(b[1])-Number(a[1])||Number(b[0])-Number(a[0]))[0];if(current)selection.value=current[0];}}byId('mushaf-page').value=String(page);byId('mushaf-juz').value=String(page===0?1:Math.min(30,Math.floor((page-1)/20)+1));byId('mushaf-previous').disabled=page===0;byId('mushaf-next').disabled=page===604;byId('mushaf-minus').disabled=zoom<=1;byId('mushaf-plus').disabled=zoom>=2;}
function label(n){return n===0?(english()?'Al-Fatihah':'Fâtiha'):ui.t('Sayfa')+' '+n+' / 604';}
const mark=byId('mushaf-resume');
let noticeTimer;
function updateMark(){
 const active=saved()?.page===renderedPage;
 mark.hidden=false;
 mark.disabled=renderedPage===null||page!==renderedPage||sheet.hidden;
 mark.setAttribute('aria-pressed',String(active));
 mark.setAttribute('aria-label',english()?(active?'Remove page bookmark':'Bookmark this page'):(active?'Sayfa işaretini kaldır':'Bu sayfayı işaretle'));
}
mark.onclick=()=>{
 if(!opened||renderedPage===null||renderedPage!==page||sheet.hidden)return;
 const removing=saved()?.page===page,state=byId('mushaf-state');
 clearTimeout(noticeTimer);
 try{
  if(removing)localStorage.removeItem(key);
  else localStorage.setItem(key,JSON.stringify({edition:metadata.edition,page,updatedAt:Date.now()}));
  updateMark();
  window.dispatchEvent(new Event('salat-mushaf-bookmark'));
  state.textContent=english()?(removing?'Bookmark removed.':'Page bookmarked.'):(removing?'Sayfa işareti kaldırıldı.':'Kaldığınız sayfa işaretlendi.');
 }catch{state.textContent=english()?'Could not update bookmark.':'Sayfa işareti güncellenemedi.';}
 noticeTimer=setTimeout(()=>state.textContent='',1600);
};
function recordVisible(n){
  updateMark();
  window.dispatchEvent(new CustomEvent('nur-mushaf-page-visible',{detail:{edition:metadata.edition,page:n,pdfPage:n+2}}));
}
function frame(w,h,dpr){
 if(w<1||h<1)return
 const gold='#deb96b',ink='#997031'
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
 const path=(d,stroke,fill='none',sw=.8)=>'<path d="'+d+'" stroke="'+stroke+'" fill="'+fill+'" stroke-width="'+sw+'"/>'
 const rect=(b,c,t,r=0)=>'<rect x="'+b+'" y="'+b+'" width="'+(w-2*b)+'" height="'+(h-2*b)+'" rx="'+r+'" fill="none" stroke="'+c+'" stroke-width="'+t+'"/>'
 const flower=(x,y,r,fill,petal)=>'<g transform="translate('+x+' '+y+') scale('+r/10+')"><circle r="10" fill="'+fill+'" stroke="'+gold+'"/>'+repeat(8,i=>'<g transform="rotate('+45*i+')">'+path('M0 0Q-4 -5 0 -9Q4 -5 0 0',gold,petal,.5)+'</g>')+'<circle r="2.4" fill="'+gold+'"/></g>'
 const corners=fn=>repeat(4,i=>'<g transform="translate('+(i%2?w:0)+' '+(i>1?h:0)+') scale('+(i%2?-1:1)+' '+(i>1?-1:1)+')">'+fn()+'</g>')
 const sides=fn=>'<g>'+fn(w,true)+'</g><g transform="translate('+w+' '+h+') rotate(180)">'+fn(w,true)+'</g><g transform="translate('+w+' 0) rotate(90)">'+fn(h,false)+'</g><g transform="translate(0 '+h+') rotate(-90)">'+fn(h,false)+'</g>'
 let s='<defs><linearGradient id="leaf" x2="100%" y2="85%"><stop stop-color="#89511a"/><stop offset=".23" stop-color="#e4b65c"/><stop offset=".48" stop-color="#a46a21"/><stop offset=".74" stop-color="#ebc477"/><stop offset="1" stop-color="#90591e"/></linearGradient></defs>'
 {
 s+=rect(3,'url(#leaf)',1.4,12)+rect(7,'url(#leaf)',.65,9)+rect(13,'url(#leaf)',1,8)
 const scroll=path('M1 49C1 33 20 27 15 16S1 19 10 22Q14 21 12 18M6 54Q6 41 12 34Q15 30 14 42Q9 45 6 54M6 29C-2 16 22 3 26 7Q15 8 6 29',ink,'#e4bd69',.7)
 s+=corners(()=>'<g transform="translate(1 1) scale(.76)">'+scroll+'<g transform="scale(-1 1) rotate(90) scale(1 -1)"></g><g transform="matrix(0 1 1 0 0 0)">'+scroll+'</g>'+flower(11,11,8.4,'#fff7da','#b48537')+'</g>')
 s+=sides(l=>'<g transform="translate('+l/2+' 8)">'+path('M-48 0Q-20 -1 -10 -6L0 0L10 -6Q20 -1 48 0Q20 1 10 6L0 0L-10 6Q-20 1 -48 0',ink,'#ffedbd')+flower(0,0,7.6,'#fff9dc','#bf8a35')+'</g>')
 }
 return '<svg xmlns="http://www.w3.org/2000/svg" width="'+w*dpr+'" height="'+h*dpr+'" viewBox="0 0 '+w+' '+h+'">'+s+'</svg>'
}
let layout;
function paintPage(pdfPage,n){
 const [left,right,cuts,lines]=layout[n],top=cuts[0],width=right-left,height=cuts.at(-1)-top;
 const w=viewport.clientWidth,h=viewport.clientHeight;
 const pad=Math.min(19,w*.055,h*.05),scale=Math.min((w-2*pad)/width,(h-2*pad)/height);
 const extra=Math.max(0,Math.min(h-2*pad-height*scale,height*scale*.49));
 const W=width*scale+2*pad,H=height*scale+extra+2*pad;
 // All pages share the same sheet for the page-turn animation.
 pageRatio=w/h;
 const targetWidth=fitWidth()*zoom,ratio=Math.min(Math.max(2,devicePixelRatio),3,Math.sqrt((fullPage&&zoom===1?2200000:4500000)/(w*h*zoom*zoom)))*zoom;
 const canvas=document.createElement('canvas'),src=document.createElement('canvas');
 canvas.width=Math.floor(w*ratio);canvas.height=Math.floor(canvas.width/pageRatio);
 canvas.setAttribute('role','img');canvas.setAttribute('aria-label',ui.t('Diyanet mushafı')+' — '+label(n));
 const density=scale*ratio;
 src.width=Math.ceil(width*density);src.height=Math.ceil(height*density);
 const job=pdfPage.render({canvasContext:src.getContext('2d'),viewport:pdfPage.getViewport({scale:density}),transform:[1,0,0,1,-left*density,-top*density]});
 const task={cancel:()=>job.cancel(),promise:job.promise.then(async()=>{
  const ctx=canvas.getContext('2d'),x=(w-W)/2,y=(h-H)/2;
  ctx.scale(canvas.width/w,canvas.height/h);
  ctx.fillStyle='#fff4d5';ctx.fillRect(0,0,w,h);
  ctx.fillStyle=n<2?'#fff':'#fff9dc';ctx.fillRect(x+pad*.72,y+pad*.72,W-pad*1.44,H-pad*1.44);
  // Remove only the pale paper fringe of the two illuminated pages.
  if(n<2){
   const paper=src.getContext("2d"),strip=Math.ceil(3*density);
   for(const offset of [0,src.width-strip]){
    const pixels=paper.getImageData(offset,0,strip,src.height),data=pixels.data;
    for(let i=0;i<data.length;i+=4)if(data[i]>235&&data[i+1]>215&&data[i+2]>180)data[i]=data[i+1]=data[i+2]=255;
    paper.putImageData(pixels,offset,0);
   }
  }
  const bands=cuts.map((v,i)=>v?i:-1).filter(i=>i>=0);
  const gap=extra/Math.max(1,bands.length-2);
  canvas.hits=[];
  // Zero cuts bind neighboring lines when ink crosses the nominal boundary.
  for(let k=0;k<bands.length-1;k++){
   const i=bands[k],j=bands[k+1],a=cuts[i]-top,b=cuts[j]-top;
   const dy=y+pad+a*scale+k*gap,dh=(b-a)*scale;
   if(n<2){ctx.fillStyle='#fff';ctx.fillRect(x+pad*.72,dy,W-pad*1.44,dh);}
   ctx.drawImage(src,0,a*density,width*density,(b-a)*density,x+pad,dy,width*scale,dh);
   for(let r=i;r<j;r++)for(const [l,u,s,v] of lines[r]){
    canvas.hits.push({l:(x+pad+(l-left)*scale)/w,r:(x+pad+(u-left)*scale)/w,
     t:(dy+dh*(r-i)/(j-i)-(r===i&&k?gap/2:0))/h,
     b:(dy+dh*(r+1-i)/(j-i)+(r===j-1&&j<lines.length?gap/2:0))/h,s,v});
   }
  }
  src.width=src.height=0;
  const img=new Image();
  img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(frame(W*19/pad,H*19/pad,ratio));
  await img.decode();ctx.drawImage(img,x,y,W,H);
 })};
 return {task,canvas,targetWidth};
}

const meal=document.createElement('dialog');
meal.id='mushaf-meal';
meal.setAttribute('aria-labelledby','mushaf-meal-title');
meal.innerHTML='<button type="button" aria-label="Kapat">×</button><h2 id="mushaf-meal-title"></h2><strong></strong><p aria-live="polite" translate="no"></p>';
view.append(meal);
meal.querySelector('button').setAttribute('aria-label',ui.t('Kapat'));meal.querySelector('button').onclick=()=>meal.close();
meal.onclick=e=>{const r=meal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)meal.close();};
let request=0;
async function tapAt({clientX,clientY}){
 const c=sheet.firstElementChild;
 if(!c?.hits||sheet.hidden||turn||meal.open)return;
 const rect=c.getBoundingClientRect(),x=(clientX-rect.left)/rect.width,y=(clientY-rect.top)/rect.height;
 const hit=c.hits.find(a=>x>=a.l&&x<a.r&&y>=a.t&&y<a.b);
 if(!hit)return;
 const {s,v}=hit,select=byId('quran-translation-select'),source=select.value,id=++request;
 const en=english(),text=meal.querySelector('p');
 byId('mushaf-meal-title').textContent=byId('mushaf-surah').options[s].textContent+' · '+(en?'Verse '+v:v+'. ayet');
 meal.querySelector('strong').textContent=select.selectedOptions[0]?.textContent||'';
 text.textContent=en?'Loading…':'Meâl yükleniyor…';
 meal.showModal();
 try{
  const result=await loadQuranTopicAyah({surahNumber:s,ayahNumber:v},source);
  if(id===request&&meal.open&&select.value===source)text.textContent=result.translation;
 }catch{
  if(id===request&&meal.open)text.textContent=en?'Selected translation unavailable. Check your connection or downloads.':'Seçili meâl açılamadı. İnternet bağlantınızı veya çevrimdışı meâllerinizi kontrol edin.';
 }
}
async function show(n,{resetScroll=true}={}){
 if(!opened||!Number.isInteger(n)||n<0||n>604)return;clearTimeout(noticeTimer);mark.disabled=true;resetTurns();page=n;const current=++token;renderTask?.cancel();renderTask=null;controls();byId('mushaf-retry').hidden=true;const keepPage=!resetScroll&&renderedPage===n&&byId('mushaf-sheet').firstChild;byId('mushaf-state').textContent=keepPage?'':ui.t('Mushaf sayfası hazırlanıyor…');byId('mushaf-position').textContent=label(page);byId('mushaf-sheet').hidden=!keepPage;if(resetScroll)clearGesture();
 try{
  await load();if(current!==token||!opened)return;
  const pdfPage=await pdf.getPage(n+2);if(current!==token||!opened)return;
  const {task,canvas,targetWidth}=paintPage(pdfPage,n);renderTask=task;await task.promise;
  if(current!==token||!opened){pdfPage.cleanup();return;}
  placeSheet(targetWidth);byId('mushaf-sheet').replaceChildren(canvas);byId('mushaf-sheet').hidden=false;byId('mushaf-state').textContent='';renderedPage=n;
  if(resetScroll){byId('mushaf-viewport').scrollTop=0;byId('mushaf-viewport').scrollLeft=fullPage?Math.max(0,(targetWidth-byId('mushaf-viewport').clientWidth)/2):0;}
  recordVisible(n);
  pdfPage.cleanup();renderTask=null;prepareNeighbors();
 }catch(e){if(current!==token||!opened||e.name==='RenderingCancelledException')return;byId('mushaf-state').textContent=ui.t('Sayfa açılamadı. Yeniden deneyin.');byId('mushaf-retry').hidden=false;}
}
async function open(surah,resume=false,startPage=null){if(opened)return;opened=true;const opening=++token;pendingSurah={surah,resume,startPage};renderedPage=null;lastWidth=0;returnFocus=document.activeElement;previousOverflow=document.body.style.overflow;document.body.style.overflow='hidden';view.hidden=false;byId('mushaf-back').focus();zoom=1;byId('mushaf-state').textContent=ui.t('Mushaf açılıyor…');
 try{await load();if(!opened||opening!==token)return;pendingSurah=null;await show(startPage??(resume?saved()?.page:null)??(Number(metadata.surahStarts[String(surah)])||0));}catch{if(!opened||opening!==token)return;byId('mushaf-state').textContent=ui.t('Mushaf açılamadı. Yeniden deneyin.');byId('mushaf-retry').hidden=false;}
}
function close(restore=true){if(meal.open){meal.close();if(restore)return;}if(!opened)return;setFullPage(false,false);opened=false;clearTimeout(noticeTimer);mark.disabled=true;clearGesture();renderedPage=null;pendingSurah=null;++token;clearTimeout(resizeTimer);renderTask?.cancel();renderTask=null;view.hidden=true;byId('mushaf-sheet').replaceChildren();document.body.style.overflow=previousOverflow;if(restore)returnFocus?.focus({preventScroll:true});view.dispatchEvent(new CustomEvent("mushafclosed",{detail:restore}));}
window.NurMushaf={open,openJuz:n=>{if(Number.isInteger(n)&&n>=1&&n<=30)return open(1,false,n===1?0:(n-1)*20+1)},close,isOpen:()=>opened,saved,resume:()=>open(1,true)};
for(let n=0;n<=604;n++)byId('mushaf-page').add(new Option(n===0?(english()?'Al-Fatihah':'Fâtiha'):String(n),String(n)));
for(let n=1;n<=30;n++)byId('mushaf-juz').add(new Option(String(n),String(n)));
byId('mushaf-surah').onchange=e=>{const n=Number(e.target.value);if(!Number.isInteger(n)||n<1||n>114||!metadata)return;pendingSurah=null;zoom=1;show(Number(metadata.surahStarts[String(n)]));};
byId('mushaf-back').onclick=()=>close();byId('mushaf-page').onchange=e=>show(Number(e.target.value));byId('mushaf-juz').onchange=e=>show((Number(e.target.value)-1)*20+1);
byId('mushaf-previous').onclick=()=>show(page-1);byId('mushaf-next').onclick=()=>show(page+1);byId('mushaf-retry').onclick=()=>{if(pendingSurah!==null){const {surah,resume,startPage}=pendingSurah;opened=false;document.body.style.overflow=previousOverflow;open(surah,resume,startPage);}else show(page);};
const viewport=byId('mushaf-viewport'),sheet=byId('mushaf-sheet');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const neighbors=new Map();
let turn=null,turnFrame=0;
function canCurl(){
 return opened&&fullPage&&zoom===1&&!motion.matches&&!sheet.hidden&&renderedPage===page&&!renderTask;
}
function cancelTurn(){
 cancelAnimationFrame(turnFrame);
 if(turn?.layer){turn.front.style.visibility="";turn.back.remove();turn.layer.remove();}
 turn=null;
}
function resetTurns(){
 cancelTurn();
 for(const entry of neighbors.values())entry.task?.cancel();
 neighbors.clear();
}
// Render adjacent pages without changing reading progress or hiding the current page.
function prepare(n){
 if(!canCurl()||n<0||n>604)return;
 if(neighbors.has(n))return neighbors.get(n);
 const entry={};neighbors.set(n,entry);
 entry.ready=(async()=>{
  let source;
  try{
   source=await pdf.getPage(n+2);
   if(neighbors.get(n)!==entry||!canCurl())return;
   const {canvas,task}=paintPage(source,n);
   entry.task=task;await task.promise;
   if(neighbors.get(n)===entry)entry.canvas=canvas;
  }catch{
   if(neighbors.get(n)===entry)neighbors.delete(n);
  }finally{entry.task=null;source?.cleanup();}
 })();
 return entry;
}
async function prepareNeighbors(){
 if(!canCurl())return;
 const generation=token,at=page;
 await prepare(at+1)?.ready;
 if(token===generation&&at===page)prepare(at-1);
}
function paintFold({layer,front,t,tilt,dir}){
 const g=layer.getContext('2d'),w=layer.width,h=layer.height;
 const image=()=>g.drawImage(front,0,0,w,h);
 g.clearRect(0,0,w,h);
 if(t<=0){image();return;}
 // Rotate into the tangent frame of a cylindrical fold.
 const r=w*.058*Math.sin(Math.PI*t),a=tilt*Math.sin(Math.PI*t),b=w*(1-t)-r,far=3*h;
 const frame=()=>{if(dir<0){g.translate(w,0);g.scale(-1,1)}g.translate(b,h/2);g.rotate(a)};
 const undo=()=>{g.rotate(-a);g.translate(-b,-h/2);if(dir<0){g.translate(w,0);g.scale(-1,1)}};
 const shade=(from,to,colors)=>{let l=g.createLinearGradient(from,0,to,0);colors.forEach(([p,col])=>l.addColorStop(p,col));g.fillStyle=l;g.fillRect(from,-far,to-from,2*far)};
 g.save();frame();
 shade(r-.5,r*3.9+1,[[0,'#27160085'],[.33,'#321d0333'],[1,'#391a0000']]);
 g.save();g.beginPath();g.rect(-far,-far,far+.4,2*far);g.clip();undo();image();g.restore();
 // The folded edge follows a circular arc. Draw the printed face in narrow strips.
 const steps=Math.min(52,Math.ceil(r*1.8));
 for(let i=0;i<steps;i++){
  const s=i*Math.PI/2/steps,e=(i+1)*Math.PI/2/steps,u=r*Math.sin(s),v=r*Math.sin(e);
  g.save();g.beginPath();g.rect(u,-far,v-u+.7,2*far);g.clip();g.translate(u,0);g.scale((v-u)/(r*(e-s)),1);g.translate(-r*s,0);undo();image();g.restore();
 }
 if(r>.01)shade(0,r,[[0,'#fff0cf00'],[.48,'#fffce04a'],[1,'#49200088']]);
 // Project the sheet's reverse with a soft contact shadow and faint print showing through.
 g.save();g.beginPath();g.rect(-far,-far,far+r,2*far);g.clip();g.translate(Math.PI*r,0);g.scale(-1,1);undo();
 g.shadowColor='#25150880';g.shadowBlur=r*.85;g.shadowOffsetX=-dir*r*.4;
 g.fillStyle='#f7eacf';g.fillRect(0,0,w,h);g.shadowColor='transparent';
 g.globalAlpha=.075;image();g.globalAlpha=1;g.beginPath();g.rect(0,0,w,h);g.clip();
 frame();g.scale(-1,1);g.translate(-Math.PI*r,0);
 if(r>.01)shade(-r*4,r,[[0,'#63390000'],[.54,'#63390015'],[.82,'#fffeea99'],[1,'#77501b77']]);
 g.restore();g.restore();
}

function startTurn(dir,tilt){
 if(turn||!canCurl())return;
 const n=page+dir,entry=prepare(n);
 if(!entry)return;
 const state=turn={dir,n,tilt,t:0,front:sheet.firstChild};
 const attach=()=>{
  if(turn!==state)return;
  if(!entry.canvas||!canCurl()){
   turn=null;if(state.commit)show(n);return;
  }
  const layer=document.createElement('canvas');
  layer.width=entry.canvas.width;layer.height=entry.canvas.height;
  layer.style.cssText='position:absolute;inset:0;pointer-events:none';
  layer.setAttribute('aria-hidden','true');
  state.layer=layer;state.back=entry.canvas;
  if(state.commit)state.t=0;
  paintFold(state);
  // Keep the original touch target attached until touchend reaches the viewport.
  state.front.style.visibility='hidden';
  state.back.style.cssText='position:absolute;inset:0;pointer-events:none';
  sheet.append(state.back,layer);
  if(state.commit)settleTurn(true);
 };
 if(entry.canvas)attach();else entry.ready.then(attach);
}
function settleTurn(commit){
 const state=turn;
 if(!state)return;
 state.commit=commit;state.settling=true;
 if(!state.layer){if(!commit)cancelTurn();return;}
 cancelAnimationFrame(turnFrame);
 const from=state.t,start=performance.now(),duration=200+340*Math.abs(Number(commit)-from);
 function step(now){
  if(turn!==state)return;
  const p=Math.min(1,Math.max(0,(now-start)/duration));
  if(p<1){
   state.t=from+(Number(commit)-from)*(.5-.5*Math.cos(Math.PI*p));
   paintFold(state);turnFrame=requestAnimationFrame(step);return;
  }
  if(!commit){cancelTurn();return;}
  // Keep the revealed canvas mounted. Only the moving sheet is discarded.
  state.layer.remove();state.front.remove();state.front.style.visibility='';
  state.back.style.cssText='';turn=null;
  const previous=page;page=renderedPage=state.n;
  resetTurns();neighbors.set(previous,{canvas:state.front});
  controls();byId('mushaf-position').textContent=label(page);
  recordVisible(page);prepareNeighbors();
 }
 turnFrame=requestAnimationFrame(step);
}
function turnBy(dir){
 if(turn)return;
 if(!canCurl()){show(page+dir);return;}
 startTurn(dir,-.17);settleTurn(true);
}

let gesture=null,hadMulti=false,zoomChanged=false;
function clearGesture(){gesture=null;hadMulti=false;zoomChanged=false;}
function localPoint(t){const r=viewport.getBoundingClientRect();return {x:t.clientX-r.left,y:t.clientY-r.top};}
function anchorAt(p){const inset=sheetInset();return {x:(viewport.scrollLeft+p.x-inset.x)/zoom,y:(viewport.scrollTop+p.y-inset.y)/zoom};}
function applyZoom(value,anchor,point){
 zoom=Math.max(1,Math.min(2,value));placeSheet(fitWidth()*zoom);
 const inset=sheetInset();viewport.scrollLeft=anchor.x*zoom+inset.x-point.x;viewport.scrollTop=anchor.y*zoom+inset.y-point.y;controls();
}
function setFullPage(value,redraw=true){
 resetTurns();
 fullPage=value;view.classList.toggle('is-full-page',value);byId('mushaf-full').setAttribute('aria-pressed',String(value));byId('mushaf-full-exit').hidden=!value;zoom=1;clearGesture();
 if(redraw){(value?byId('mushaf-full-exit'):byId('mushaf-full')).focus({preventScroll:true});show(page);}
}
byId('mushaf-full').onclick=()=>setFullPage(true);
byId('mushaf-full-exit').onclick=()=>setFullPage(false);
viewport.addEventListener('click',e=>{if(Date.now()>fullTapUntil&&e.detail<=1)tapAt(e);});
function invalidateRender(){resetTurns();++token;renderTask?.cancel();renderTask=null;}
function setZoom(n){if(renderedPage===null||sheet.hidden)return;clearGesture();invalidateRender();const point={x:viewport.clientWidth/2,y:viewport.clientHeight/2};applyZoom(n,anchorAt(point),point);show(page,{resetScroll:false});}
byId('mushaf-plus').onclick=()=>setZoom(zoom+.25);byId('mushaf-minus').onclick=()=>setZoom(zoom-.25);byId('mushaf-fit').onclick=()=>{zoom=1;show(page);};
function beginGesture(touches){
 if(touches.length>=2){
  cancelTurn();
  const a=localPoint(touches[0]),b=localPoint(touches[1]),point={x:(a.x+b.x)/2,y:(a.y+b.y)/2};
  gesture={kind:'pinch',distance:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y)),startZoom:zoom,anchor:anchorAt(point)};hadMulti=true;invalidateRender();
 }else if(touches.length===1){const p=localPoint(touches[0]);gesture={kind:'pan',time:performance.now(),start:p,last:p,startZoom:zoom,startLeft:viewport.scrollLeft,maxLeft:Math.max(0,viewport.scrollWidth-viewport.clientWidth)};}
}
viewport.addEventListener('touchstart',e=>{
 if(!opened||renderedPage===null||sheet.hidden)return;
 e.preventDefault();if(turn?.settling)return;if(!gesture){hadMulti=false;zoomChanged=false;}beginGesture(e.touches);
},{passive:false});
viewport.addEventListener('touchmove',e=>{
 if(!gesture)return;e.preventDefault();
 if(e.touches.length>=2){
  if(gesture.kind!=='pinch'){beginGesture(e.touches);return;}
  const a=localPoint(e.touches[0]),b=localPoint(e.touches[1]),point={x:(a.x+b.x)/2,y:(a.y+b.y)/2};
  applyZoom(gesture.startZoom*Math.hypot(a.x-b.x,a.y-b.y)/gesture.distance,gesture.anchor,point);zoomChanged=true;
 }else if(e.touches.length===1){
  if(gesture.kind!=='pan'){beginGesture(e.touches);return;}
  const p=localPoint(e.touches[0]);viewport.scrollLeft+=gesture.last.x-p.x;viewport.scrollTop+=gesture.last.y-p.y;gesture.last=p;
  if(!hadMulti&&canCurl()){
   const dx=p.x-gesture.start.x,dy=p.y-gesture.start.y;
   const tilt=Math.max(-.28,Math.min(.28,(viewport.clientHeight/2-gesture.start.y)*.48/sheet.clientHeight+dy*.5/sheet.clientHeight));
   if(!turn&&Math.abs(dx)>9&&Math.abs(dx)>Math.abs(dy)*1.4)startTurn(dx<0?1:-1,tilt);
   if(turn){
    turn.t=Math.min(.997,Math.max(0,-turn.dir*dx/sheet.clientWidth));turn.tilt=tilt;
    if(turn.layer){cancelAnimationFrame(turnFrame);turnFrame=requestAnimationFrame(()=>{if(turn?.layer)paintFold(turn);});}
   }
  }
 }
},{passive:false});
function endGesture(e,cancelled=false){
 if(!gesture)return;e.preventDefault();
 if(!cancelled&&e.touches.length){beginGesture(e.touches);return;}
 const old=gesture,multi=hadMulti,redraw=zoomChanged;clearGesture();fullTapUntil=Date.now()+600;
 if(turn){
  const distance=turn.t*sheet.clientWidth;
  settleTurn(!cancelled&&!multi&&(turn.t>.34||turn.t>.11&&distance/(performance.now()-old.time)>.6));
  return;
 }
 if(!cancelled&&!multi&&old.kind==='pan'&&e.changedTouches.length){const p=localPoint(e.changedTouches[0]);if(Math.hypot(p.x-old.start.x,p.y-old.start.y)<10){tapAt(e.changedTouches[0]);return;}}
 if(!cancelled&&!multi&&old.kind==='pan'&&old.startZoom===1&&zoom===1&&e.changedTouches.length){
  const p=localPoint(e.changedTouches[0]),dx=p.x-old.start.x,dy=p.y-old.start.y;
  const canTurn=!fullPage||old.maxLeft<=2||(dx<0?old.startLeft>=old.maxLeft-2:old.startLeft<=2);
  if(canTurn&&Math.abs(dx)>65&&Math.abs(dx)>Math.abs(dy)*1.4){turnBy(dx<0?1:-1);return;}
 }
 if(redraw)show(page,{resetScroll:false});
}
viewport.addEventListener('touchend',e=>endGesture(e),{passive:false});
viewport.addEventListener('touchcancel',e=>endGesture(e,true),{passive:false});
view.addEventListener('keydown',e=>{if(meal.open)return;if(e.key==='Escape'){e.preventDefault();if(fullPage)setFullPage(false);else close();return;}if(e.target.closest('select,input'))return;if(e.key==='ArrowRight'){e.preventDefault();turnBy(1);}if(e.key==='ArrowLeft'){e.preventDefault();turnBy(-1);}if(e.key==='Tab'){const focusable=[...view.querySelectorAll('button,select')].filter(x=>!x.disabled&&!x.hidden&&x.getClientRects().length);const first=focusable[0],last=focusable.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}});
new ResizeObserver(()=>{const width=viewport.clientWidth;const size=width+':'+viewport.clientHeight;if(size===lastWidth)return;lastWidth=size;if(!opened||renderedPage===null)return;resetTurns();clearGesture();clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{zoom=1;clearGesture();show(page);},180);}).observe(viewport);
document.getElementById('quran-start-mushaf')?.addEventListener('click',()=>open(Number(document.getElementById('quran-intro-number').textContent)));
