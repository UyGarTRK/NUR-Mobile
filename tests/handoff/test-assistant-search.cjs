const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{
 const server=require('node:http').createServer((q,r)=>{
  const f=path.resolve('www','.'+(q.url==='/'?'/index.html':q.url.split('?')[0]));
  if(!f.startsWith(path.resolve('www')+path.sep)||!fs.existsSync(f)){r.statusCode=404;return r.end()}
  r.setHeader('Content-Type',f.endsWith('.html')?'text/html; charset=utf-8':f.endsWith('.css')?'text/css':'text/javascript');
  fs.createReadStream(f).pipe(r);
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{
 browser=await chromium.launch({channel:'msedge',headless:true});
 const page=await browser.newPage({viewport:{width:390,height:840}});
 page.setDefaultTimeout(5000);
 await page.route('https://**/*',r=>r.abort());
 await page.goto('http://127.0.0.1:'+server.address().port);
 await page.waitForFunction(()=>window.NurAppBridge&&window.NurAssistant);
 await page.evaluate(()=>{NurAppBridge.navigate({page:'home'});document.querySelectorAll('[id*="onboarding"],[id*="splash"]').forEach(e=>e.remove())});
 page.on('pageerror',e=>console.log(e.message.slice(0,100)));
for(const [q,selector] of Object.entries({'Abdest nasıl alınır?':'#ilmihal-reader','Hz. Yusuf kimdir?':'#prophets-reader','Sahurda ne yemeli?':'#fasting-guide .guide-item[open]:has-text("Sahurda ne yemeli")','Malazgirt savaşı':'#hl-reader','Misvak':'#siyer-reader','Miraç Kandili':'.rd-item[open]','Bildirim ayarları':'#settings-notifications-panel','Buhari 1':'[data-corpus-id="bukhari:1"]','sabırla ilgili hadisler':'#hadith-record-list article','Elmalılı Hamdi Yazır':'#mufassir-reader','Arapça harfleri tanıyalım':'#education-reader','Camilerin toplumsal hayattaki yeri':'#religious-agenda-page','Tebliğ Sorumluluğumuz':'#sermon-reader','Sübhanallah':'#tasbihat-reader','Er-Rahman':'#esma-reader'})){
 const e=await page.evaluate(async q=>{const a=(await NurAssistant.searchAll(q)).actions?.[0];if(a)await NurAppBridge.navigate(a.entry);return a?.entry},q);assert.ok(e,q);assert.ok(await page.locator(selector).first().isVisible(),q);await page.evaluate(()=>NurAppBridge.navigate({page:'home'}))
}
 const ask=q=>page.evaluate(q=>NurAssistant.searchAll(q),q);
 assert.equal((await ask('Kıble yönünü nasıl bulurum?')).actions[0].entry.page,'qibla');
 assert.equal((await ask('Hz. İbrahim’in hayatı')).actions[0].entry.id,'ibrahim');
 assert.match((await ask('Abdest nasıl alınır?')).text,/Eller/);
 assert.equal((await ask('Bakara 287')).actions,undefined);
 assert.equal((await ask('"malazgir"')).actions,undefined);
 assert.equal((await ask('"malazgirt muharebesi"')).actions[0].entry.id,'malazgirt');
 assert.equal((await ask('Sabır ile ilgili dua')).actions[0].entry.page,'duas');
 assert.equal((await ask('sabırla ilgili ayetler')).actions[0].entry.kind,'quran-topics');
 console.log('PASS 15 navigation targets, exact words, questions and references');
 await page.evaluate(()=>{NurAssistant.open();const i=document.getElementById('nur-chat-input');i.value='Abdest nasıl alınır?';i.form.requestSubmit()});
 await page.waitForSelector('#nur-chat-log .assistant button');
 await page.evaluate(()=>{NurAssistant.close();NurAssistant.open()});
 await page.locator('#nur-chat-log .assistant button').first().click();
 assert.ok(await page.locator('#ilmihal-reader').isVisible());
 await page.evaluate(async()=>{
   quranMealConfirmed=true;
   const s={number:2,numberOfAyahs:286,englishName:'Bakara',name:'Bakara',turkishName:'Bakara',displayName:'Bakara'};
   quranSurahs=[s];
   await new Promise((resolve,reject)=>{
    const r=indexedDB.open('nur-quran-offline',1);r.onerror=reject;
    r.onsuccess=()=>{
     const t=r.result.transaction('data','readwrite');
     for(const id of ['quran-simple','tr.diyanet']){
      const ayahs=Array.from({length:286},(_,i)=>({numberInSurah:i+1,text:id==='tr.diyanet'&&i===254?'denemeanahtarı':'test'}));
      t.objectStore('data').put({data:{edition:{identifier:id},surahs:[{...s,ayahs}]}},id);
     }
     t.oncomplete=resolve;t.onabort=reject;
    };
   });
 });
 const v=await ask('"denemeanahtarı"');
 assert.equal(v.actions[0].entry.ayah,255);
 assert.match((await ask('Bakara 255')).text,/denemeanahtarı/);
 await page.evaluate(e=>NurAppBridge.navigate(e),v.actions[0].entry);
 assert.ok(await page.locator('#quran-reader-view').isVisible());
 assert.match(await page.locator('#quran-reader-view').innerText(),/denemeanahtarı/);
 console.log('PASS chat history and local synthetic verse');
 }finally{await browser?.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

