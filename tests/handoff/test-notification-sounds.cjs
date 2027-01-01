const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{
 const webRoot=path.resolve(process.argv[2]||'www');
 const server=require('node:http').createServer((q,r)=>{
  const f=path.resolve(webRoot,'.'+(q.url==='/'?'/index.html':q.url.split('?')[0]));
  if(!f.startsWith(webRoot+path.sep)||!fs.existsSync(f)){r.statusCode=404;return r.end()}
  r.setHeader('Content-Type',f.endsWith('.html')?'text/html; charset=utf-8':f.endsWith('.css')?'text/css':f.endsWith('.mp3')?'audio/mpeg':'text/javascript');
  fs.createReadStream(f).pipe(r);
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{
 browser=await chromium.launch({channel:'msedge',headless:true});
 const page=await browser.newPage({viewport:{width:390,height:840}});
 page.setDefaultTimeout(5000);
 await page.route('https://**/*',r=>r.abort());
 await page.goto('http://127.0.0.1:'+server.address().port);
 await page.waitForFunction(()=>window.NurAppBridge&&window.NurNotificationSounds);
 await page.evaluate(()=>{NurAppBridge.navigate({page:'home'});document.querySelectorAll('[id*="onboarding"],[id*="splash"]').forEach(e=>e.remove())});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.evaluate(()=>{NurAppBridge.navigate({page:'settings'});window.plays=0;const play=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){this.muted=true;this.addEventListener('playing',()=>plays++);return play.call(this)}});
await page.waitForTimeout(550);await page.click('[data-settings-panel=notifications]');await page.waitForTimeout(500);
const sounds=()=>page.evaluate(()=>['general','before','prayer'].map(c=>NurNotificationSounds.get(c).id));
const defaults=['bildirim_sesi_4','ezan_oncesi_1','ezan_vakti_1'];
assert.deepEqual(await sounds(),defaults);
assert.equal(await page.inputValue('#adhan-notification-time'),'10');
for(const width of [320,390,430]){
 await page.setViewportSize({width,height:790});
 for(const id of ['times','sounds','phone']){
  await page.click('#adhan-'+id+'-tab');
  const visible=page.locator('#settings-notifications-panel [role=tabpanel]:visible');
  assert.equal(await visible.count(),1);
  assert.equal(await visible.getAttribute('aria-labelledby'),'adhan-'+id+'-tab');
  assert.ok(await visible.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
 }
}
await page.keyboard.press('ArrowLeft');
await page.waitForSelector('#adhan-sounds:visible');
let count=0;
for(const cat of ['general','before','prayer']){
const box=page.locator('[data-sound-category='+cat+']');await box.locator('summary').click();
for(const option of await box.locator('[data-sound-id]:not([data-sound-id=system])').all()){
await option.click();await page.waitForFunction(n=>plays>=n,++count);assert.deepEqual(await sounds(),defaults);
}
}
assert.equal(count,9);
await page.click('[data-sound-id=ezan_vakti_2]');await page.click('[data-sound-category=prayer] button:last-child');
assert.equal((await sounds())[2],'ezan_vakti_2');
await page.click('[data-sound-category=general] summary');
await page.click('[data-sound-id=bildirim_sesi_1]');
await page.click('#adhan-times-tab');
assert.equal((await sounds())[0],defaults[0]);
assert.equal(await page.locator('#adhan-sounds details[open]').count(),0);
await page.selectOption('#adhan-notification-time','15');
await page.click('#adhan-sounds-tab');
const baseline=await page.evaluate(()=>{
 window.nativeCalls=[];
 NurNativeNotifications.isNative=()=>true;
 NurNativeNotifications.previewSystemSound=async(play,file)=>nativeCalls.push(play?file:'stop');
 return plays;
});
for(const [category,id] of [['before','ezan_oncesi_1'],['prayer','ezan_vakti_1']]){
 await page.click('[data-sound-category='+category+'] summary');
 await page.click('[data-sound-id='+id+']');
 assert.equal(await page.evaluate(()=>nativeCalls.at(-1)),'nur_'+id+'.mp3');
}
await page.click('#adhan-times-tab');
assert.equal(await page.evaluate(()=>nativeCalls.at(-1)),'stop');
assert.equal(await page.evaluate(()=>plays),baseline);
console.log('PASS native prayer previews bypass media and stop on tab change');
await page.reload();await page.waitForFunction(()=>window.NurNotificationSounds);
assert.equal((await sounds())[2],'ezan_vakti_2');assert.equal(await page.inputValue('#adhan-notification-time'),'15');
console.log('PASS 9 previews, defaults, Apply and persistence');
assert.deepEqual(await page.evaluate(async()=>{let calls=0;const n=NurNativeNotifications;n.isNative=()=>true;n.permission=()=>'prompt';n.requestPermission=async()=>{calls++;return true};n.sync=async()=>{};localStorage.setItem('nurFirstNotificationSetupV1','pending');await Promise.all([finishFirstNotificationSetup(),finishFirstNotificationSetup()]);await finishFirstNotificationSetup();return [calls,localStorage.nurFirstNotificationSetupV1]}),[1,'granted']);
assert.deepEqual(errors,[]);console.log('PASS first permission requested once');
}finally{await browser?.close();server.close()}})().catch(e=>{console.error(e.stack.slice(0,560));process.exitCode=1})
