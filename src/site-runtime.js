/* Browser-only page URLs and back/forward navigation; no native plugins. */
window.addEventListener('nur-app-ready',()=>{
  const rail=document.querySelector('#home-page .story-rail');if(!rail)return;
  const button=document.createElement('button');button.type='button';button.id='site-map-launch';
  button.innerHTML='<img src="prayer-map/thumbnail.svg" alt="" width="300" height="125"><span><strong>Türkiye Namaz Vakitleri</strong><small>Haritadan il ve ilçe seçin</small></span><span aria-hidden="true">↗</span>';
  rail.after(button);
  const dialog=document.createElement('dialog');dialog.id='site-map-dialog';dialog.setAttribute('aria-label','Türkiye namaz vakitleri haritası');
  const close=document.createElement('button');close.type='button';close.className='site-map-close';close.textContent='Haritayı kapat ×';
  const frame=document.createElement('iframe');frame.title='Türkiye il ve ilçe namaz vakitleri';
  dialog.append(close,frame);document.body.append(dialog);
  let overflow='';button.onclick=()=>{if(!frame.src)frame.src='prayer-map/index.html';overflow=document.body.style.overflow;document.body.style.overflow='hidden';dialog.showModal();close.focus();};
  close.onclick=()=>dialog.close();dialog.addEventListener('close',()=>{document.body.style.overflow=overflow;button.focus();});
});
(() => {
  // Call the original content controllers, keeping touch and button navigation identical.
  window.NurSitePager=(anchor,id,label,move,state,placement='before')=>{
    if(!anchor)return;
    const bar=document.createElement('div');bar.className='site-pager';bar.id=id;
    bar.setAttribute('role','group');bar.setAttribute('aria-label',label);
    for(const [direction,text] of [[-1,'← Önceki'],[1,'Sonraki →']]){
      const button=document.createElement('button');button.type='button';button.textContent=text;
      button.setAttribute('aria-label',label+' — '+(direction<0?'önceki':'sonraki'));
      button.dataset.direction=direction;
      button.addEventListener('pointerdown',e=>e.stopPropagation());
      button.addEventListener('click',e=>{e.stopPropagation();move(direction);refresh();});
      bar.append(button);
    }
    const refresh=()=>{const available=state?.()||[true,true];[...bar.children].forEach((b,i)=>b.disabled=!available[i]);};
    if(placement==='append')anchor.append(bar);else anchor.before(bar);
    refresh();return refresh;
  };
  const pages=new Set();
  let restoring=false;
  let closeDrawer=()=>document.querySelector('.site-discover')?.removeAttribute('open');
  const current=()=>{const id=location.hash.slice(1);return pages.has(id)?id:'home';};
  window.addEventListener('nur-site-page',event=>{
    document.body.dataset.sitePage=event.detail;
    document.querySelectorAll('.site-header a').forEach(a=>{if(a.hash==='#'+event.detail)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
    closeDrawer();
    if(!pages.has(event.detail)||restoring)return;
    const hash='#'+event.detail;
    if(location.hash!==hash)history.pushState(null,'',hash);
  });
  function restore(){
    if(!window.NurAppBridge)return;
    const page=current();
    if(location.hash!=='#'+page)history.replaceState(null,'','#'+page);
    restoring=true;
    try{window.NurAppBridge.navigate({page});}finally{restoring=false;}
  }
  window.addEventListener('hashchange',restore);
  window.addEventListener('nur-app-ready',()=>{
    document.querySelectorAll('.site-primary a').forEach(a=>pages.add(a.hash.slice(1)));
    document.body.dataset.sitePage='home';
    const city=document.querySelector('[data-template-id="city-name"]');
    const modal=document.getElementById('location-onboarding');
    let reopened=false;
    function openLocation(){reopened=true;modal.hidden=false;document.body.style.overflow='hidden';document.getElementById('onboarding-use-location')?.focus();}
    if(city&&modal){
      document.querySelector('.site-location')?.addEventListener('click',openLocation);
      const close=document.createElement('button');close.type='button';close.className='site-location';close.textContent='Kapat';close.style.marginTop='16px';
      close.addEventListener('click',()=>{modal.hidden=true;document.body.style.overflow='';document.querySelector('[data-template-id="city-name"]')?.focus();});
      document.getElementById('onboarding-location-status')?.after(close);
      city.setAttribute('role','button');city.tabIndex=0;city.setAttribute('aria-label','Konumu değiştir');city.style.cursor='pointer';
      city.addEventListener('click',openLocation);
      city.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();openLocation();}});
      modal.addEventListener('keydown',event=>{if(event.key==='Escape'&&reopened){modal.hidden=true;document.body.style.overflow='';city.focus();}});
    }
    const discover=document.querySelector('.site-discover');
    const primary=document.querySelector('.site-primary');
    const links=[...primary.querySelectorAll('a')];
    const overflow=[...discover.querySelectorAll('nav a')];
    for(const a of [...links,...overflow]){
      const id=a.hash.slice(1);
      const source=document.querySelector(`[data-menu-id="${id}"] .ai-menu-icon`)||document.querySelector(`[data-nav="${id}"] img`);
      const icon=document.createElement('span');icon.className='site-nav-icon';icon.setAttribute('aria-hidden','true');
      if(source){const copy=source.cloneNode(true);copy.removeAttribute('id');if(copy.tagName==='IMG')copy.alt='';icon.append(copy);}else icon.textContent='۞';
      const label=document.createElement('span');label.textContent=a.textContent;a.replaceChildren(icon,label);
    }
    let animation=null,closing=false;
    const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
    const panel=discover.querySelector('nav'),summary=discover.querySelector('summary');
    closeDrawer=()=>{
      if(!discover.open||closing)return;closing=true;animation?.cancel();summary.setAttribute('aria-expanded','false');
      if(reduced()){discover.open=false;closing=false;return;}
      animation=panel.animate([{opacity:1,transform:'translateY(0)'},{opacity:0,transform:'translateY(-10px)'}],{duration:150,easing:'ease-in',fill:'forwards'});
      animation.onfinish=()=>{discover.open=false;closing=false;animation.cancel();animation=null;};
    };
    summary.setAttribute('aria-expanded','false');
    summary.addEventListener('click',event=>{event.preventDefault();if(discover.open&&!closing){closeDrawer();return;}animation?.cancel();closing=false;discover.open=true;summary.setAttribute('aria-expanded','true');if(!reduced())animation=panel.animate([{opacity:0,transform:'translateY(-12px)'},{opacity:1,transform:'translateY(0)'}],{duration:220,easing:'ease-out'});});
    const groups=[];
    const addGroup=(label,ids)=>{
      const items=overflow.filter(a=>ids.includes(a.hash.slice(1))).sort((a,b)=>ids.indexOf(a.hash.slice(1))-ids.indexOf(b.hash.slice(1)));
      const heading=document.createElement('h3');heading.textContent=label;
      panel.append(heading,...items);groups.push({heading,items});
    };
    addGroup('Hızlı erişim',['home','quran','qibla','sermon']);
    document.querySelectorAll('#extra-groups section').forEach(group=>addGroup(group.querySelector('h3').textContent,[...group.querySelectorAll('[data-menu-id]')].map(el=>el.dataset.menuId).filter(id=>!['quran','qibla','sermon'].includes(id))));
    function fitNavigation(){
      const active=document.activeElement;links.forEach(a=>a.hidden=false);
      const available=primary.clientWidth;let used=0;
      links.forEach((a,i)=>{const width=a.getBoundingClientRect().width;const fits=used+width+(used?6:0)<=available; a.hidden=!fits;if(fits)used+=width+(used?6:0);overflow[i].hidden=fits;});
      groups.forEach(({heading,items})=>heading.hidden=items.every(a=>a.hidden));
      if(active?.hidden){summary.focus();}
      
    }
    new ResizeObserver(fitNavigation).observe(primary);document.fonts?.ready.then(fitNavigation);fitNavigation();
    document.addEventListener('click',event=>{if(!discover.contains(event.target))closeDrawer();});
    discover.addEventListener('keydown',event=>{if(event.key==='Escape'){closeDrawer();summary.focus();}});
    if(location.hash)restore();else history.replaceState(null,'','#home');
  });
})();

// Desktop mouse panning supplements the shared pinch/swipe and keyboard controls.
(()=>{
 function attach(){
  const area=document.getElementById('mushaf-viewport');if(!area)return false;
  let drag=null;
  area.addEventListener('pointerdown',event=>{
   if(event.pointerType!=='mouse'||event.button!==0||!area.querySelector('canvas'))return;
   drag={id:event.pointerId,x:event.clientX,y:event.clientY,left:area.scrollLeft,top:area.scrollTop};
   area.setPointerCapture(event.pointerId);area.classList.add('is-dragging');event.preventDefault();
  });
  area.addEventListener('pointermove',event=>{if(!drag||event.pointerId!==drag.id)return;area.scrollLeft=drag.left+drag.x-event.clientX;area.scrollTop=drag.top+drag.y-event.clientY;});
  const end=()=>{drag=null;area.classList.remove('is-dragging');};
  area.addEventListener('pointerup',end);area.addEventListener('pointercancel',end);area.addEventListener('lostpointercapture',end);
  return true;
 }
 function init(){if(attach())return;const observer=new MutationObserver(()=>{if(attach())observer.disconnect();});observer.observe(document.body,{childList:true});}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
