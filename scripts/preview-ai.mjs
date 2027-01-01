import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {resolve,sep,extname} from 'node:path';
const root=fileURLToPath(new URL('../work/ai-preview/',import.meta.url));
const html=await readFile(resolve(root,'index.html'),'utf8');
if(!html.includes('assistant-gemini.js'))throw Error('Önce --ai-preview çalıştırın');
const host='127.0.0.1';
const server=createServer(async(req,res)=>{
 if(req.method!=='GET'||req.headers.host!==host+':'+server.address().port){res.writeHead(403);res.end();return}
 res.setHeader('Cache-Control','no-store');
 res.setHeader('X-Frame-Options','DENY');
 if(req.url==='/'){
  res.setHeader('Content-Type','text/html;charset=utf-8');
  res.setHeader('Content-Security-Policy',"default-src 'none'; script-src 'self' 'unsafe-inline'; connect-src 'self' https://content-firebaseappcheck.googleapis.com https://firebasevertexai.googleapis.com; form-action 'none'; frame-ancestors 'none'");
  res.end(`<!doctype html><html lang="tr"><meta charset="utf-8"><title>Salât · Yerel Gemini testi</title>
  <h1>Salât · Geliştirici testi</h1>
  <label>Geçici App Check doğrulaması <input type="password" autocomplete="off"></label>
  <button>Örnek soruyu gönder</button><p>Malazgirt Savaşı nedir?</p><output></output>
  <script src="/assets/account-config.js"></script><script src="/assets/assistant-gemini.js"></script>
  <script>document.querySelector('button').onclick=async function(){
    const field=document.querySelector('input'),out=document.querySelector('output');
    if(!field.value)return;
    this.disabled=true;self.FIREBASE_APPCHECK_DEBUG_TOKEN=field.value;field.value='';
    out.textContent='Yanıt bekleniyor…';
    const r=await fetch('/history-library/catalog.json').then(r=>r.json());
    const item=r.records.find(x=>x.id==='malazgirt');
    const local={text:'Yerel yanıt',actions:[{label:item.title}],evidence:[{kind:'history',title:item.title,excerpt:item.summary,source:'Salât · İslam Tarihi'}]};
    const answer=await SalatPreviewAI('Malazgirt Savaşı nedir?',local,()=>true);
    out.textContent=[answer.source,answer.text,answer.actions[0].label].join(' · ');
  }</script></html>`);return;
 }
 if(!['/assets/assistant-gemini.js','/assets/account-config.js','/history-library/catalog.json'].includes(req.url)){res.writeHead(404);res.end();return}
 res.setHeader('Content-Type',extname(req.url)==='.js'?'text/javascript':'application/json');
 res.end(await readFile(resolve(root,'.'+req.url)));
});
server.listen(0,host,()=>console.log('http://'+host+':'+server.address().port+'/'));
setTimeout(()=>server.close(),600000).unref();
