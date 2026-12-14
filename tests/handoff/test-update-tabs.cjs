const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{
 const server=require('node:http').createServer((q,r)=>{
  const f=path.resolve('www','.'+(q.url==='/'?'/index.html':q.url.split('?')[0]));
  if(!f.startsWith(path.resolve('www')+path.sep)||!fs.existsSync(f)){r.statusCode=404;return r.end()}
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
await page.evaluate(()=>NurAppBridge.navigate({page:'settings'}));
await page.click('[data-settings-panel=updates]');await page.waitForTimeout(550);
for(const width of [390,320,430]){
 await page.setViewportSize({width,height:844});
 await page.click('#update-check-tab');
 await page.waitForFunction(()=>document.querySelector('.update-art img').naturalWidth>0);
 assert.ok(await page.isVisible('#nur-check-updates'));
 assert.equal(await page.isVisible('#nur-release-list'),false);
 for(const tab of ['check','notes']){
  await page.click('#update-'+tab+'-tab');
  const panel=page.locator('#update-'+tab+'-panel');
  assert.ok(await panel.isVisible());
  assert.ok(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  if(width===390){await page.evaluate(()=>document.querySelector('#settings-page .page-heading').scrollIntoView());await page.waitForTimeout(500);await page.screenshot({path:'../../update-'+tab+'.png'});}
 }
 assert.ok(await page.locator('#nur-release-list article').count()>1);
 await page.keyboard.press('ArrowLeft');assert.ok(await page.isVisible('#nur-check-updates'));
}
assert.deepEqual(errors,[]);console.log('PASS tab navigation, art and release entries 320/390/430');
}finally{await browser?.close();server.close()}})().catch(e=>{console.error(e.stack.slice(0,650));process.exitCode=1})