import {initializeAppCheck,CustomProvider} from 'firebase/app-check';
import {initializeApp} from 'firebase/app';
import {getAI, getGenerativeModel, GoogleAIBackend, Schema} from 'firebase/ai';
import {augment,instructions} from './assistant-ai.mjs';
let model;
export async function generate(payload){
 if(!model){
  const config=window.NUR_FIREBASE_CONFIG;
  if(config?.projectId!=='nur-mobile-ec382')throw Error('Proje bulunamadı');
  const app=initializeApp(config,'salat-ai-preview');
  if(typeof self!=='undefined' && self.FIREBASE_APPCHECK_DEBUG_TOKEN){
   initializeAppCheck(app,{provider:new CustomProvider({getToken:async()=>{throw Error('Yerel test doğrulaması gerekli')}}),isTokenAutoRefreshEnabled:false});
  }
  const ai=getAI(app,{backend:new GoogleAIBackend()});
  model=getGenerativeModel(ai,{
   model:'gemini-3.5-flash-lite',systemInstruction:instructions,
   generationConfig:{temperature:0.15,maxOutputTokens:1200,responseMimeType:'application/json',
    responseSchema:Schema.object({properties:{answer:Schema.string(),ids:Schema.array({items:Schema.integer()})}})}
  },{timeout:15000});
 }
 return (await model.generateContent(payload)).response.text();
}
if(typeof location!=='undefined'&&['localhost','127.0.0.1'].includes(location.hostname)){
 window.SalatPreviewAI=(question,local,active)=>augment(question,local,{
  active,generate,
  approve:request=>navigator.onLine&&confirm('Yalnızca yetişkin geliştirici testi. Aşağıdaki soruyu ve '+request.sources.length+' içerik parçasını Google Gemini’ye göndermek istiyor musunuz? Ücretsiz hizmette Google bu verileri ürün geliştirmede kullanabilir. Kişisel veya gizli bilgi göndermeyin. İptal ederseniz cihazdaki yanıt gösterilir.\n\n'+request.question+'\n\n'+request.sources.map(x=>x.title).join('\n'))
 });
}
