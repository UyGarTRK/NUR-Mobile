const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
(async()=>{
 const source=fs.readFileSync('src/index.html','utf8');
 const site=fs.readFileSync('site/index.html','utf8');
 assert.ok(!source.includes('nur-site-style'));
 assert.ok(!site.includes('src="assets/capacitor.js"'));
 const server=require('http').createServer((q,r)=>{try{const file=path.resolve('site','.'+(q.url.split('?')[0]==='/'?'/index.html':q.url.split('?')[0]));r.setHeader('Content-Type',file.endsWith('.html')?'text/html; charset=utf-8':file.endsWith('.css')?'text/css':file.endsWith('.js')?'text/javascript':'application/octet-stream');r.end(fs.readFileSync(file));}catch{r.statusCode=404;r.end();}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  const page=await browser.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
  // Exercise local content independently of external service availability.
  await page.route('https://**/*',route=>route.abort());
  await page.goto(base);
  await page.waitForFunction(()=>window.NurAppBridge&&window.NurProphets&&window.NurIlmihal);
  assert.equal(await page.locator('#location-onboarding').isVisible(),false);
  assert.equal(await page.locator('.site-header .site-location').count(),0);await page.locator('[data-template-id="city-name"]').first().click();assert.ok(await page.locator('#location-onboarding').isVisible());await page.getByRole('button',{name:'Kapat',exact:true}).click();
  await page.evaluate(()=>{document.getElementById('nur-greeting').hidden=true;});
  const firstHeadline=await page.locator('#widget-agenda-title').textContent();
  await page.locator('#site-agenda-pager [data-direction="1"]').click();
  assert.notEqual(await page.locator('#widget-agenda-title').textContent(),firstHeadline);
  await page.locator('#site-agenda-pager [data-direction="-1"]').click();
  assert.equal(await page.locator('#widget-agenda-title').textContent(),firstHeadline);
  assert.equal(await page.locator('button button').count(),0);
  assert.equal(await page.locator('#site-ayah-pager button').count(),2);
  assert.equal(await page.locator('#site-story-pager button,#site-story-group-pager button').count(),4);
  await page.locator('[data-story-index]').first().click();await page.waitForTimeout(1100);
  await page.locator('#site-story-group-pager [data-direction="1"]').click();
  assert.equal(await page.locator('#story-content').getAttribute('data-story-index'),'1');
  await page.waitForTimeout(1100);
  await page.locator('#site-story-group-pager [data-direction="-1"]').click();
  assert.equal(await page.locator('#story-content').getAttribute('data-story-index'),'0');
  await page.locator('#story-close').click();await page.waitForTimeout(300);
  // Deterministic fixtures verify navigation, not the live Quran service.
  await page.route('https://api.alquran.cloud/v1/surah',r=>r.fulfill({json:{data:Array.from({length:114},(_,i)=>({number:i+1,englishName:'Test '+(i+1),name:'Test',numberOfAyahs:2,revelationType:'Meccan'}))}}));
  await page.route('https://api.quran.com/api/v4/chapters?language=tr',r=>r.fulfill({json:{chapters:Array.from({length:114},(_,i)=>({id:i+1,revelation_order:114-i,name_simple:'Test '+(i+1)}))}}));
  await page.route('https://api.alquran.cloud/v1/surah/*/editions/*',r=>r.fulfill({json:{data:['quran-simple','tr.diyanet'].map(identifier=>({edition:{identifier},ayahs:[1,2].map(n=>({number:n,numberInSurah:n,text:'Navigation fixture '+n}))}))}}));
  for(const width of [360,768,1440]){
   await page.setViewportSize({width,height:900});await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(300);
   await page.evaluate(()=>window.NurAppBridge.navigate({page:'home'}));
   await page.locator('.site-discover summary').click();
   assert.equal(await page.locator('[data-menu-id="settings"]').isVisible(),false);
   assert.equal(await page.locator('.site-primary a:not([hidden]),.site-discover nav a:not([hidden])').count(),18);
   assert.ok(await page.locator('.site-header').evaluate(e=>e.scrollWidth<=innerWidth));
   const primaryProphet=page.locator('.site-primary a[href="#prophets"]');
   if(await primaryProphet.isVisible()){await page.locator('.site-discover summary').click();await primaryProphet.click();}else await page.locator('.site-discover a[href="#prophets"]').click();
   await page.waitForFunction(()=>location.hash==='#prophets');await page.locator('#prophets-page').waitFor({state:'visible'});
   assert.ok(await page.locator('#prophets-page').isVisible());
   await page.evaluate(()=>window.NurProphets.open('adem'));
   assert.ok(await page.locator('.prophets-story').count()>0);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  }
  for(const id of ['ilmihal','education','duas','hadiths','siyer','tasbihat','esma','hijri','religious-days','mufassirs','islam-history','dhikr','religious-agenda','sermon','qibla','quran']){
   await page.evaluate(page=>window.NurAppBridge.navigate({page}),id);
   await page.waitForTimeout(100);assert.equal(await page.evaluate(()=>window.scrollY),0,'Tab starts at document top: '+id);
   assert.ok(await page.locator('#'+id+'-page').isVisible(),id);
   for(const width of [1440,768,390]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.locator('#'+id+'-page').evaluate(e=>{const r=e.getBoundingClientRect();return Math.abs(r.left+r.width/2-innerWidth/2)<2;}),'Centered page: '+id+' at '+width);
   }
   if(id==='hijri'){
    await page.setViewportSize({width:1440,height:1000});await page.waitForTimeout(200);
    await page.screenshot({path:'docs/web-preview/hijri-centered.png'});
    assert.ok(await page.locator('#hijri-calendar-grid').evaluate(e=>{const r=e.getBoundingClientRect();return Math.abs(r.left+r.width/2-innerWidth/2)<2;}));
   }
   if(id==='quran'){
    await page.locator('#quran-first-meal-select').selectOption('tr.diyanet');await page.locator('#quran-first-meal-continue').click();await page.locator('#quran-offline-offer [data-later]').click();
    await page.click('#quran-start-reading');await page.locator('[data-quran-order="mushaf"]').click();
    await page.locator('#quran-surah-list button').first().click();await page.click('#quran-open-selected');
    await page.locator('#site-ayah-pager').waitFor({state:'visible'});
    for(const width of [1440,390]){
     await page.setViewportSize({width,height:900});
     await page.waitForTimeout(200);
     assert.ok(await page.evaluate(()=>{
      const reader=document.getElementById('quran-reader-view'),bar=reader.querySelector('.quran-action-bar'),heading=document.querySelector('.quran-page-heading'),card=document.getElementById('quran-ayah-card');
      return getComputedStyle(reader).position==='relative'&&getComputedStyle(bar).position==='relative'&&getComputedStyle(document.body).overflow!=='hidden'&&bar.getBoundingClientRect().top>=heading.getBoundingClientRect().bottom&&card.getBoundingClientRect().top>=bar.getBoundingClientRect().bottom&&document.documentElement.scrollWidth<=innerWidth+1;
     }));
     await page.locator('#quran-note-action').click();assert.ok(await page.locator('#quran-note-modal').isVisible());await page.locator('[data-close-quran-modal="quran-note-modal"]').click();
     await page.evaluate(()=>document.querySelector('.quran-page-heading').scrollIntoView({block:'start'}));await page.waitForTimeout(300);
     await page.screenshot({path:'docs/web-preview/quran-reader-'+width+'.png'});
    }
    assert.ok(await page.locator('#site-ayah-pager [data-direction="-1"]').isDisabled());
    await page.locator('#site-ayah-pager [data-direction="1"]').click();
    assert.match(await page.locator('#quran-reader-progress').textContent(),/2\/2/);
    assert.ok(await page.locator('#site-ayah-pager [data-direction="1"]').isDisabled());
    await page.locator('#site-ayah-pager [data-direction="-1"]').click();
    assert.match(await page.locator('#quran-reader-progress').textContent(),/1\/2/);
    assert.equal(await page.locator('#site-next-surah').isVisible(),false);
    await page.locator('#site-ayah-pager [data-direction="1"]').click();
    await page.locator('#site-next-surah').click();
    await page.waitForFunction(()=>document.getElementById('quran-reader-progress').textContent==='Test 2 · 1/2');
    assert.equal(await page.locator('#site-next-surah').isVisible(),false);
    await page.evaluate(()=>window.NurAppBridge.navigate({page:'quran'}));
    await page.click('#quran-start-reading');await page.locator('[data-quran-order="revelation"]').click();
    await page.locator('#quran-surah-list button').first().click();await page.click('#quran-open-selected');
    await page.locator('#site-ayah-pager [data-direction="1"]').click();await page.locator('#site-next-surah').click();
    await page.waitForFunction(()=>document.getElementById('quran-reader-progress').textContent==='Test 113 · 1/2');
    // Last surah in the selected order must not loop back to the first.
    await page.evaluate(()=>window.NurAppBridge.navigate({page:'quran',kind:'quran-verse',surah:1,ayah:2}));
    await page.waitForFunction(()=>document.getElementById('quran-reader-progress').textContent==='Test 1 · 2/2');
    assert.equal(await page.locator('#site-next-surah').isVisible(),false);
   }
  }
  await page.evaluate(()=>window.NurAppBridge.navigate({page:'settings'}));
  assert.ok(await page.locator('#home-page').isVisible());
  assert.equal(await page.locator('#settings-page').isVisible(),false);
  await page.evaluate(()=>window.NurAppBridge.navigate({page:'prophets'}));
  await page.evaluate(()=>window.NurAppBridge.navigate({page:'ilmihal'}));
  await page.goBack();await page.waitForFunction(()=>!document.getElementById('prophets-page').hidden);
  await page.goto(base+'/#ilmihal');
  await page.waitForFunction(()=>window.NurAppBridge&&!document.getElementById('ilmihal-page').hidden);
  await page.evaluate(()=>{document.getElementById('location-onboarding').hidden=true;document.body.style.overflow='';document.getElementById('nur-greeting').hidden=true;window.NurAppBridge.navigate({page:'home'});});
  await page.setViewportSize({width:390,height:844});
  await page.waitForTimeout(1500);
  fs.mkdirSync('docs/web-preview',{recursive:true});
  await page.screenshot({path:'docs/web-preview/home-mobile.png'});
  await page.locator('.site-discover summary').click();
  await page.waitForTimeout(300);await page.screenshot({path:'docs/web-preview/menu-mobile.png'});
  await page.locator('.site-discover summary').click();await page.setViewportSize({width:1440,height:1000});await page.waitForTimeout(300);await page.screenshot({path:'docs/web-preview/home-desktop.png'});
  assert.ok(await page.locator('.app-surface').evaluate(e=>e.getBoundingClientRect().width>1100));
  assert.deepEqual(errors,[]);
  console.log('PASS: 18 pages, settings hidden and blocked, content, history/deep links, 360/768/1440 widths, no JS errors. External APIs deliberately offline; device features not verified.');
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
