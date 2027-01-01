(()=>{
 const register=window.capacitorExports?.registerPlugin||window.Capacitor?.registerPlugin;
 const native=window.Capacitor?.isNativePlatform?.();
 if(native)window.SalatTilavetPlugin=register?register('SalatTilavet'):window.Capacitor.Plugins.SalatTilavet;
 const key='salat.tilavet.theme',panel=document.getElementById('tilavet-settings');
 const en=()=>document.documentElement.lang.startsWith('en');
 function render(){
  const labels=en()?['Classic Medallion','Soft Cream','Emerald Dial','Two Tone','Night List']:['Klasik Madalyon','Sade Krem','Zümrüt Kadran','Çift Renk','Gece Listesi'];
  panel.innerHTML='<h3>'+(en()?'Recitation player':'Tilavet oynatıcısı')+'</h3>'+labels.map((name,i)=>{
   const k='abcde'[i];
   return '<div class="tv-row"><label><input type="radio" name="tv-theme" value="'+k+'"><i class="tv-'+k+'">▶</i>'+name+'</label><button type="button" data-pin="'+i+'" aria-label="'+name+' widget">＋ Widget</button></div>';
  }).join('')+'<p role="status"></p><button type="button" class="action-btn" id="tv-test">'+(en()?'Open player':'Oynatıcıyı aç')+'</button>';
  const k=localStorage.getItem(key);
  panel.querySelectorAll('input')[/^[a-e]$/.test(k)?'abcde'.indexOf(k):1].checked=true;
  panel.querySelector('#tv-test').onclick=window.openSalatTilavet;
 }
 panel.onchange=e=>{if(e.target.name==='tv-theme')localStorage.setItem(key,e.target.value)};
 panel.onclick=async e=>{
  if(!e.target.hasAttribute('data-pin'))return;
  let ok=false;
  try{ok=(await window.SalatTilavetPlugin.pin({index:+e.target.dataset.pin})).ok}catch{}
  panel.querySelector('p').textContent=ok?(en()?'Confirm on your home screen.':'Ana ekrana eklemeyi onaylayın.'):(en()?'On Android, long press the home screen and choose Widgets → Salât.':'Android ana ekranına basılı tutun → Widget’lar → Salât.');
 };
 const dialog=document.createElement('dialog');
 dialog.id='tv-dialog';
 document.body.append(dialog);
 window.openSalatTilavet=()=>{
  if(dialog.open)return;
  dialog.innerHTML='<button type="button">← '+(en()?'Back':'Geri')+'</button><iframe title="Tilavet" src="tilavet/index.html?lang='+(en()?'en':'tr')+'"></iframe>';
  dialog.querySelector('button').onclick=()=>dialog.close();
  dialog.showModal();
 };
 dialog.onclose=()=>{if(!dialog.open)dialog.replaceChildren()};
 document.getElementById('tilavet-open').onclick=window.openSalatTilavet;
 document.getElementById('tilavet-tab').addEventListener('click',render);
 render();
})();

