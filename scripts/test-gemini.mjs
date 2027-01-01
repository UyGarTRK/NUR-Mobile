import {readFile} from 'node:fs/promises';
import {generate} from '../src/assistant-gemini.mjs';
import {requestFor} from '../src/assistant-ai.mjs';
globalThis.window={NUR_FIREBASE_CONFIG:JSON.parse(await readFile(new URL('../firebase/web-config.json',import.meta.url),'utf8'))};
const local={actions:[{}],evidence:[{title:'Kıble yönü',kind:'lesson',excerpt:'Telefonunuzu yere paralel tutun ve Kâbe işaretini üstteki altın göstergeyle hizalayın.',source:'Salât'}]};
try{
 const result=JSON.parse(await generate(JSON.stringify(requestFor('Kıble pusulasını kullanırken telefonu nasıl tutmalıyım?',local))));
 if(!result.answer||!result.ids?.includes(0))throw Error('Yanıt doğrulanamadı');
 console.log(result.answer.slice(0,300));
}catch(e){console.error(e.code,String(e.message).replace(/https?:\S+|AIza[\w-]+/g,'…').slice(0,420),e.cause?.code);process.exitCode=1}
