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
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const date=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Istanbul'}).format(new Date()).replaceAll('/','-');
 const day={date:{gregorian:{date}},timings:{Fajr:'05:20',Sunrise:'06:40',Dhuhr:'12:24',Asr:'15:30',Maghrib:'18:01',Isha:'19:22'}};
 let down=false;
 await page.route('https://**/*',route=>{
  const u=new URL(route.request().url()),send=json=>route.fulfill({json,headers:{'access-control-allow-origin':'*'}});
  if(u.hostname==='api.turkiyeapi.dev')return send({data:[u.pathname.includes('districts')?{id:2,name:'Bucak'}:{id:15,name:'Burdur'}]});
  if(u.hostname==='api.bigdatacloud.net')return send({city:'Antalya',principalSubdivision:'Antalya'});
  if(u.hostname==='api.aladhan.com'&&!down&&u.pathname.includes('calendar'))return send({data:[day]});
  return route.abort();
 });
 await page.goto('http://127.0.0.1:'+server.address().port);
 await page.waitForFunction(()=>window.NurDeviceLocation&&window.NurAppBridge);
 await page.evaluate(()=>{
  document.querySelectorAll('[id*="splash"]').forEach(e=>e.remove());
  window.mock={enabled:false,allowed:false,requests:0,attempts:0};
  const access={
   checkPermissions:async()=>({coarseLocation:mock.allowed?'granted':'denied',location:'denied'}),
   requestPermissions:async()=>{mock.requests++;return access.checkPermissions()},
   servicesEnabled:async()=>({enabled:mock.enabled}),
   openSettings:async({app})=>{if(app)mock.allowed=true;else mock.enabled=true;}
  };
  const geo={getCurrentPosition:async opts=>{
   if(opts.enableHighAccuracy)throw Error('requires precise permission');
   mock.attempts++;
   if(!mock.enabled)throw {code:'OS-PLUG-GLOC-0009'};
   if(mock.attempts===2)throw {code:'OS-PLUG-GLOC-0010'};
   return {coords:{latitude:36.89,longitude:30.7}};
  }};
  window.capacitorExports=null;window.Capacitor={isNativePlatform:()=>true,registerPlugin:name=>name==='NurLocationAccess'?access:geo};
  window.NurNativeNotifications.isNative=()=>false;
  window.NurNativeNotifications.sync=async()=>{};
 });
 const click=s=>page.locator(s).click();
 await click('#onboarding-use-location');
 await page.waitForFunction(()=>document.querySelector('#nur-location-settings')?.textContent.includes('izin'));
 await click('#nur-location-settings');
 await page.waitForFunction(()=>document.querySelector('#nur-location-settings')?.textContent.includes('Konum ayar'));
 await click('#nur-location-settings');
 await page.waitForFunction(()=>document.querySelector('#location-onboarding').hidden);
 const current=()=>page.evaluate(()=>parseSavedLocation());
 assert.equal((await current()).type,'auto');
 assert.deepEqual(await page.evaluate(()=>[mock.requests,mock.attempts]),[1,3]);
 console.log('PASS permission settings, coarse-only, disabled service, timeout retry, calendar fallback');
 await page.evaluate(()=>NurAppBridge.navigate({page:'settings'}));
 await click('[data-settings-panel=location]');
 await click('#place-manual');
 assert.ok(await page.isVisible('#settings-save-location'));
 await click('#place-new');
 assert.equal(await page.isVisible('#settings-save-location'),false);
 await page.selectOption('#settings-province','15');await page.selectOption('#settings-district','2');
 await click('#settings-add-location');await click('#place-new');await click('#settings-add-location');
 assert.equal(await page.locator('#saved-places-list>div').count(),1);
 assert.equal((await current()).type,'auto');
 down=true;
 await click('#saved-places-list button:first-of-type');
 await page.waitForFunction(()=>document.querySelector('#settings-location-status').textContent.includes('alınamadı'));
 assert.equal((await current()).type,'auto');
 down=false;
 await click('#saved-places-list button:first-of-type');
 await page.waitForFunction(()=>parseSavedLocation().type==='manual');
 assert.equal((await current()).district,'Bucak');
 await click('#settings-auto-location');
 await page.waitForFunction(()=>parseSavedLocation().type==='auto');
 await click('#saved-places-list button:last-of-type');
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage.salatExtraPlacesV1).length),0);
 assert.equal((await current()).type,'auto');
 assert.deepEqual(errors,[]);
 console.log('PASS save, duplicate, failure preserves active, switch, automatic, remove');
 }catch(e){console.log(await browser.contexts()[0].pages()[0].evaluate(()=>[document.querySelector('#onboarding-location-status')?.textContent,window.mock,document.querySelector('#settings-location-status')?.textContent]));throw e}
 finally{await browser?.close();server.close()}
})().catch(e=>{console.error(e.stack.slice(0,850));process.exitCode=1})