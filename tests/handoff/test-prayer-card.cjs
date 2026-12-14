const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');
const html=fs.readFileSync(path.resolve(__dirname,'../../src/index.html'),'utf8');const script=html.match(/<script id="nur-prayer-card-controller">([\s\S]*?)<\/script>/)[1];
async function setup({native=false,granted=true,saved=null,state={style:3,enabled:false,permission:true},fail=false}={}){
 const events={},nodes={};const element=()=>({checked:false,disabled:false,textContent:'',innerHTML:'',listeners:{},addEventListener(k,f){this.listeners[k]=f;}});for(const id of ['prayer-card-enabled','prayer-card-status','prayer-card-preview'])nodes[id]=element();const radios=[1,2,3,4,5,6].map(value=>({...element(),value:String(value)}));const data={location:'Test konum',days:[]},stored=new Map(saved?[['nurPrayerCardPersonalizationV1',JSON.stringify(saved)]]:[]),calls=[];
 const plugin={state:async()=>state,sync:async args=>{calls.push(['sync',args]);},configure:async args=>{calls.push(['configure',args]);if(fail)throw Error('test failure');return {...args,permission:granted};}};
 const document={hidden:false,getElementById:id=>nodes[id],querySelectorAll:()=>radios,addEventListener:(k,f)=>events[k]=f};const window={Capacitor:{isNativePlatform:()=>native,registerPlugin:()=>plugin},NUR_PRAYER_CARD_DATA:data,NurNativeNotifications:{permission:()=>granted?'granted':'denied'},addEventListener:(k,f)=>events[k]=f};vm.runInNewContext(script,{window,document,localStorage:{getItem:k=>stored.get(k)||null,setItem:(k,v)=>stored.set(k,v)},Promise});events.DOMContentLoaded();await new Promise(setImmediate);return {nodes,radios,stored,calls,events};
}
(async()=>{
 let x=await setup();assert(x.radios[3].checked);assert(x.nodes['prayer-card-enabled'].checked);
 for(const n of [4,5,6]){
  await x.radios[n-1].listeners.change();
  assert.equal(JSON.parse(x.stored.get('nurPrayerCardPersonalizationV1')).style,n);
  assert.match(x.nodes['prayer-card-preview'].innerHTML,/salat-theme/);
 }
 await x.radios[0].listeners.change();assert.equal(JSON.parse(x.stored.get('nurPrayerCardPersonalizationV1')).style,1);x=await setup({saved:JSON.parse(x.stored.get('nurPrayerCardPersonalizationV1'))});assert(x.radios[0].checked);
 x=await setup({native:true,state:{enabled:true,style:4,permission:true}});
 assert(x.radios[3].checked&&x.nodes['prayer-card-enabled'].checked);
 await x.events['nur-notification-permission']();await new Promise(setImmediate);
 assert.equal(x.calls.filter(c=>c[0]==='sync').length,2);
 x=await setup({native:true,granted:false});await x.nodes['prayer-card-enabled'].listeners.change({target:{checked:true}});assert(!x.calls.some(c=>c[0]==='configure'));assert(!x.nodes['prayer-card-enabled'].checked);
 x=await setup({native:true});await x.radios[1].listeners.change();assert(x.calls.some(c=>c[0]==='configure'&&c[1].style===2));await x.nodes['prayer-card-enabled'].listeners.change({target:{checked:true}});assert(x.nodes['prayer-card-enabled'].checked);await x.nodes['prayer-card-enabled'].listeners.change({target:{checked:false}});assert(!x.nodes['prayer-card-enabled'].checked);assert(x.calls.some(c=>c[0]==='sync'));
 x=await setup({native:true,fail:true});await x.radios[0].listeners.change();assert(x.radios[2].checked);assert.match(x.nodes['prayer-card-status'].textContent,/uygulanamadı/);
 x=await setup({native:true,saved:{enabled:true,style:1},state:{enabled:false,style:1,permission:true}});assert(!x.nodes['prayer-card-enabled'].checked);assert(x.radios[0].checked);
 console.log('PASS: emerald default, three themes, persistence, permission denial, native design sync, enable/disable, failure rollback, native hide reconciliation');
})().catch(e=>{console.error(e);process.exitCode=1});
