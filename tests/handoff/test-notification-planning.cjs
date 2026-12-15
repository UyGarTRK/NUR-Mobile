const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),path=require('path');
const html=fs.readFileSync(path.resolve(__dirname,'../../src/index.html'),'utf8');
for(const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){if(!/application\/json|src=/.test(match[1]))new vm.Script(match[2]);}
const source=html.slice(html.indexOf('    function buildAdhanPlan('),html.indexOf('    function syncAdhanNotificationBridge('));
const settings={enabled:true,leadMinutes:5,sound:false,vibration:true,prayers:{Fajr:true}};
const context=vm.createContext({adhanNotificationSettings:settings,prayerCalendarDays:new Map([['2030-01-02',[{key:'Fajr',label:'İmsak',time:'00:03'}]]])});
vm.runInContext(source,context);
function plan(at='2030-01-01T23:50:00+03:00'){return context.buildAdhanPlan(new Date(at));}
for(const lead of [0,5,10,15,30]){settings.leadMinutes=lead;const p=plan('2030-01-01T23:00:00+03:00');assert.equal(p.length,lead?2:1);assert.equal(p.filter(x=>x.category==='prayer').length,1);assert.equal(p.at(-1).at,Date.parse('2030-01-02T00:03:00+03:00'));}
settings.leadMinutes=5;assert.equal(plan('2030-01-02T00:00:00+03:00').length,1,'Elapsed reminder must not remove prayer notification');
settings.prayers.Fajr=false;assert.equal(plan().length,0);settings.prayers.Fajr=true;
settings.leadMinutes=5;const events=plan();
const nativeSource=html.match(/<script>\s*\/\* NUR: HTML preview and native Android permission\/notification bridge\. \*\/([\s\S]*?)<\/script>/)[1];
const calls={channels:[],scheduled:[],cancelled:[]};let pending=[];
const plugin={getPending:async()=>({notifications:pending}),checkPermissions:async()=>({display:'granted'}),checkExactNotificationSetting:async()=>({exact_alarm:'granted'}),createChannel:async c=>calls.channels.push(c),schedule:async({notifications})=>{calls.scheduled.push(notifications);pending=notifications;},cancel:async({notifications})=>calls.cancelled.push(notifications)};
const window={dispatchEvent:()=>{},Capacitor:{isNativePlatform:()=>true,registerPlugin:()=>plugin},NurNotificationSounds:{get:c=>({nativeFile:c==='prayer'?'nur_ezan_vakti_2.mp3':'nur_ezan_oncesi_1.mp3',label:c})}};
vm.runInNewContext(nativeSource,{window,document:{getElementById:()=>null,addEventListener:()=>{}},Date,Set,Number,Promise,console,Event});
(async()=>{
 await window.NurNativeNotifications.sync({...settings,plan:events});
 const notifications=calls.scheduled[0];assert.equal(notifications.length,2);
 assert.ok(notifications.every(n=>n.smallIcon==='ic_stat_nur' && n.largeIcon==='salat_notification_logo'));
 assert.equal(notifications.find(x=>x.extra.soundCategory==='prayer').sound,'nur_ezan_vakti_2.mp3');
 assert.equal(notifications.find(x=>x.extra.soundCategory==='before').sound,'nur_silent.wav');
 assert.equal(new Set(notifications.map(x=>x.id)).size,2);
 await window.NurNativeNotifications.sync({...settings,plan:[...events].reverse()});
 for(const n of calls.scheduled.at(-1))assert.equal(n.id,notifications.find(old=>old.extra.nurScheduledAt===n.extra.nurScheduledAt).id,'Alarm ID must not change when plan order changes');
 assert.ok(notifications.every(n=>n.isExactNotification&&n.schedule.allowWhileIdle));
 await window.NurNativeNotifications.sync({...settings,enabled:true,prayers:{Fajr:false},plan:[]});assert.equal(calls.cancelled[0].length,2);
 await window.NurNativeNotifications.sync({...settings,prayers:{Fajr:false},plan:[]});assert.equal(calls.cancelled[1].length,2,'Deselecting every prayer must cancel stale alarms');
 // Permission is granted after the first sync; no settings UI is initialized in this harness.
 const scheduleBeforeGrant=calls.scheduled.length;let allowed=false,requests=0;
 plugin.checkPermissions=async()=>({display:allowed?'granted':'denied'});
 plugin.requestPermissions=async()=>{requests++;allowed=true;return {display:'granted'};};
 await window.NurNativeNotifications.sync({...settings,enabled:false,plan:events});
 assert.equal(calls.scheduled.length,scheduleBeforeGrant);
 await window.NurNativeNotifications.requestPermission();
 assert.equal(requests,1);assert.equal(calls.scheduled.length,scheduleBeforeGrant+1,'Grant must arm latest plan without opening settings, ignoring legacy master=false');
 allowed=false;await window.NurNativeNotifications.refreshPermission();allowed=true;
 await window.NurNativeNotifications.refreshPermission();
 assert.equal(calls.scheduled.length,scheduleBeforeGrant+2,'Returning from system permission must rearm without settings');
 allowed=false;const requestBeforeTest=requests;assert.equal((await window.NurNativeNotifications.test()).ok,false);assert.equal(requests,requestBeforeTest,'Sound test must never request permission');allowed=true;
 assert.ok(!html.includes('id="adhan-notifications-enabled"'));
 plugin.schedule=async()=>{throw Error('simulated schedule failure');};const cancelled=calls.cancelled.length;
 await window.NurNativeNotifications.sync({...settings,plan:events});assert.equal(calls.cancelled.length,cancelled,'Scheduling failure must preserve existing alarms');
 pending=[{id:100000000,extra:{nurLocation:'manual:old'}}];const beforeLocationCancel=calls.cancelled.length;await window.NurNativeNotifications.sync({...settings,locationSignature:'manual:new',plan:[]});assert.equal(calls.cancelled.length,beforeLocationCancel+1,'Empty new-location plan must not retain old-location alarms');pending=[{id:100000000,extra:{nurLocation:'manual:new'}}];const same=calls.cancelled.length;await window.NurNativeNotifications.sync({...settings,locationSignature:'manual:new',plan:[]});assert.equal(calls.cancelled.length,same,'Temporary missing data must preserve same-location alarms');
 assert.ok(html.includes('Ön hatırlatma sesi'));assert.ok(html.includes('timeZone:"Europe/Istanbul"'));
 const control=path.resolve(__dirname,'../../../NUR-Namaz-Uygulamasi-v6-Kuran.html');
 if(fs.existsSync(control))assert.equal(fs.readFileSync(control,'utf8'),html);
 console.log('PASS: inline JS syntax; 5 timing options; midnight reminder; elapsed reminder; prayer selection; independent sounds; distinct IDs; all prayer selections off; failed scheduling preserves alarms; control-copy equality');
})().catch(e=>{console.error(e);process.exitCode=1});
