window.createSalatEducation=options=>{
 const page=document.getElementById('education-page'),library=document.getElementById('education-library');
 let frame,api,pending=[],timer,last='',queue=Promise.resolve(),status='';
 const read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}};
 const progress=()=>read('nurGuidedTrainingV1:salat-center-v1')?.progress||{};
 const device=()=>read('salat.edu.local.v1:'+(localStorage.getItem('nurAccountOwnerV2')||'guest'))||{};
 const plugin=name=>window.Capacitor?.Plugins?.[name]||window.Capacitor?.registerPlugin?.(name);
 const bridge=window.SalatEducation={...options,plugin,
  visible:()=>!page.hidden,
  top(){window.scrollTo({top:page.getBoundingClientRect().top+window.scrollY,behavior:'instant'})},
  open(id,sub){
   pending=[id,sub];
   if(api)return api.open(id,sub);
   if(frame)return;
   frame=document.createElement('iframe');
   frame.title=window.SalatUI.language==='en'?'Learning Centre':'Eğitim Merkezi';frame.id='salat-education';frame.src='education/index.html';
   frame.style.cssText='display:block;width:100%;border:0;height:420px';
   library.hidden=true;page.append(frame);
  },
  lesson(id){this.open(pending[0],id)},
  register(list){
   const original=options.data().courses;
   this.catalog=list.map(c=>{
    const prev=original.find(x=>x.id===c.id);
    return {...prev,...c,lessons:c.lessons.map(l=>({...l,...prev?.lessons.find(x=>x.id===l.id)}))};
   });
  },
  ready(controller){
   api=controller;this.register(api.list);api.open(...pending);
  },
  statistics(){if(this.catalog)return {completed:progress().done?.length||0,total:this.catalog.reduce((n,c)=>n+c.lessons.length,0)}},
  leave(){api?.stop()},
  back(){return this.visible()&&!!api?.back()},
  showStatus(){const slot=frame?.contentDocument?.getElementById('calendarSlot');if(slot)slot.textContent=status},
  remind(force=false){
   if(!window.Capacitor?.isNativePlatform?.())return;
   clearTimeout(timer);
   timer=setTimeout(()=>{queue=queue.then(()=>schedule(force)).catch(()=>{last='';status='Telefon hatırlatması planlanamadı. Bildirim izinlerini kontrol et.'}).finally(()=>bridge.showStatus())},200);
  }
 };
 window.addEventListener('salat-language-change',()=>{if(frame)frame.title=window.SalatUI.language==='en'?'Learning Centre':'Eğitim Merkezi';bridge.remind(true)});
 if(window.salatCourseIndex)bridge.register(window.salatCourseIndex);
 async function schedule(force){
  const n=plugin('LocalNotifications'),p=device().plan,now=new Date(),day=Math.floor(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/86400000);
  const data=progress(),goal=data.plan||p,hit=goal&&data.journal?.[day]?.[goal.kind]?.length>=goal.target;
  const english=window.SalatUI.language==='en';const key=JSON.stringify([day,p,hit,english]);
  if(!force&&last===key)return;
  status='';
  const wanted=new Map(),start=320000000;
  if(p?.on&&(await n.checkPermissions()).display==='granted'){
   const [h,m]=p.time.split(':').map(Number);
   for(let i=0;i<28;i++){
    const at=new Date(now.getFullYear(),now.getMonth(),now.getDate()+i,h,m);
    if(at<=now||(!i&&hit)||!p.days.includes(at.getDay()))continue;
    wanted.set(start+(day+i)%1000,at);
   }
  }else if(p?.on)status='Telefon bildirimleri kapalı. Salât bildirim iznini kontrol et.';
  const cancel=[];
  for(const item of (await n.getPending()).notifications){
   if(item.id<start||item.id>=start+1000)continue;
   if(wanted.has(item.id)&&wanted.get(item.id).getTime()===item.extra?.at&&!!item.extra?.english===english)wanted.delete(item.id);
   else cancel.push({id:item.id});
  }
  if(cancel.length)await n.cancel({notifications:cancel});
  if(wanted.size){
   const channelId='salat-education';
   await n.createChannel({id:channelId,name:english?'Study reminders':'Eğitim hatırlatmaları',importance:3});
   await n.schedule({notifications:Array.from(wanted,([id,at])=>({id,channelId,title:english?'Salât · Learning Centre':'Salât · Eğitim Merkezi',body:english?'Resume your daily study where you left off.':'Günlük çalışmana kaldığın yerden devam et.',smallIcon:'ic_stat_nur',largeIcon:'salat_notification_logo',schedule:{at,allowWhileIdle:true},extra:{english,salatContent:1,route:{page:'education',kind:'study'},at:at.getTime()}}))});
  }
  last=key;
 }
 window.addEventListener('nur-widget-account-changed',()=>{
  bridge.leave();frame?.remove();frame=api=null;bridge.remind(true);if(bridge.visible())bridge.open();
 });
 window.addEventListener('nur-notification-permission',()=>bridge.remind(true));
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)bridge.remind(true)});
 bridge.remind(true);
};
