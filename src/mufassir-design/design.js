/* Scoped presentation only: source biographies and work descriptions remain intact. */
(()=>{function init(){
 const reader=document.getElementById('mufassir-reader');if(!reader||reader.dataset.medallion)return;reader.dataset.medallion='true';
 const profile=reader.querySelector('.mufassir-profile'),title=document.getElementById('mufassir-reader-title'),top=reader.querySelector('.mufassir-profile-top');
 const hero=document.createElement('div');hero.className='mb-hero';
 const badge=document.createElement('div');badge.className='mb-medallion';badge.setAttribute('aria-hidden','true');hero.append(badge,title,top,document.getElementById('mufassir-reader-tags'));profile.prepend(hero);
 const back=document.getElementById('mufassir-reader-back');back.setAttribute('aria-label','Müfessirler listesine dön');const label=document.createElement('span');label.textContent='Müfessirler';back.append(label);
 function localizeBack(){label.textContent=SalatUI.t('Müfessirler');back.setAttribute('aria-label',SalatUI.t('Müfessirler listesine dön'))}
 localizeBack();window.addEventListener('salat-language-change',localizeBack);
 const panels=[document.getElementById('mufassir-reader-bio').closest('section'),document.getElementById('mufassir-reader-importance').closest('section'),document.getElementById('mufassir-reader-works').closest('section')];
 const tabs=document.createElement('div');tabs.className='mb-tabs';tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label','Biyografi bölümleri');hero.after(tabs);
 const labels=['Hayatı','Yöntemi','Eserleri'];let active=0;
 panels.forEach((panel,i)=>{panel.id='mb-panel-'+i;panel.classList.add('mb-panel');panel.setAttribute('role','tabpanel');panel.setAttribute('aria-labelledby','mb-tab-'+i);panel.tabIndex=0;const b=document.createElement('button');b.type='button';b.id='mb-tab-'+i;b.textContent=labels[i];b.setAttribute('role','tab');b.setAttribute('aria-controls',panel.id);b.addEventListener('click',()=>select(i));tabs.append(b);});
 function select(i,focus=false){active=i;panels.forEach((p,n)=>p.hidden=n!==i);[...tabs.children].forEach((b,n)=>{b.setAttribute('aria-selected',String(n===i));b.tabIndex=n===i?0:-1;});if(focus)tabs.children[i].focus();}
 tabs.addEventListener('keydown',e=>{let next=active;if(e.key==='ArrowRight')next=(active+1)%3;else if(e.key==='ArrowLeft')next=(active+2)%3;else if(e.key==='Home')next=0;else if(e.key==='End')next=2;else return;e.preventDefault();select(next,true);});
 function decorate(){
  if(reader.hidden)return;
  reader.querySelectorAll('.mufassir-work').forEach(work=>{if(work.querySelector('details'))return;const details=document.createElement('details'),summary=document.createElement('summary');summary.append(work.querySelector('.mufassir-work-head'));details.append(summary);const p=work.querySelector('p');if(p)details.append(p);work.append(details);});
  select(0);
 }
 new MutationObserver(decorate).observe(reader,{attributes:true,attributeFilter:['hidden']});
 new MutationObserver(decorate).observe(title,{childList:true});select(0);decorate();
}if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();})();
