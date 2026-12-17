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
function saved(){try{const v=JSON.parse(localStorage.getItem(key));return v?.edition===metadata?.edition&&Number.isInteger(v.page)&&v.page>=0&&v.page<=604?v:null;}catch{return null;}}
async function load(){
 if(!metadata){const r=await fetch(new URL('manifest.json',base));if(!r.ok)throw Error('Mushaf dizini açılamadı.');metadata=await r.json();const names=JSON.parse(document.getElementById('nur-surah-about').textContent).surahs;for(let n=1;n<=114;n++)byId('mushaf-surah').add(new Option(n+'. '+names[String(n)].name,String(n)));byId('mushaf-surah').disabled=false;}
 if(!documentPromise){documentPromise=(async()=>{const lib=await import('./vendor/pdf.mjs');lib.GlobalWorkerOptions.workerSrc=new URL('vendor/pdf.worker.mjs',base).href;const result=await lib.getDocument({url:new URL('diyanet-949-2018.pdf',base).href,standardFontDataUrl:new URL('vendor/standard_fonts/',base).href,wasmUrl:new URL('vendor/wasm/',base).href,isEvalSupported:false,enableXfa:false}).promise;if(result.numPages!==metadata.pdfPageCount)throw Error('Mushaf sürümü doğrulanamadı.');return result;})().catch(e=>{documentPromise=null;throw e;});}
 pdf=await documentPromise;return pdf;
}
function controls(){const selection=byId('mushaf-surah');if(metadata){const selected=Number(selection.value);if(!selected||Number(metadata.surahStarts[String(selected)])!==page){const current=Object.entries(metadata.surahStarts).filter(([,start])=>Number(start)<=page).sort((a,b)=>Number(b[1])-Number(a[1])||Number(b[0])-Number(a[0]))[0];if(current)selection.value=current[0];}}byId('mushaf-page').value=String(page);byId('mushaf-juz').value=String(page===0?1:Math.min(30,Math.floor((page-1)/20)+1));byId('mushaf-previous').disabled=page===0;byId('mushaf-next').disabled=page===604;byId('mushaf-minus').disabled=zoom<=1;byId('mushaf-plus').disabled=zoom>=2;}
function label(n){return n===0?'Fâtiha':`Sayfa ${n} / 604`;}
function recordVisible(n){
  try{localStorage.setItem(key,JSON.stringify({edition:metadata.edition,page:n,updatedAt:Date.now()}));}catch{byId('mushaf-state').textContent='Sayfa açıldı; okuma konumu bu cihazda kaydedilemedi.';}
  window.dispatchEvent(new CustomEvent('nur-mushaf-page-visible',{detail:{edition:metadata.edition,page:n,pdfPage:n+2}}));
}
function paintPage(pdfPage,n){
  const viewport=pdfPage.getViewport({scale:1});pageRatio=viewport.width/viewport.height;const targetWidth=fitWidth()*zoom,scale=targetWidth/viewport.width;
  // Bound PDF raster size on Android.
  const ratio=Math.min(devicePixelRatio||1,2,Math.sqrt((fullPage&&zoom===1?2200000:4500000)/(targetWidth*targetWidth*viewport.height/viewport.width)));
  const rendered=pdfPage.getViewport({scale:scale*ratio}),canvas=document.createElement('canvas');canvas.width=Math.floor(rendered.width);canvas.height=Math.floor(rendered.height);canvas.setAttribute('role','img');canvas.setAttribute('aria-label','Diyanet mushafı — '+label(n));
  const task=pdfPage.render({canvasContext:canvas.getContext('2d'),viewport:rendered});
  return {task,canvas,targetWidth};
}
async function show(n,{resetScroll=true}={}){
 if(!opened||!Number.isInteger(n)||n<0||n>604)return;resetTurns();page=n;const current=++token;renderTask?.cancel();renderTask=null;controls();byId('mushaf-retry').hidden=true;const keepPage=!resetScroll&&renderedPage===n&&byId('mushaf-sheet').firstChild;byId('mushaf-state').textContent=keepPage?'':'Mushaf sayfası hazırlanıyor…';byId('mushaf-position').textContent=label(page);byId('mushaf-sheet').hidden=!keepPage;if(resetScroll)clearGesture();
 try{
  await load();if(current!==token||!opened)return;
  const pdfPage=await pdf.getPage(n+2);if(current!==token||!opened)return;
  const {task,canvas,targetWidth}=paintPage(pdfPage,n);renderTask=task;await task.promise;
  if(current!==token||!opened){pdfPage.cleanup();return;}
  placeSheet(targetWidth);byId('mushaf-sheet').replaceChildren(canvas);byId('mushaf-sheet').hidden=false;byId('mushaf-state').textContent='';renderedPage=n;
  if(resetScroll){byId('mushaf-viewport').scrollTop=0;byId('mushaf-viewport').scrollLeft=fullPage?Math.max(0,(targetWidth-byId('mushaf-viewport').clientWidth)/2):0;}
  recordVisible(n);
  pdfPage.cleanup();renderTask=null;prepareNeighbors();
 }catch(e){if(current!==token||!opened||e.name==='RenderingCancelledException')return;byId('mushaf-state').textContent='Sayfa açılamadı. Yeniden deneyin.';byId('mushaf-retry').hidden=false;}
}
async function open(surah){if(opened)return;opened=true;const opening=++token;pendingSurah=surah;renderedPage=null;lastWidth=0;returnFocus=document.activeElement;previousOverflow=document.body.style.overflow;document.body.style.overflow='hidden';view.hidden=false;byId('mushaf-back').focus();zoom=1;byId('mushaf-state').textContent='Mushaf açılıyor…';
 try{await load();if(!opened||opening!==token)return;const position=saved();byId('mushaf-resume').hidden=false;byId('mushaf-resume').disabled=!position;byId('mushaf-resume').onclick=()=>{if(position){zoom=1;show(position.page);}};pendingSurah=null;await show(Number(metadata.surahStarts[String(surah)])||0);}catch{if(!opened||opening!==token)return;byId('mushaf-state').textContent='Mushaf açılamadı. Yeniden deneyin.';byId('mushaf-retry').hidden=false;}
}
function close(restore=true){if(!opened)return;setFullPage(false,false);opened=false;clearGesture();renderedPage=null;pendingSurah=null;++token;clearTimeout(resizeTimer);renderTask?.cancel();renderTask=null;view.hidden=true;byId('mushaf-sheet').replaceChildren();document.body.style.overflow=previousOverflow;if(restore)returnFocus?.focus({preventScroll:true});}
window.NurMushaf={open,close,isOpen:()=>opened,resume:async()=>{await load();const position=saved();await open(1);if(position)await show(position.page);}};
for(let n=0;n<=604;n++)byId('mushaf-page').add(new Option(n===0?'Fâtiha':String(n),String(n)));
for(let n=1;n<=30;n++)byId('mushaf-juz').add(new Option(String(n),String(n)));
byId('mushaf-surah').onchange=e=>{const n=Number(e.target.value);if(!Number.isInteger(n)||n<1||n>114||!metadata)return;pendingSurah=null;zoom=1;show(Number(metadata.surahStarts[String(n)]));};
byId('mushaf-back').onclick=()=>close();byId('mushaf-page').onchange=e=>show(Number(e.target.value));byId('mushaf-juz').onchange=e=>show((Number(e.target.value)-1)*20+1);
byId('mushaf-previous').onclick=()=>show(page-1);byId('mushaf-next').onclick=()=>show(page+1);byId('mushaf-retry').onclick=()=>{if(pendingSurah!==null){const surah=pendingSurah;close(false);open(surah);}else show(page);};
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
viewport.addEventListener('click',e=>{if(fullPage&&Date.now()>fullTapUntil&&e.detail<=1)setFullPage(false);});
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
 if(fullPage&&!cancelled&&!multi&&old.kind==='pan'&&e.changedTouches.length){const p=localPoint(e.changedTouches[0]);if(Math.hypot(p.x-old.start.x,p.y-old.start.y)<10){setFullPage(false);return;}}
 if(!cancelled&&!multi&&old.kind==='pan'&&old.startZoom===1&&zoom===1&&e.changedTouches.length){
  const p=localPoint(e.changedTouches[0]),dx=p.x-old.start.x,dy=p.y-old.start.y;
  const canTurn=!fullPage||old.maxLeft<=2||(dx<0?old.startLeft>=old.maxLeft-2:old.startLeft<=2);
  if(canTurn&&Math.abs(dx)>65&&Math.abs(dx)>Math.abs(dy)*1.4){turnBy(dx<0?1:-1);return;}
 }
 if(redraw)show(page,{resetScroll:false});
}
viewport.addEventListener('touchend',e=>endGesture(e),{passive:false});
viewport.addEventListener('touchcancel',e=>endGesture(e,true),{passive:false});
view.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();if(fullPage)setFullPage(false);else close();return;}if(e.target.closest('select,input'))return;if(e.key==='ArrowRight'){e.preventDefault();turnBy(1);}if(e.key==='ArrowLeft'){e.preventDefault();turnBy(-1);}if(e.key==='Tab'){const focusable=[...view.querySelectorAll('button,select')].filter(x=>!x.disabled&&!x.hidden&&x.getClientRects().length);const first=focusable[0],last=focusable.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}});
new ResizeObserver(()=>{const width=viewport.clientWidth;const size=width+':'+viewport.clientHeight;if(size===lastWidth)return;lastWidth=size;if(!opened||renderedPage===null)return;resetTurns();clearGesture();clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{zoom=1;clearGesture();show(page);},180);}).observe(viewport);
document.getElementById('quran-start-mushaf')?.addEventListener('click',()=>open(Number(document.getElementById('quran-intro-number').textContent)));
