const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('assert/strict');
(async()=>{const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.pdf':'application/pdf','.wasm':'application/wasm','.woff2':'font/woff2','.svg':'image/svg+xml','.png':'image/png'};const server=require('http').createServer((q,r)=>{try{const file=path.resolve(process.env.NUR_TEST_WEB_TARGET||'www','.'+(q.url==='/'?'/index.html':decodeURIComponent(q.url.split('?')[0])));r.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream');r.end(fs.readFileSync(file));}catch{r.statusCode=404;r.end();}});await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({channel:'msedge',headless:true});try{
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true});const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')console.log('console',m.text().slice(0,150))});await page.route('https://**/*',r=>r.abort());
 await page.route('https://api.alquran.cloud/v1/surah',r=>r.fulfill({json:{data:Array.from({length:114},(_,i)=>({number:i+1,englishName:'Sûre '+(i+1),name:['الفاتحة','البقرة','آل عمران','النساء','المائدة','الأنعام'][i]||'سورة',numberOfAyahs:[7,286,200,176,120,165][i]||2,revelationType:'Meccan'}))}}));
 await page.route('https://api.quran.com/api/v4/chapters?language=tr',r=>r.fulfill({json:{chapters:Array.from({length:114},(_,i)=>({id:i+1,revelation_order:i===95?1:i===0?96:i+1,name_simple:'Sûre '+(i+1)}))}}));
 await page.route('https://api.alquran.cloud/v1/surah/*/editions/*',r=>r.fulfill({json:{data:['quran-simple','tr.diyanet'].map(identifier=>({edition:{identifier},ayahs:[1,2].map(n=>({number:n,numberInSurah:n,text:'Test '+n}))}))}}));
 await page.goto('http://127.0.0.1:'+server.address().port);await page.waitForFunction(()=>window.NurAppBridge&&window.NurMushaf);
 await page.evaluate(()=>{document.getElementById('location-onboarding').hidden=true;document.body.style.overflow='';document.getElementById('nur-greeting').hidden=true;document.getElementById('nur-native-splash')?.remove();window.NurAppBridge.navigate({page:'quran'});});

 await page.locator('#quran-first-meal-select').selectOption('tr.diyanet');await page.locator('#quran-first-meal-continue').click();await page.locator('#quran-offline-offer').waitFor({state:'visible'});
 await page.locator('[data-later]').click();await page.click('#quran-start-reading');
 await page.locator('#quran-surah-list button').first().waitFor();
 await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(650);
 for(const [width,height] of [[390,844],[320,640],[844,390],[768,1024]]){
  await page.setViewportSize({width,height});
  const position=()=>page.evaluate(()=>[window.scrollY,document.querySelector('[data-quran-order]').getBoundingClientRect().top]);
  await page.evaluate(()=>window.scrollBy({top:document.querySelector('[data-quran-order]').getBoundingClientRect().top-95,behavior:'instant'}));
  await page.waitForTimeout(180);
  const before=await position();assert(before[0]>0);
  for(const order of ['revelation','revelation','mushaf']){
   const button=page.locator('[data-quran-order='+order+']');
   await button.tap();
   await page.waitForTimeout(320);
   const after=await position();
   assert.deepEqual(after,before,'Scroll changed '+width+' '+order+' '+before+' -> '+after);
   assert.equal(await button.getAttribute('aria-pressed'),'true');
   assert.equal(await page.locator('#quran-surah-list button').count(),114);
   assert.match(await page.locator('#quran-surah-list button').first().getAttribute('aria-label'),order==='mushaf'?/Mushaf 1 ·/:/Mushaf 96$/);
  }
 }
 assert.deepEqual(errors,[]);console.log('PASS: Mushaf and revelation order, repeated tap, stable scroll and button position at four viewport sizes');
 }finally{await browser.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1});