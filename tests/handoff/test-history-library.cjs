const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('assert/strict');
(async()=>{const root=path.resolve(__dirname,'../..');const server=require('http').createServer((q,r)=>{try{const f=path.join(root,'www',q.url==='/'?'index.html':decodeURIComponent(q.url.split('?')[0]));r.setHeader('Content-Type',({'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.woff2':'font/woff2'})[path.extname(f)]||'application/octet-stream');r.end(fs.readFileSync(f));}catch{r.statusCode=404;r.end();}});await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;try{browser=await chromium.launch({channel:'msedge',headless:true});const page=await browser.newPage({viewport:{width:390,height:844}}),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.route('https://**/*',r=>r.abort());await page.goto('http://127.0.0.1:'+server.address().port);await page.waitForFunction(()=>window.NurAppBridge);await page.evaluate(()=>{document.getElementById('location-onboarding').hidden=true;document.getElementById('nur-greeting').hidden=true;document.getElementById('nur-native-splash')?.remove();document.body.style.overflow='';NurAppBridge.navigate({page:'islam-history'});});await page.evaluate(()=>document.fonts.ready);await page.addStyleTag({content:'#next-prayer-card,#nur-assistant{visibility:hidden!important}'});page.setDefaultTimeout(6000);


const catalog=JSON.parse(fs.readFileSync(path.join(root,'src/history-library/catalog.json'),'utf8')).records;
assert.equal(new Set(catalog.map(r=>r.id)).size,catalog.length);
for(const r of catalog){
 assert.ok(r.sections.length>=4,r.id);
 assert.ok(r.sections.every(s=>s.title&&s.text!==r.summary&&s.text.length>180),r.id);
}
assert.equal(catalog.find(r=>r.id==='omer').sections.length,9);
assert.deepEqual(errors,[]);assert.equal(await page.locator('#hl-grid [data-history-entry]').count(),catalog.length);
await page.locator('[data-history-category="turkish"]').click();
const turkish=catalog.filter(r=>r.collections?.includes('turkish'));
assert.equal(await page.locator('#hl-grid [data-history-entry]').count(),turkish.length);
assert.equal(await page.locator('#hl-grid [data-history-period]').count(),2);
for(const kind of ['states','people','leaders','events','battles','concepts']){
 await page.locator('#hl-collection-kind').selectOption(kind);
 assert.equal(await page.locator('#hl-grid [data-history-entry]').count(),turkish.filter(r=>r.kind===kind).length);
}
await page.locator('#hl-collection-kind').selectOption('periods');
for(const key of ['seljuk','ottoman']){await page.locator('[data-history-period="period-'+key+'"]').click();await page.locator('#history-dynamic-reader [data-history-close]').click();}
await page.locator('#hl-collection-kind').selectOption('all');await page.locator('#hl-search').fill('karahanlilar');
assert.ok(await page.locator('[data-history-entry="karahanlilar"]').isVisible());await page.locator('[data-history-entry="karahanlilar"]').click();await page.locator('[data-hl-list]').click();assert.equal(await page.locator('#hl-search').inputValue(),'karahanlilar');
await page.locator('#hl-search-clear').click();
for(const width of [320,390,530,1024]){await page.setViewportSize({width,height:844});assert.ok(await page.locator('#islam-history-page').evaluate(e=>e.scrollWidth<=e.clientWidth+1),'Turkish collection overflow '+width);}
await page.locator('[data-history-category="periods" ]').click();
assert.equal(await page.locator('#history-library .history-era').count(),8);
for(let i=0;i<8;i++){
 await page.locator('#history-library .history-era').nth(i).click();
 const active=page.locator('.history-reader:not([hidden])');
 await active.locator('.ha-figure img').waitFor();
 await active.locator('.ha-figure img').evaluate(img=>img.decode());
 assert.equal(await active.locator('.ha-figure').count(),1);
 for(const width of [320,390,530,1024]){await page.setViewportSize({width,height:844});assert.ok(await active.evaluate(e=>e.scrollWidth<=e.clientWidth+1),'period overflow '+i+' '+width);}
 await active.locator('[data-history-close],#history-reader-back').click();
}
for(const kind of ['people','states','leaders','events','battles','concepts']){await page.locator('[data-history-category="'+kind+'"]').click();assert.equal(await page.locator('#hl-grid [data-history-entry]').count(),catalog.filter(x=>x.kind===kind).length);}
await page.locator('[data-history-category="all"]').click();
for(const r of catalog){await page.locator('[data-history-entry="'+r.id+'"]').evaluate(e=>e.click());assert.equal(await page.locator('#hl-reader-title').textContent(),r.title);assert.equal(await page.locator('#hl-reader .hl-sources a').count(),r.sources.length);assert.ok(await page.locator('#history-library').isHidden());
 await page.locator('#hl-reader .ha-figure img').evaluate(img=>img.decode());
 assert.deepEqual(await page.locator('#hl-reader .ha-chapter p').allTextContents(),r.sections.map(s=>s.text));
 assert.equal(await page.locator('#hl-reader .ha-chapter').count(),r.sections.length);
 for(const width of [320,390,530,1024]){await page.setViewportSize({width,height:844});assert.ok(await page.locator('#hl-reader').evaluate(e=>e.scrollWidth<=e.clientWidth+1),r.id+' overflow '+width);}
await page.locator('[data-hl-list]').evaluate(e=>e.click());}
await page.locator('#hl-search').fill('Remâde');
assert.ok(await page.locator('[data-history-entry="omer"]').isVisible());
await page.locator('#hl-search').fill('selahaddin');assert.ok(await page.locator('[data-history-entry="selahaddin"]').isVisible());await page.locator('[data-history-entry="selahaddin"]').click();await page.locator('[data-hl-related="hittin"]').click();assert.equal(await page.locator('#hl-reader-title').textContent(),'Hıttîn Savaşı');await page.locator('[data-hl-back]').click();assert.equal(await page.locator('#hl-reader-title').textContent(),'Selâhaddîn-i Eyyûbî');await page.locator('[data-hl-back]').click();assert.equal(await page.locator('#hl-search').inputValue(),'selahaddin');
await page.locator('#hl-search').fill('zzzznone');assert.equal(await page.locator('#hl-grid [data-history-entry]').count(),0);await page.locator('#hl-search').fill('');await page.locator('[data-hl-sort="name" ]').click();const titles=await page.locator('#hl-grid strong').allTextContents();assert.deepEqual(titles,[...titles].sort((a,b)=>a.localeCompare(b,'tr')));
for(const width of [320,390,530,1024]){await page.setViewportSize({width,height:844});assert.ok(await page.locator('#islam-history-page').evaluate(e=>e.scrollWidth<=e.clientWidth+1),'overflow '+width);}
await page.setViewportSize({width:390,height:844});await page.locator('[data-history-category="states"]').click();await page.locator('#islam-history-page').evaluate(e=>e.scrollIntoView());await page.screenshot({path:path.join(root,'docs/history-library.png')});await page.locator('[data-history-category="all"]').click();await page.locator('[data-history-entry="malazgirt"]').evaluate(e=>e.click());await page.locator('#hl-reader .ha-figure img').evaluate(img=>img.decode());await page.locator('#hl-reader').evaluate(e=>e.scrollIntoView());await page.screenshot({path:path.join(root,'docs/history-atlas-reader.png')});await page.locator('[data-hl-list]').click();
await page.locator('#hl-search').fill('bagdat tercume süryanice');assert.ok(await page.locator('[data-history-entry="abbasiler"]').isVisible());
await page.locator('#hl-search-scope').selectOption('title');assert.equal(await page.locator('[data-history-entry="abbasiler"]').count(),0);
await page.locator('#hl-search-clear').click();await page.locator('#hl-search-scope').selectOption('content');await page.locator('[data-history-category="periods"]').click();await page.locator('#hl-search').fill('veda');
assert.ok(await page.locator('[data-history-period="period-prophet"]').isVisible());await page.locator('[data-history-period="period-prophet"]').click();assert.ok(await page.locator('#history-prophet-reader').isVisible());await page.locator('#history-prophet-reader [data-history-close]').click();assert.equal(await page.locator('#hl-search').inputValue(),'veda');
await page.locator('#hl-search-clear').click();assert.ok(await page.locator('[data-history-era="prophet"]').isVisible());await page.locator('[data-history-category="all"]').click();await page.locator('#hl-search').fill('ABBASILER');assert.ok(await page.locator('[data-history-entry="abbasiler"]').isVisible());assert.ok(await page.locator('[data-history-period="period-abbasid"]').isVisible());
for(const width of [320,390,530,1024]){await page.setViewportSize({width,height:844});assert.ok(await page.locator('#islam-history-page').evaluate(e=>e.scrollWidth<=e.clientWidth+1),'search overflow '+width);}assert.deepEqual(errors,[]);console.log('PASS: old period reader, six categories, all catalog articles, Turkish-Islamic collection and subfilters, related/back navigation, filter persistence, Turkish search, sorting, empty state and four viewport widths; offline.');
}finally{await browser?.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1});
