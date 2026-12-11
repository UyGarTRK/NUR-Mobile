const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');
(async()=>{
 const root=path.resolve(__dirname,'../..'),html=fs.readFileSync(path.join(root,'src/index.html'),'utf8');
 for(const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){if(/\bsrc=|application\//.test(match[1]))continue;new vm.Script(match[2]);}
 const records=JSON.parse(vm.runInNewContext(html.slice(html.indexOf('const MUFASSIR_RECORDS='),html.indexOf('const MUFASSIR_BIOGRAPHIES='))+';JSON.stringify(MUFASSIR_RECORDS)'));
 assert.equal(records.length,28);assert.equal(new Set(records.map(r=>r.id)).size,28);
 const added=JSON.parse(fs.readFileSync(path.join(root,'src/mufassir-expanded.json'),'utf8')).records;
 assert.equal(added.length,18);assert.equal(added.reduce((s,r)=>s+r.works.length,0),56);
 for(const r of added){assert.ok(r.biographySections.length>1);assert.ok(r.sources.every(s=>new URL(s.url).hostname==='islamansiklopedisi.org.tr'));assert.equal(new Set(r.works.map(w=>w.id)).size,r.works.length);}
 const server=require('http').createServer((q,r)=>{try{const f=path.join(root,'www',q.url==='/'?'index.html':decodeURIComponent(q.url.split('?')[0]));r.setHeader('Content-Type',({'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml'})[path.extname(f)]||'application/octet-stream');r.end(fs.readFileSync(f));}catch{r.statusCode=404;r.end();}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{
 browser=await chromium.launch({channel:'msedge',headless:true});const page=await browser.newPage({viewport:{width:390,height:844}}),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.route('https://**/*',r=>r.abort());
 await page.goto('http://127.0.0.1:'+server.address().port);await page.waitForFunction(()=>window.NurAppBridge);
 await page.evaluate(()=>{document.getElementById('location-onboarding').hidden=true;document.getElementById('nur-greeting').hidden=true;document.getElementById('nur-native-splash')?.remove();document.body.style.overflow='';NurAppBridge.navigate({page:'mufassirs'});});
 await page.evaluate(()=>document.fonts.ready);
 assert.equal(await page.locator('#mufassir-total').textContent(),'28');assert.equal(await page.locator('[data-mufassir-id]').count(),28);
 for(const r of records){
  await page.locator('[data-mufassir-id="'+r.id+'"]').evaluate(e=>e.click());
  assert.equal(await page.locator('#mufassir-reader-title').textContent(),r.name);
  await page.locator('#mb-tab-0').waitFor();assert.ok(await page.locator('#mb-panel-0').isVisible());
  await page.locator('#mb-tab-1').click();assert.ok(await page.locator('#mb-panel-1').isVisible());assert.ok(await page.locator('#mb-panel-0').isHidden());
  await page.locator('#mb-tab-2').click();await page.locator('#mufassir-reader-works summary').first().click();assert.equal(await page.locator('#mufassir-reader-works details[open]').count(),1);assert.ok(await page.locator('#mufassir-reader-works details[open] p').isVisible());
  await page.locator('#mb-tab-0').click();
  assert.equal(await page.locator('#mufassir-reader-works .mufassir-work').count(),r.works.length);
  if(r.sources){assert.deepEqual(await page.locator('#mufassir-record-sources a').evaluateAll(es=>es.map(e=>e.href)),r.sources.map(s=>s.url));assert.deepEqual(await page.locator('#mufassir-reader-bio section p').allTextContents(),r.biographySections.map(s=>s.text));}
  else assert.ok(await page.locator('#mufassir-record-sources').isHidden());
  assert.equal(await page.locator('#mufassir-reader-kind').textContent(),r.approaches.includes('imams')?'MEZHEP İMAMI BİYOGRAFİSİ':'MÜFESSİR BİYOGRAFİSİ');
  for(const width of [320,390,530,1024]){await page.setViewportSize({width,height:844});assert.ok(await page.locator('#mufassir-reader').evaluate(e=>e.scrollWidth<=e.clientWidth+1),r.id+' overflow '+width);}
  await page.locator('#mufassir-reader-back').click();assert.ok(await page.locator('#mufassir-reader').isHidden());
 }
 await page.locator('[data-mufassir-filter="imams"]').click();assert.equal(await page.locator('[data-mufassir-id]').count(),4);
 await page.locator('#mufassir-search').fill('safii');assert.equal(await page.locator('[data-mufassir-id]').count(),1);
 await page.locator('[data-mufassir-id="imam-safii"]').click();await page.locator('#mufassir-reader-back').click();assert.equal(await page.locator('#mufassir-search').inputValue(),'safii');
 await page.locator('#mufassir-search').fill('');await page.locator('[data-mufassir-filter="all"]').click();
 await page.locator('#mufassir-search').fill('mearrrr');assert.ok(await page.locator('#mufassir-empty').isVisible());
 await page.locator('#mufassir-search').fill('celaleyn');assert.equal(await page.locator('[data-mufassir-id]').count(),2);
 await page.locator('#mufassir-search').fill('');for(const filter of ['rivayet','dirayet','language','ahkam','modern']){await page.locator('[data-mufassir-filter="'+filter+'"]').click();assert.equal(await page.locator('[data-mufassir-id]').count(),records.filter(r=>r.approaches.includes(filter)).length);}
 await page.locator('[data-mufassir-filter="imams"]').click();await page.setViewportSize({width:390,height:844});await page.locator('[data-mufassir-id="imam-ebu-hanife"]').click();await page.screenshot({path:path.join(root,'docs/mufassir-medallion-reader.png')});
 await page.locator('#mufassir-reader-back').click();await page.locator('[data-mufassir-filter="all"]').click();await page.locator('[data-mufassir-id="taberi"]').evaluate(e=>e.click());assert.ok(await page.locator('#mufassir-record-sources').isHidden());assert.equal(await page.locator('#mufassir-reader-bio section').count(),0);
 assert.deepEqual(errors,[]);
 const report={records:records.length,mufassirs:24,imams:4,addedWorks:56,totalWorkCards:records.reduce((s,r)=>s+r.works.length,0),offline:true,widths:[320,390,530,1024],phoneVerified:false};fs.writeFileSync(path.join(root,'docs/mufassir-expansion-verification.json'),JSON.stringify(report,null,2));console.log('PASS',JSON.stringify(report));
 }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
