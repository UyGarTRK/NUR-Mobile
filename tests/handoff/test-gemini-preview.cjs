const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{
 const server=require('node:http').createServer((q,r)=>{
  const f=path.resolve('work/ai-preview','.'+(q.url==='/'?'/index.html':q.url.split('?')[0]));
  if(!f.startsWith(path.resolve('work/ai-preview')+path.sep)||!fs.existsSync(f)){r.statusCode=404;return r.end()}
  r.setHeader('Content-Type',f.endsWith('.html')?'text/html; charset=utf-8':f.endsWith('.css')?'text/css':'text/javascript');
  fs.createReadStream(f).pipe(r);
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{
 browser=await chromium.launch({channel:'msedge',headless:true});
 const page=await browser.newPage({viewport:{width:390,height:840}});
 page.setDefaultTimeout(22000);
 await page.route('https://**/*',r=>new URL(r.request().url()).hostname==='firebasevertexai.googleapis.com'?r.continue():r.abort());
 await page.goto('http://127.0.0.1:'+server.address().port);
 await page.waitForFunction(()=>window.NurAppBridge&&window.NurAssistant);
 await page.evaluate(()=>{NurAppBridge.navigate({page:'home'});document.querySelectorAll('[id*="onboarding"],[id*="splash"]').forEach(e=>e.remove())});
 
 const live=process.argv.includes('--live');
 let calls=0;
 page.on('response',async r=>{if(r.url().startsWith('https://firebasevertexai.googleapis.com/')){calls++;console.log('Firebase',r.status(),r.request().method());const body=await r.json().catch(()=>null);console.log(body?.candidates?.[0]?.finishReason,body?.candidates?.[0]?.content?.parts?.map(p=>p.text?.slice(0,220)),body?.error?.status)}});
 const question='Malazgirt Savaşı nedir?';
 page.on('dialog',async d=>{if(live&&d.message().includes(question))await d.accept();else await d.dismiss()});
 await page.evaluate(q=>{NurAssistant.open();const input=document.querySelector('#nur-chat-input');input.value=q;input.form.requestSubmit()},question);
 await page.waitForSelector('#nur-chat-log .assistant button');
 const last=page.locator('#nur-chat-log .assistant').last();
 const result=await last.innerText();
 console.log(result.slice(0,340));
 if(live)assert.ok(calls&&result.includes('Gemini özeti'),'Yerel sonuç döndü');
 else assert.equal(calls,0);
 await last.locator('button').first().click();
 assert.ok(await page.locator('#hl-reader').isVisible());
 console.log('PASS',live?'Gemini':'Local','and navigation');
 }finally{await browser?.close();server.close()}
})().catch(e=>{console.error(e.message.slice(0,150));process.exitCode=1});
