const paths={
 play:'<path fill="currentColor" d="M6 4v16l14-8Z"/>',pause:'<path fill="currentColor" d="M6 4h4v16H6zm8 0h4v16h-4z"/>',
 stop:'<rect x="5" y="5" width="14" height="14" rx="2" fill="currentColor"/>',
 back:'<path d="M4 4v6h6M4 10a8 8 0 1 1 .6 6"/><path d="M11 9v6l5-3z" fill="currentColor"/>',
 verse:'<path d="M4 11V8q0-3 3-3h12l-3-3m3 3-3 3M20 13v3q0 3-3 3H5l3 3m-3-3 3-3M11 10l2-1v6"/>',
 surah:'<path d="M4 11V8q0-3 3-3h12l-3-3m3 3-3 3M20 13v3q0 3-3 3H5l3 3m-3-3 3-3M8 10h8M8 14h8"/>',
 sequence:'<path d="M3 5h15M3 11h10M3 17h6M16 13v8l6-4z"/>',
 sound:'<path d="M3 9h4l5-4v14l-5-4H3zM16 9q3 3 0 6m3-9q6 6 0 12"/>',
 mute:'<path d="M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6"/>'
};
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+paths[k]+'</svg>';
const btn=(k,t)=>'<button class="'+k+'" data-action="'+k+'" title="'+t+'" aria-label="'+t+'">'+icon(k)+'</button>';
const meta='<div class="meta"><div class="title"></div><div class="sub"></div></div>',time='<div class="time"><span class="now"></span><input type="range" min="0" max="1000" value="0" aria-label="Zaman çizgisi" class="seek"><span class="end"></span></div>',
volume='<div class="volume">'+btn('sound','Sesi kapat')+'<input type="range" min="0" max="100" aria-label="Ses düzeyi" class="vol"><output></output></div>',
play=btn('play','Başlat'),stopBtn=btn('stop','Durdur'),back=btn('back','Ayeti baştan dinle'),
modes='<div class="modes">'+[['verse','Ayet tekrarı'],['surah','Sûre tekrarı'],['sequence','Sırayla devam et']].map(([k,t])=>'<button data-mode="'+k+'" aria-pressed="false">'+icon(k)+t+'</button>').join('')+'</div>',
bar=(...a)=>'<div class="transport">'+a.join('')+'</div>';

const designs=[meta+time+bar(back,play,stopBtn)+volume+modes,meta+time+bar(play,stopBtn,back,volume)+modes,
'<div class="dial">'+play+'</div>'+meta+time+bar(back,stopBtn,volume)+modes,meta+bar(back,play,stopBtn)+volume+time+modes,meta+play+time+bar(stopBtn,back,volume)+modes];
const clock=t=>[...(t>=3600?[Math.floor(t/3600)]:[]),Math.floor(t/60)%60,Math.floor(t%60)].map(n=>String(n).padStart(2,'0')).join(':');
