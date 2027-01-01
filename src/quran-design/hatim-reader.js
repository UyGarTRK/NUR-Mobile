const el=id=>document.getElementById(id);
const session=window.frameElement.hatimSession;
const {en,reader,names,parts}=session;
const t=(tr,english)=>en?english:tr;
document.documentElement.lang=en?'en':'tr';
let part=session.part,ch=session.chapter,ay=session.verse,layout,timing;
const pages=names.map(()=>[]);
const play=el('play'),complete=el('complete'),statusBox=el('status');
const voice=reader===24?'Khalifah Al Tunaiji':'Mahir el-Muaykili';
let audio,finished=false;
function bounds(){return parts[part-1]}
function display(){
 if(!finished)session.remember(part,ch,ay);
 el('juzLabel').textContent=t(part+'. Cüz','Juz '+part);
 el('verseTitle').textContent=names[ch]+' · '+(ay+1);
 el('readerName').textContent=voice+' · '+(pages[ch][ay]?t('s. ','p. ')+pages[ch][ay]:names[0]);
 viewport.refresh();
}
async function loadBook(){
 const base=new URL('../mushaf/',location.href);
 const lib=await import('../mushaf/vendor/pdf.mjs');
 lib.GlobalWorkerOptions.workerSrc=new URL('vendor/pdf.worker.mjs',base).href;
 return lib.getDocument({url:new URL('diyanet-949-2018.pdf',base).href,standardFontDataUrl:new URL('vendor/standard_fonts/',base).href,wasmUrl:new URL('vendor/wasm/',base).href,isEvalSupported:false,enableXfa:false}).promise;
}
function select(c,a,run){
 if(!bounds().some(([id,lo,hi])=>id===c&&a>=lo&&a<=hi))return;
 const change=!audio||c!==ch||audio.error;
 ch=c;ay=a;finished=false;play.hidden=false;
 if(change){
  if(audio){audio.pause();audio.removeAttribute('src');audio.load()}
  const track=audio=new Audio();
  track.preload='none';
  track.src=reader===24&&ch===0?'https://download.quranicaudio.com/qdc/khalifah_taniji/murattal/1.mp3':
   'https://cdn.mp3quran.net/audio/'+(reader===24?'khalifa-tunaiji':'maher-muaiqly')+'/r1/'+String(ch+1).padStart(3,'0')+'.mp3';
  track.ontimeupdate=()=>{if(audio===track)syncVerse()};
  track.onplaying=()=>{
   if(audio!==track||finished)return;
   play.textContent=t('Duraklat','Pause');statusBox.textContent=t('Dinleniyor','Playing');
  };
  track.onerror=()=>{if(audio===track&&!finished)failure()};
  track.onended=()=>{
   if(audio!==track||!track.ended||finished)return;
   if(ch===bounds().at(-1)[0])endPart();
   else select(ch+1,0,true);
  };
 }
 audio.currentTime=timing[ch][ay];
 display();
 if(run)start();
}
function syncVerse(){
 if(!audio||finished||audio.paused||audio.seeking||audio.readyState<1||audio.ended)return;
 const starts=timing[ch],time=audio.currentTime;
 const [last,,end]=bounds().at(-1);
 if(ch===last&&time>=starts[end+1])return endPart();
 let next=ay;
 while(next+1<starts.length&&time>=starts[next+1])next++;
 if(next!==ay){ay=next;display()}
}
function failure(){
 statusBox.textContent=t('Ses açılamadı. Bağlantıyı kontrol edin.','Check your connection and try again.');
 play.textContent=t('Tekrar dene','Retry');
}
async function start(){
 const track=audio;
 statusBox.textContent=t('Ses yükleniyor…','Loading audio…');
 try{await track.play()}catch(e){if(track===audio&&e.name!=='AbortError')failure()}
}
function endPart(){
 if(finished)return;
 finished=true;audio.pause();play.hidden=true;
 const last=bounds().at(-1);ch=last[0];ay=last[2];display();
 const remaining=session.finish(part);
 const all=remaining===0,more=!all&&part<30&&remaining!==null;
 el('doneTitle').textContent=all?t('Hatim tamamlandı','Khatm complete'):t(part+'. cüz tamamlandı','Juz '+part+' complete');
 el('saveStatus').textContent=remaining===null?t('Kayıt yapılamadı.','Could not save your progress.'):all?t('30 / 30 cüz okundu','All 30 juz read'):t('Hatiminizde okundu olarak işaretlendi.','Marked as read.');
 el('doneQuestion').textContent=all?t('Allah kabul etsin.','May Allah accept your recitation.'):remaining===null?t('Hatim listenizi kontrol edin.','Please check your reading list.'):t(remaining+' cüz kaldı.',remaining+' remaining.');
 if(more){
  const [c,a]=parts[part][0];
  el('doneQuestion').textContent=t((part+1)+'. cüze geçmek ister misiniz?','Continue to Juz '+(part+1)+'?')+' '+names[c]+' · '+t((a+1)+'. ayet','Verse '+(a+1));
  el('nextPart').textContent=t((part+1)+'. cüze geç','Start Juz '+(part+1));
 }
 el('nextPart').hidden=!more;
 el('later').textContent=more?t('Şimdi değil','Not now'):t('Hatime dön','Back to khatm');
 statusBox.textContent=el('doneTitle').textContent;
 complete.showModal();
}
el('nextPart').onclick=()=>{
 if(!finished||part>=30||el('nextPart').hidden)return;
 complete.close();part++;
 const [c,a]=bounds()[0];select(c,a,true);
};
function leave(){audio?.pause();session.close()}
el('later').onclick=el('return').onclick=leave;
complete.oncancel=e=>{e.preventDefault();leave()};
el('return').textContent=t('← Hatim','← Khatm');
play.textContent=t('Dinle','Play');
play.onclick=()=>{
 if(audio.error)return select(ch,ay,true);
 if(audio.paused)return start();
 audio.pause();play.textContent=t('Dinle','Play');statusBox.textContent=t('Duraklatıldı','Paused');
};
setInterval(syncVerse,70);
window.addEventListener('pagehide',()=>audio?.pause());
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


const viewport=el('folio'),panel=viewport,zoom=1,ui={t:x=>x},label=n=>n?'Sayfa '+n:'Fâtiha';
let pageRatio,fullPage=false,doc,shown,loading='',ticket=0;
const fitWidth=()=>viewport.clientWidth;
function mark(){
 const hits=shown.canvas.hits.filter(h=>h.s===ch+1&&h.v===ay+1);
 viewport.querySelectorAll('i').forEach(i=>i.remove());
 for(const h of hits){
  const bar=document.createElement('i');
  bar.style.cssText='left:'+100*h.l+'%;top:'+100*h.t+'%;width:'+100*(h.r-h.l)+'%;height:'+100*(h.b-h.t)+'%';
  viewport.append(bar);
 }
 viewport.setAttribute('aria-label',el('verseTitle').textContent);
}
viewport.refresh=async()=>{
 if(!layout||!viewport.clientWidth||!viewport.clientHeight)return;
 const n=pages[ch][ay],key=[n,viewport.clientWidth,viewport.clientHeight].join('/');
 if(key===loading)return;
 const turn=++ticket;
 loading='';
 if(shown?.key===key){mark();return}
 loading=key;
 if(!shown)viewport.textContent=t('Mushaf hazırlanıyor…','Loading the page…');
 else viewport.querySelectorAll('i').forEach(i=>i.remove());
 try{
  const pdf=await(doc??=loadBook().catch(e=>{doc=null;throw e}));
  if(turn!==ticket)return;
  const page=await pdf.getPage(n+2);
  if(turn!==ticket||panel.hidden)return;
  const {canvas,task}=paintPage(page,n);
  await task.promise;
  page.cleanup();
  if(turn!==ticket)return;
  shown={key,canvas};
  canvas.onclick=e=>{
   const box=canvas.getBoundingClientRect(),x=(e.clientX-box.left)/box.width,y=(e.clientY-box.top)/box.height;
   const h=canvas.hits.find(h=>x>=h.l&&x<=h.r&&y>=h.t&&y<=h.b);
   if(h)select(h.s-1,h.v-1,true);
  };
  
  viewport.replaceChildren(canvas);mark();
 }catch(e){
  if(turn!==ticket)return;
  console.error(e);shown=null;
  const button=document.createElement('button');button.textContent=t('Mushaf açılamadı · Tekrar dene','Page unavailable · Retry');button.onclick=viewport.refresh;viewport.replaceChildren(button);
 }finally{if(turn===ticket)loading=''}
};
new ResizeObserver(()=>viewport.refresh()).observe(viewport);
async function init(){
 try{
  const [map,catalog]=await Promise.all(['../mushaf/layout.json','../tilavet/catalog.json'].map(url=>fetch(url).then(r=>r.json())));
  timing=catalog.times[reader];
  map.forEach((page,n)=>page[3].forEach(line=>line.forEach(([,,s,a])=>pages[s-1][a-1]??=n)));
  layout=map;
  select(ch,ay,false);
  play.disabled=false;
  statusBox.textContent=t('Dinlemek için ayete dokunun.','Tap a verse to listen.');
 }catch{statusBox.textContent=t('Okuyucu yüklenemedi.','Unable to open the reader.')}
}
init();

