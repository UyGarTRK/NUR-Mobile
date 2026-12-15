const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('assert/strict');
(async()=>{const root=path.resolve(__dirname,'../..');const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.json':'application/json','.svg':'image/svg+xml','.woff2':'font/woff2'};const server=require('http').createServer((q,r)=>{try{const f=path.join(root,'www',q.url==='/'?'index.html':decodeURIComponent(q.url.split('?')[0]));r.setHeader('Content-Type',types[path.extname(f)]||'application/octet-stream');r.end(fs.readFileSync(f));}catch{r.statusCode=404;r.end();}});await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;try{
browser=await chromium.launch({channel:'msedge',headless:true});const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true});const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.route('https://**/*',r=>r.abort());
// Mock the notification transport only, leaving the installed UI and navigation in place.
await page.route('http://127.0.0.1:*/',async route=>{
 const html=fs.readFileSync(path.join(root,'www/index.html'),'utf8');
 await route.fulfill({contentType:'text/html',body:html.replace('if(native()){try{startContentAlerts(notify());',
 'if(true){try{startContentAlerts(window.fake);window.grant=value=>{permission=value;window.dispatchEvent(new Event("nur-notification-permission"))};')});
});
await page.addInitScript(()=>{
 window.events=[];window.pending=new Map();
 window.fake={
 addListener:(key,fn)=>window.tap=notification=>fn({actionId:'tap',notification}),
 getPending:async()=>({notifications:[...pending.values()]}),
 createChannel:async()=>{},
 cancel:async({notifications})=>notifications.forEach(x=>pending.delete(x.id)),
 schedule:async({notifications})=>notifications.forEach(x=>{events.push(x);pending.set(x.id,x);})
 };
});
await page.clock.setFixedTime(new Date(2026,11,14,11));
await page.goto('http://127.0.0.1:'+server.address().port);
await page.waitForFunction(()=>window.grant,{},{timeout:5000});
await page.evaluate(()=>{document.getElementById('location-onboarding').hidden=true;grant('denied')});
assert.equal(await page.evaluate(()=>events.length),0);
await page.evaluate(()=>grant('granted'));
await page.waitForFunction(()=>events.length>=12,{},{timeout:5000});
const planned=await page.evaluate(()=>events.map(n=>n.extra.route.kind));
await page.evaluate(()=>grant('granted'));
assert.equal(await page.evaluate(()=>events.length),planned.length);
for(const [kind,sel] of Object.entries({story:'#story-viewer',dua:'#dua-reader','hadith-read':'#hadith-reading-view',tasbihat:'#tasbihat-reader',mufassir:'#mufassir-reader'})){
 assert.ok(planned.includes(kind),kind);
 const ok=await page.evaluate(async({kind,sel})=>{
  const n=events.find(x=>x.extra.route.kind===kind);
  await tap(n);
  if(kind==='hadith-read'&& !document.querySelector(sel).textContent.includes(n.extra.route.ref))return false;
  if(kind==='story'&&!n.body.startsWith(ayetStories[storyIndex][0].title))return false;
  return !document.querySelector(sel).hidden&&n.body.length>0&&n.id>200000000;
 },{kind,sel});assert.ok(ok,kind);
}
await page.evaluate(()=>{
 const date=dateKey(new Date());
 sermonArchive.unshift({date,title:'Yeni hutbe',text:'Hutbe metni',summary:'Yeni özet'});
 NurAgenda.records().unshift({id:'test',title:'Yeni haber',time:Date.now(),summary:'Özet',category:'Haber',live:true,paragraphs:['Özet'],source:'Diyanet'});
 for(let i=0;i<2;i++)window.dispatchEvent(new Event('salat-content-refresh'));
});
await page.waitForFunction(()=>events.some(n=>n.extra.route.kind==='article'),{},{timeout:4000});
assert.equal(await page.evaluate(()=>events.length),planned.length+2);
for(const kind of ['sermon','article']){
 await page.evaluate(kind=>tap(events.find(n=>n.extra.route.kind===kind)),kind);
 assert.equal(await page.locator('#'+(kind==='sermon'?'sermon':'agenda')+'-reader-title').textContent(),kind==='sermon'?'Yeni hutbe':'Yeni haber');
}
await page.evaluate(()=>document.querySelector('[data-content-alert=stories]').click());
assert.equal(await page.evaluate(()=>[...pending.values()].some(n=>n.extra.route.kind==='story')),false);
const historyResult=await page.evaluate(async()=>{
 const items=[...pending.values()].filter(n=>n.extra.route.kind==='historyToday');
 const msg=items.find(n=>n.extra.route.id.endsWith('-05-29'));
 await tap(msg);
 const selected=document.querySelector('#history-today-page input').value;
 document.querySelector('[data-content-alert=historyToday]').click();
 return [items.length,new Set(items.map(n=>n.id)).size,selected===msg.extra.route.id,msg.body.includes('İstanbul'),document.querySelector('#history-today-page h3').textContent,items.every(n=>!n.schedule||n.schedule.at.getHours()===10)];
});
assert.deepEqual(historyResult,[28,28,true,true,'İstanbul’un fethi',true]);
assert.equal(await page.evaluate(()=>[...pending.values()].some(n=>n.extra.route.kind==='historyToday'&&n.schedule)),false);
await page.clock.setFixedTime(new Date(2026,11,15,12));
await page.evaluate(()=>document.querySelector('[data-content-alert=historyToday]').click());
await page.waitForFunction(()=>events.some(n=>n.extra.route.id==='2026-12-15'&&!n.schedule),{},{timeout:3000});
await page.evaluate(()=>grant('granted'));
assert.equal(await page.evaluate(()=>events.filter(n=>n.extra.route.id==='2026-12-15'&&!n.schedule).length),1);
assert.deepEqual(errors,[]);
console.log('PASS: content previews, permission, deduplication, reader links, disabling stories.');
}finally{await browser?.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});

