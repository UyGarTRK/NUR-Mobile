const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('assert/strict');
(async()=>{const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.pdf':'application/pdf','.wasm':'application/wasm','.woff2':'font/woff2','.svg':'image/svg+xml','.png':'image/png'};const server=require('http').createServer((q,r)=>{try{const file=path.resolve(process.env.NUR_TEST_WEB_TARGET||'www','.'+(q.url==='/'?'/index.html':decodeURIComponent(q.url.split('?')[0])));r.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream');r.end(fs.readFileSync(file));}catch{r.statusCode=404;r.end();}});await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({channel:'msedge',headless:true});try{
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true});const errors=[];page.on('response',r=>{if(r.status()===404)console.log('Missing',r.url().slice(0,100))});page.on('pageerror',e=>(console.log(e.message),errors.push(e.message)));page.on('console',m=>{if(m.type()==='error')console.log('console',m.text().slice(0,150))});await page.route('https://**/*',r=>r.abort());
 await page.route('https://api.alquran.cloud/v1/surah',r=>r.fulfill({json:{data:Array.from({length:114},(_,i)=>({number:i+1,englishName:'Sûre '+(i+1),name:['الفاتحة','البقرة','آل عمران','النساء','المائدة','الأنعام'][i]||'سورة',numberOfAyahs:[7,286,200,176,120,165][i]||2,revelationType:'Meccan'}))}}));
 await page.route('https://api.quran.com/api/v4/chapters?language=tr',r=>r.fulfill({json:{chapters:Array.from({length:114},(_,i)=>({id:i+1,revelation_order:i+1,name_simple:'Sûre '+(i+1)}))}}));
 await page.route('https://api.alquran.cloud/v1/surah/*/editions/*',r=>r.fulfill({json:{data:['quran-simple','tr.diyanet'].map(identifier=>({edition:{identifier},ayahs:[1,2].map(n=>({number:n,numberInSurah:n,text:'Test '+n}))}))}}));
 await page.goto('http://127.0.0.1:'+server.address().port);await page.waitForFunction(()=>window.NurAppBridge&&window.NurMushaf);
 await page.evaluate(()=>{document.getElementById('location-onboarding').hidden=true;document.body.style.overflow='';document.getElementById('nur-greeting').hidden=true;document.getElementById('nur-native-splash')?.remove();window.NurAppBridge.navigate({page:'quran'});});

 await page.locator('#quran-first-meal-select').selectOption('tr.diyanet');await page.locator('#quran-first-meal-continue').click();await page.locator('#quran-offline-offer').waitFor({state:'visible'});
 for(const [width,height] of [[320,640],[390,844],[844,390],[768,1024]]){await page.setViewportSize({width,height});const box=await page.locator('#quran-offline-offer').boundingBox();assert.ok(box.x>=0&&box.y>=0&&box.x+box.width<=width+1&&box.y+box.height<=height+1);assert.ok(Math.abs(box.x+box.width/2-width/2)<2);assert.ok(Math.abs(box.y+box.height/2-height/2)<2);assert.ok(await page.locator('[data-yes]').isVisible());}
 await page.setViewportSize({width:390,height:844}); page.setDefaultTimeout(6500);
 const click=id=>page.click('#'+id);
 await page.locator('[data-later]').click();
 for(const width of [320,390,600]){
  await page.setViewportSize({width,height:844});
  const cards=await page.locator('#quran-entry-view nav button').evaluateAll(bs=>bs.map(b=>[b.offsetLeft,b.scrollWidth<=b.clientWidth+1,b.querySelector('img').naturalWidth]));
  assert.equal(cards.length,6);assert.equal(new Set(cards.map(r=>r[0])).size,2);assert.ok(cards.every(r=>r[1]&&r[2]>0),JSON.stringify(cards));
 }
 await page.setViewportSize({width:390,height:844});
 await page.locator('#quran-entry-view').screenshot({path:'work/quran-entry.png'});
 assert.match(await page.innerText('[data-selected-name]'),/Diyanet/);
 await click('quran-start-reading');
 await page.waitForSelector('#quran-surah-list button');
 assert.equal(await page.locator('#quran-surah-list button').count(),114);
 await page.click('[data-quran-order=revelation]');await page.click('[data-quran-order=mushaf]');
 await page.locator('#quran-surah-list button').first().click();await click('quran-open-selected');
 await click('quran-bookmark-action');await click('quran-tafsir-open');await page.waitForSelector('#mt-s');
 assert.equal(await page.inputValue('#mt-s'),'1');assert.equal(await page.innerText('#muhtasar .quran-tafsir-meal p'),'Test 1');await page.click('#muhtasar button');
 await click('quran-reader-back');await click('quran-intro-back');await page.waitForSelector('#quran-bookmark-ribbon');
 await click('quran-modes-back');await click('quran-choose-mushaf');
 assert(await page.isHidden('#quran-bookmark-ribbon'));
 await page.locator('#quran-surah-list button').nth(1).click();await click('quran-open-selected');await page.waitForSelector('#mushaf-sheet canvas');
 await click('mushaf-resume');await click('mushaf-back');await click('quran-intro-back');await page.waitForSelector('#mushaf-bookmark-ribbon');await click('quran-modes-back');
 console.log('PASS readers and bookmarks');
 await click('quran-choose-topics');await page.waitForSelector('#quran-topic-list button');await click('quran-modes-back');
 await click('quran-choose-tafsir');await page.selectOption('#mt-s','114');await page.selectOption('#mt-a','6');assert(await page.isDisabled('#mt-next'));await page.click('#muhtasar button');
 await click('tilavet-open');await page.frameLocator('#tv-dialog iframe').locator('#surah').waitFor();await page.click('#tv-dialog button');
 await click('quran-choose-hatim');await page.fill('#ht-name','Yerel deneme');await page.press('#ht-name','Enter');await page.waitForSelector('#ht-list li');assert.equal(await page.locator('#ht-list>li').count(),30);await click('ht-back');
 assert.deepEqual(errors,[]);console.log('PASS six modes');
 }finally{await browser.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1});
