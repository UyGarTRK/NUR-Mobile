/* Alignment feedback is local to the visible compass; never a background alarm. */
(function(){
 let context=null,entered=null,lastSample=0,latched=false,enabled=true;
 try{enabled=localStorage.getItem('nur.qibla.sound')!=='off';}catch{}
 const visible=()=>!document.hidden&&!document.getElementById('qibla-page')?.hidden;
 function reset(){entered=null;lastSample=0;latched=false;}
 function unlock(){try{const Audio=window.AudioContext||window.webkitAudioContext;if(Audio){context=context||new Audio();context.resume().catch(()=>{});}}catch{}}
 function chime(){if(!context||context.state!=='running')return;const t=context.currentTime;[659.25,880].forEach((f,i)=>{const o=context.createOscillator(),g=context.createGain();o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(0,t+i*.12);g.gain.linearRampToValueAtTime(.12,t+i*.12+.025);g.gain.exponentialRampToValueAtTime(.001,t+i*.12+.38);o.connect(g);g.connect(context.destination);o.start(t+i*.12);o.stop(t+i*.12+.4);});}
 function sample(delta,now=performance.now()){
  if(!visible()){reset();return false;}
  if(now-lastSample>700)entered=null;lastSample=now;
  const distance=Math.abs(delta);
  if(distance>10){entered=null;latched=false;return false;}
  if(distance>5){entered=null;return false;}
  if(entered===null)entered=now;
  if(now-entered>=900&&!latched){latched=true;if(enabled)chime();return true;}return false;
 }
 window.NurQiblaFeedback={reset,unlock,sample};
 document.addEventListener('visibilitychange',()=>{reset();if(document.hidden)context?.suspend().catch(()=>{});});
 document.addEventListener('DOMContentLoaded',()=>{
  const sound=document.getElementById('qibla-sound'),dialog=document.getElementById('qibla-calibration');sound.checked=enabled;
  sound.addEventListener('change',()=>{enabled=sound.checked;try{localStorage.setItem('nur.qibla.sound',enabled?'on':'off');}catch{}if(enabled)unlock();});
  document.getElementById('start-compass').addEventListener('click',unlock);
  document.getElementById('qibla-calibrate').addEventListener('click',()=>{unlock();window.NurQiblaControls.stop();reset();dialog.showModal();});
  document.getElementById('qibla-calibration-close').addEventListener('click',()=>dialog.close());
  document.getElementById('qibla-restart').addEventListener('click',()=>{dialog.close();unlock();reset();window.NurQiblaControls.start();});
 });
})();
