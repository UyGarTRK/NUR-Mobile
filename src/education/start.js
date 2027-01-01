const languageChanged=()=>{refreshNavigation();if(root.querySelector("#goalStats"))root.querySelector("#goalStats").innerHTML=goalStats();if(state.course===3&&lesson&&root.querySelector('#entry:disabled'))reviewStep()};
parent.addEventListener('salat-language-change',languageChanged);
window.addEventListener('pagehide',()=>parent.removeEventListener('salat-language-change',languageChanged));
try{
 initMobile();
 publish();
 const main=document.querySelector('main');
 new ResizeObserver(()=>{
  if(host.visible())frameElement.style.height=Math.ceil(main.getBoundingClientRect().height+4)+'px';
 }).observe(main);
 document.addEventListener('click',e=>{
  const link=e.target.closest('a[href]');if(!link)return;
  const u=new URL(link.href);
  if(u.hostname==='kuran.diyanet.gov.tr'&&u.pathname==='/kuran'){
   e.preventDefault();
   parent.NurAppBridge.navigate({page:'quran',kind:'quran-verse',surah:+u.searchParams.get('sure'),ayah:+u.searchParams.get('ayet')});
  }
 });
}catch(error){
 root.textContent=eduText('Eğitim Merkezi açılamadı. Kayıtların korunuyor. Lütfen tekrar dene.');
 throw error;
}
async function shareCertificate(c,name,date,button){
 if(!parent.Capacitor?.isNativePlatform?.()){window.print();return}
 button.disabled=true;
 try{
  const canvas=document.createElement('canvas');canvas.width=1440;canvas.height=980;
  const ctx=canvas.getContext('2d');ctx.fillStyle='#fff9ea';ctx.fillRect(0,0,1440,980);
  ctx.strokeStyle='#ba9145';ctx.lineWidth=5;ctx.strokeRect(32,32,1376,916);ctx.strokeRect(48,48,1344,884);
  ctx.textAlign='center';
  function line(s,y,size,color='#102841'){ctx.font='bold '+size+'px "Playfair Display",serif';ctx.fillStyle=color;ctx.fillText(y===418?s:eduText(s),720,y,1260)}
  line('SALÂT · UYGAR MEDYA',155,38,'#906620');line('Tamamlanma Belgesi',285,78);line(name,418,62,'#906620');
  line('Salât Eğitim Merkezi’nde',510,38);line(c.title,590,52);line('eğitiminin '+c.lessons.length+' dersini tamamladı.',665,38);line(date,760,36);
  line('Kişisel çalışma kaydıdır. Resmî yeterlilik belgesi değildir.',862,26);
  const fs=host.plugin('Filesystem'),path='Salat-Egitim.png';
  const {uri}=await fs.writeFile({path,directory:'CACHE',data:canvas.toDataURL().split(',')[1]});
  try{await host.plugin('Share').share({files:[uri],title:eduText(c.title)})}finally{await fs.deleteFile({path,directory:'CACHE'})}
 }catch{button.textContent='Tekrar paylaş'}finally{button.disabled=false}
}
