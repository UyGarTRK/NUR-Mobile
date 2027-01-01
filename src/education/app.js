
const {courses,letters,info,forms,har,join,guided}=parent.SalatEducation.data();
const root=document.querySelector('#root'),nav=document.querySelector('nav');
let state={course:0,done:[],last:null,steps:{},answers:{},media:{},sample:false},tab=0,lesson=null,pos=0;

function save(){try{storeProgress()}catch{document.querySelector('#storage').textContent='İlerleme kaydedilemedi. Cihazdaki boş alanı kontrol et.'}}
const course=()=>courses[state.course],done=l=>state.done.includes(l.id),count=c=>c.lessons.filter(done).length;
const short=['Harfler','Harflerin Yazılışı','Harekeler','Harfleri Birleştirme','Cezm, Şedde ve Tenvin','Uzatma Harfleri ve Med','Kısa Kelime ve Ayetler'];
const meter=c=>'<div class="meter"><div class="track"><i style="width:'+100*count(c)/c.lessons.length+'%"></i></div>'+count(c)+' / '+c.lessons.length+' ders</div>';
function flower(i,on){
const a=on?'#edc36f':['#c65e40','#386692','#c5842c'][i%3],b=on?'#bc914c':'#65856d';
return `<svg class="sprig" aria-hidden="true" viewBox="0 0 52 70" style="transform:scaleX(${i%2?-1:1})"><g fill="${b}" stroke="${b}" stroke-width=".9"><path fill="none" d="M31 71Q11 37 30 18M23 53Q37 44 39 32M21 42Q10 36 11 27"/><path d="M29 66Q41 58 47 46Q32 49 29 66M25 61Q21 49 7 45Q13 58 25 61M22 42Q29 36 31 27Q22 31 22 42M23 32Q15 26 19 14Q24 20 23 32"/></g><g fill="${a}" stroke="#aa752f" stroke-width=".65"><path d="M29 20Q24 16 26 6L30 12L35 2L34 13L41 9Q37 21 29 20M11 28Q4 26 3 16L9 21L10 12L13 21L16 17Q17 25 11 28M38 35Q34 30 37 22L40 27L45 19L44 28L50 25Q47 35 38 35"/></g></svg>`}

function changeCourse(i){state.course=+i;if(!+i)section=course().lessons.find(l=>l.id===state.last)?.group??section;save();home(0)}
function home(t=0){releaseMedia();
 tab=t;lesson=null;save();educationTop();
 nav.innerHTML=['Öğren','Çalışmalarım','Gelişimim'].map((n,i)=>`<button onclick="home(${i})" aria-pressed="${t===i}" class="${t===i?'on':''}">${n}</button>`).join('');
 const c=course(),active=c.lessons.find(l=>l.id===state.last&&!done(l))||c.lessons.find(l=>!done(l)&&state.steps[l.id]!=null)||c.lessons.find(l=>!done(l));
 if(!t)root.innerHTML=`<label class="pick"><img src="../classic/lib-quran.webp" alt=""><div><div class="title">${c.title}</div>${meter(c)}</div>⌄<select aria-label="Eğitim seç" onchange="changeCourse(this.value)">${courses.map((v,i)=>'<option value="'+i+'" '+(i===state.course?'selected':'')+'>'+v.title+'</option>').join('')}</select></label><div class="path">`+
 c.lessons.map((l,i)=>`<button class="row ${done(l)?'done':active===l?'active':''}" onclick="openLesson(${state.course},${i})"><span class="num">${done(l)?'✓':i+1}</span><span class="step"><span class="title">${state.course?l.title:short[i]}</span>${active===l?'<span class="gold">'+(state.steps[l.id]!=null||state.last===l.id?'Devam et':'Başla')+' ›</span>':''}${flower(i,l===active)}</span></button>`).join('')+'</div>';
 if(!t&&state.course===0){root.querySelector(".path").outerHTML=roadmap(c,active)}if(t===1){
 let unfinished='',completed='';
 courses.forEach((v,j)=>v.lessons.forEach((l,i)=>{
 const item=`<button class="panel compact" onclick="openLesson(${j},${i})"><small>${v.kicker}</small><div class="title">${l.title}</div>${done(l)?'✓ Tekrar et':'Devam et · '+(1+(state.steps[l.id]||0))+'. adım'} ›</button>`;
 if(done(l))completed+=item;else if(state.steps[l.id]!=null||state.last===l.id)unfinished+=item;
 }));
 root.innerHTML=memoryList()+'<h2>Devam eden dersler</h2>'+(unfinished||'Henüz yarım kalan ders yok.')+'<h3>Tamamlananlar</h3>'+(completed||'Tamamlanan derslerin burada görünecek.');
 }
 if(t===2)root.innerHTML='<h2>'+state.done.length+' / '+courses.reduce((n,c)=>n+c.lessons.length,0)+' ders tamamlandı</h2>'+courses.map((c,i)=>'<button class="panel compact" onclick="changeCourse('+i+')"><div class="title">'+c.title+'</div>'+meter(c)+'</button>').join('');
 if(!t&&state.course===2)lifeRoad();if(!t&&state.course===3)pRoad();if(!t&&course()===worship)wRoad();levelEntry();goalEntry();awardEntry();cloudEntry();queueMicrotask(()=>goalTick());
}

function openLesson(c,i){state.course=c;lesson=course().lessons[i];if(!c)section=lesson.group;state.last=lesson.id;pos=state.steps[lesson.id]||0;draw()}
const arab=a=>'<span lang="ar" dir="rtl" class="ar">'+a+'</span>';
const reveal=(a,b)=>'<details><summary>'+a+'</summary>'+b+'</details>';
const unit=u=>'<h3>'+(u.name||u.title)+'</h3>'+arab(u.sample)+'<b>'+u.reading+'</b><p>'+u.description+'</p>'+(u.examples?arab(u.examples.join(' · ')):'');
const pathLessons=[],modules=['Harfleri tanı','Harflerin yazılışı','Harekeler','Birleştirme','Cezm, şedde ve tenvin','Uzatma harfleri','Okuma çalışması'];
const old=courses[0].lessons;
function add(group,title,steps){
 const id=old[group].id+'-'+(pathLessons.filter(l=>l.group===group).length+1);
 pathLessons.push({group,id,title,steps,source:old[group].source,media:[]});
}
function ask(display,prompt,answer,options,explanation){
 return {display,prompt,answer,options,explanation};
}
function card(a,title,text,note=''){
 return '<div class="plate">'+arab(a)+'</div><h3>'+title+'</h3><p>'+text+'</p>'+(note?'<div class="hint">'+note+'</div>':'');
}
function splitView(text){return '<div data-word="'+text+'"></div>'}
const names=Object.fromEntries(letters);
const groupLetters=['ابتث','جحخدذ','رزسش','صضطظ','عغفقك','لمنهويء'];
function letterQuiz(a,list,i){
 const group=[...list],j=group.indexOf(a),opts=[a,group[(j+1)%group.length],group[(j+2)%group.length]];
 for(let k=0;k<i%3;k++)opts.unshift(opts.pop());
 return ask(a,'Bu harfin adı nedir?',names[a],opts.map(v=>names[v]),info[a][0]);
}
groupLetters.forEach((list,i)=>{
 const steps=[...list].flatMap((a,j)=>[card(a,names[a],info[a][0],info[a][1]),letterQuiz(a,list,j+i)]);
 add(0,'Harf grubu '+(i+1)+'  ·  '+[...list].join(' '),steps);
});
add(0,'Harfleri ayırt et',[...('بخذشضظغقهء')].map((a,i)=>letterQuiz(a,groupLetters.find(x=>x.includes(a)),i)));
groupLetters.forEach((list,i)=>{
 const steps=[...list].flatMap((a,j)=>{
 const f=forms.find(x=>x[0]===a),isolated='ادذرزو'.includes(a);
 const chart='<div data-shape="'+a+'"></div>';
 const note=a==='ء'?'Burada bağımsız hemzeyi görüyorsun. Hemze taşıyıcı üzerinde de yazılabilir.':isolated?'Bu harf solundaki harfe bağlanmaz. Sağından bağlantı aldığında biçimine bak.':'Sağdan sola izle. Ortadaki biçim, iki yanındaki harfler bağlanabildiğinde kullanılır.';
 return ['<h3>'+names[a]+'</h3>'+chart+'<p>'+note+'</p>',letterQuiz(a,list,j+i+1)];
 });
 for(let j=1;j<steps.length;j+=2){let a=list[(j-1)/2];steps[j].display=forms.find(f=>f[0]===a)[3];steps[j].prompt='Bu yazılış hangi harfe ait?'}
 add(1,'Yazılış grubu '+(i+1)+'  ·  '+[...list].join(' '),steps);
});
add(1,'Bağlantıyı keşfet',[card('لا','Lâm ve elif','Lâm ve elif yan yana geldiğinde tek bir biçim gibi görünebilir. İki harfi ayrı ayrı tanı.'),ask('لا','Hangi iki harfi görüyorsun?','Lâm ve elif',['Lâm ve nûn','Lâm ve elif','Kef ve elif'],'İlk harf lâm, ikincisi dik çizgili elif.'),ask('وَرَدَ','Vâv, râ harfine bağlanmış mı?','Hayır',['Evet','Hayır'],'Vâv kendisinden sonraki harfe bağlanmaz.')]);
function harQ(i,a){return ask(a,'Hangi harekeyi görüyorsun?',har[i].name,har.map(u=>u.name),har[i].position+' · '+har[i].description)}
har.forEach((u,i)=>add(2,u.name+' · '+u.arabic,[card(u.sample,u.name,u.description,u.position),arab(u.examples.join('  ·  '))+'<p>Harfler değişirken harekenin yerine ve biçimine bak. Üç örnekte aynı işareti bul.</p>',harQ(i,u.examples[0]),harQ(i,u.examples[2])]));
add(2,'Harekeleri karşılaştır',[card('بَ  ·  بِ  ·  بُ','Aynı harf, üç kısa ses','Sağdan sola üstün, esre ve ötreyi takip et. Her defasında yalnızca işaret değişiyor.'),...[1,0,2,1,2,0].map((i,j)=>harQ(i,'تمنكتب'[j]+har[i].mark))]);
add(2,'Harekeleri pekiştir',[...('نُ بَ تِ مَ سُ بِ'.split(' '))].map((a,i)=>harQ([2,0,1,0,2,1][i],a)));
join.forEach((u,i)=>add(3,u.title,[card(u.sample,u.title,u.description),splitView(u.sample,u.parts),ask(u.sample,'Sağdan '+['ilk','ikinci','üçüncü','ikinci'][i]+' harfi seç.',u.parts[[0,1,2,1][i]],u.parts.slice().reverse(),'Sağdaki harften başla. Noktaları ve harekeyi birlikte kontrol et.')]));
add(3,'Kelimeyi çöz',[...['كَتَبَ','دَرَسَ','سَمِعَ','خَلَقَ','رَزَقَ','فَتَحَ'].map(w=>splitView(w)),ask('كَتَبَ','Kaç harf görüyorsun?','3',['2','3','4'],'Harekeleri ayrı bir harf olarak sayma.'),ask('كَتَبَ','En solda hangi harf var?','Be',['Kef','Te','Be'],'Alttaki tek noktaya dikkat et.')]);
function lessonFromUnit(g,u,q){
 return [card(u.sample,u.title,u.description,u.detail),...(u.examples?.length?[arab(u.examples.join(' · '))+'<p>Örnekleri sağdan sola incele. Her birinde dersin işaretini bul.</p>']:[]),q];
}
const su=guided['sukun-shadda'],med=guided['long-vowels'],practice=guided.practice;
su.units.forEach((u,i)=>add(4,u.title,lessonFromUnit(4,u,ask(u.sample,'Hangi işaret bu dersin konusu?',u.title,su.units.map(x=>x.title),u.description))));
add(4,'İşaretleri pekiştir',su.questions);
med.units.forEach((u,i)=>add(5,u.title,lessonFromUnit(5,u,ask(u.sample,i===3?'Hangisi daha uzun okunur?':'Uzatma hangi harfle yapılır?',i===3?'بَا':['Elif','Vâv','Yâ'][i],i===3?['بَ','بَا']:['Elif','Vâv','Yâ'],u.description))));
add(5,'Uzatma alıştırmaları',med.questions);
const questions=[
 ask('رَبِّ','Be harfinde esre ile birlikte ne var?','Şedde',['Cezm','Şedde','Tenvin'],'Üstteki küçük işarete bak.'),
 ask('كَتَبَ','Sağdan ikinci harf hangisi?','Te',['Be','Kef','Te'],'İki noktalı harfi ara.'),
 ask('قَالَ','Kāf harfinden sonra hangisi geliyor?','Elif',['Elif','Yâ','Lâm'],'Dik çizgiyi izle.'),
 ask('قُلْ هُوَ اللَّهُ أَحَدٌ','İlk kelime hangisi?','قُلْ',['هُوَ','قُلْ','أَحَدٌ'],'Ayetin en sağından başla.')
];
practice.units.forEach((u,i)=>add(6,i===3?'İhlâs sûresi · 1. ayet':u.title,lessonFromUnit(6,u,questions[i])));
add(6,'Genel değerlendirme',practice.questions);
if(pathLessons.length!==40)throw Error(pathLessons.length);
courses[0].lessons=pathLessons;
let section=0;
function roadmap(c,active){
 if(active?.group!==section)active=c.lessons.find(l=>l.group===section&&!done(l)&&state.steps[l.id]!=null)||c.lessons.find(l=>l.group===section&&!done(l));
 return '<div class="chapters">'+modules.map((name,i)=>{
 const ls=c.lessons.filter(l=>l.group===i),n=ls.filter(done).length;
 return '<button class="chapter" aria-expanded="'+(section===i)+'" onclick="toggleGroup('+i+')">'+(i+1)+'. '+name+'<small>'+n+' / '+ls.length+' '+(section===i?'−':'+')+'</small></button>'+(section===i?'<div class="path">'+ls.map(l=>{
 const j=c.lessons.indexOf(l);
 return '<button class="row '+(done(l)?'done':active===l?'active':'')+'" onclick="openLesson(0,'+j+')"><span class="num">'+(done(l)?'✓':j+1)+'</span><span class="step"><span class="title">'+l.title+'</span>'+(active===l?'<span class="gold">'+(state.steps[l.id]!=null?'Devam et':'Başla')+' ›</span>':'')+flower(j,l===active)+'</span></button>';
 }).join('')+'</div>':'');
 }).join('')+'</div>';
}


function toggleGroup(i){section=section===i?-1:i;home(0);document.querySelectorAll(".chapter")[i].scrollIntoView({block:"start"})}

function pages(l){if(l.steps)return l.steps;
 if(l.id==='harakat')return [...har.map(unit),...har.map((u,i)=>({prompt:'Bu harfte hangi hareke var?',display:u.examples[i],options:har.map(v=>v.name),answer:u.name,explanation:u.description}))];
 if(l.id==='alphabet')return letters.map(([a,n])=>'<h3>'+n+'</h3>'+arab(a)+(info[a]||[]).map(v=>'<p>'+v+'</p>').join(''));
 if(l.id==='letter-forms')return forms.map(([a,...f])=>'<h3>'+a+'</h3>'+f.map((v,i)=>['Tek başına','Başta','Ortada','Sonda'][i]+arab(v)).join(''));
 if(l.id==='joining')return join.map(unit);
 if(guided[l.id])return [...guided[l.id].units.map(unit),...guided[l.id].questions];
 const reading=(l.goals||[]).map(g=>'<p><b>'+g+'</b></p>').join('')+l.body+(l.verses||[]).map(([r,n])=>'<p><b>'+r+'</b><br>'+n+'</p>').join('');
 const practice=[...(l.drills||[]).map(([a,q,r])=>reveal(a+' · '+q,r)),...(l.checks||[]).map(([q,r])=>reveal(q,r))].join('');
 return [reading,...(practice?[practice]:[]),...(l.quiz||[])];
}
function answerData(q){
 const options=q.type==='boolean'?['Doğru','Yanlış']:q.options||[];
 const answers=q.answers||[q.type==='boolean'?options[Number(!q.answer)]:typeof q.answer==='number'?options[q.answer]:q.answer];
 return {options,answers};
}
const norm=s=>String(s).toLocaleLowerCase('tr').trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('ı','i');
function check(e){
 e.preventDefault();const q=pages(lesson)[pos],data=answerData(q),value=e.submitter?.value||document.querySelector('#entry')?.value;
 if(!value?.trim())return;
 const ok=q.pIndex!=null&&q.type==='fill'&&eduEnglish()
  ?matchesPrincipleAnswer(q,value)
  :data.answers.some(a=>norm(a)===norm(value)||(!e.submitter?.value&&eduEnglish()&&norm(eduText(a))===norm(value)));
 if(ok)goalEvent("correct");wAnswer(q,ok);pAnswer(q,ok);lifeAnswer(q,ok);trackReadAnswer(ok);if(ok){state.answers[lesson.id+'-'+pos]=true;collectAwards();save();draw()}
 else{if(e.submitter)e.submitter.classList.add('no');document.querySelector('#message').textContent='Tekrar dene. '+(q.explanation||'Bir önceki adıma dönüp konuyu inceleyebilirsin.')}
}
const strokes={};
function shape(chars,paths,...points){
 [...chars].forEach((a,i)=>strokes[a]=[...paths,...(points[i]||[]).map(([x,y])=>'M'+x+' '+y+'h.2')])
}
shape('ا',['M104 23L106 117']);
shape('بتث',['M166 77Q175 101 161 108C139 119 56 122 41 109Q30 101 39 82'],[[102,139]],[[94,77],[111,77]],[[94,77],[111,77],[103,61]]);
shape('جحخ',['M65 60Q82 42 109 56Q129 65 145 61C64 66 19 151 139 144'],[[105,100]],[],[[97,29]]);
shape('دذ',['M117 53Q155 98 131 109Q107 119 70 113'],[],[[118,27]]);
shape('رز',['M132 76Q138 126 72 142'],[],[[128,49]]);
shape('سش',['M174 74Q178 107 151 103Q141 101 143 79Q145 105 124 105Q109 105 111 85C127 145 15 166 36 99'],[],[[132,56],[151,56],[142,40]]);
shape('صض',['M100 101Q159 43 174 84Q183 115 105 105L94 93C110 154 12 156 35 100'],[],[[146,42]]);
shape('طظ',['M80 102L79 26','M58 111Q130 40 153 86Q163 117 52 113'],[],[[125,47]]);
shape('عغ',['M125 58C89 30 50 90 129 79C47 85 39 158 143 140'],[],[[100,27]]);
shape('ف',['M156 89C112 90 145 44 156 80C167 115 123 117 80 116Q26 118 44 85'],[[144,40]]);
shape('ق',['M144 92C99 99 136 42 146 83C166 154 28 159 56 95'],[[127,44],[145,44]]);
shape('ك',['M151 24L154 105Q58 135 51 106Q43 97 53 80','M112 56L91 72Q125 77 88 87']);
shape('ل',['M133 23L137 107C137 146 46 155 67 99']);
shape('م',['M113 88C108 50 155 47 148 89Q126 91 109 83Q72 89 74 101L78 150']);
shape('ن',['M151 80C174 147 31 153 56 85'],[[104,76]]);
shape('ه',['M97 59C188 111 65 140 75 94Q80 73 104 65']);
shape('و',['M139 99C86 108 125 42 138 85Q151 126 72 145']);
shape('ي',['M158 66C148 32 85 93 121 95C208 109 11 178 48 91'],[[92,149],[110,149]]);
shape('ء',['M122 66C97 44 60 92 108 98','M135 87L76 113']);
const mediaCatalog={};
const mountedMedia=new Map();
const demoClips=new Map();
function rememberMedia(player,id){
 if(!id||!Number.isFinite(player.duration)||!player.readyState)return;
 const at=player.ended?0:Math.floor(player.currentTime*10)/10;
 state.media??={};
 if(state.media[id]!==at){state.media[id]=at;save()}
}
function releaseMedia(scope=root){
 for(const [player,id] of mountedMedia){
 if(!scope.contains(player))continue;
 rememberMedia(player,id);mountedMedia.delete(player);
 player.pause();player.removeAttribute('src');player.load();
 }
}
function stopMedia(){
 for(const [player,id] of mountedMedia){player.pause();rememberMedia(player,id)}
}
window.addEventListener('pagehide',stopMedia);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopMedia()});
function clearClips(){
 releaseMedia();
 for(const map of [clips,demoClips]){
 for(const clip of map.values())URL.revokeObjectURL(clip.url);
 map.clear();
 }
}
function mediaCard(host,asset,id=null){
 const box=document.createElement('section');
 box.className='lessonPlayer';
 box.innerHTML='<small></small><h3></h3><div class="avControls"><label>Hız <select aria-label="Oynatma hızı"><option value="0.5">0,5×</option><option value="0.75">0,75×</option><option selected value="1">1×</option><option value="1.25">1,25×</option><option value="1.5">1,5×</option></select></label><label><input type="checkbox"> Tekrarla</label><button type="button">↺ Başa dön</button></div><div class="avStatus" role="status"></div>';
 const video=asset.type==='video',title=asset.title||(video?'Ders videosu':'Ders kaydı');
 box.querySelector('small').textContent=video?'VİDEO':'SES';
 box.querySelector('h3').textContent=title;
 const player=document.createElement(asset.type),status=box.querySelector('.avStatus'),speed=box.querySelector('select'),repeat=box.querySelector('input');
 mountedMedia.set(player,id);
 player.controls=true;player.preload='metadata';player.playsInline=true;player.setAttribute('aria-label',title);
 if(video&&asset.captions){
 const track=document.createElement('track');track.kind='captions';track.label='Türkçe';track.srclang='tr';track.src=asset.captions;track.default=true;player.append(track);
 }
 if(asset.transcript){
 const details=document.createElement('details');details.innerHTML='<summary>Ders metni</summary><p></p>';details.lastChild.textContent=asset.transcript;box.append(details);
 }
 box.querySelector('h3').after(player);host.append(box);
 const current=()=>mountedMedia.has(player);
 speed.onchange=()=>{player.playbackRate=Number(speed.value)};
 repeat.onchange=()=>{player.loop=repeat.checked};
 box.querySelector('button').onclick=()=>{if(player.readyState){player.currentTime=0;rememberMedia(player,id);status.textContent=''}};
 player.onplay=()=>{
 if(!current())return;
 for(const other of mountedMedia.keys())if(other!==player)other.pause();
 status.textContent='';
 };
 player.onloadedmetadata=()=>{
 if(!current())return;
 const at=id?state.media?.[id]:0;
 if(at>0&&at<player.duration){player.currentTime=at;status.textContent='Kaldığın yerden devam edebilirsin.'}
 };
 let last=-1;
 player.ontimeupdate=()=>{const sec=Math.floor(player.currentTime);if(current()&&last!==sec){last=sec;rememberMedia(player,id)}};
 player.onpause=player.onended=()=>{if(current())rememberMedia(player,id)};
 player.onerror=()=>{
 if(!current())return;
 status.textContent='Kayıt açılamadı. Dosyayı veya bağlantıyı kontrol et.';
 box.querySelectorAll('button,input,select').forEach(x=>x.disabled=true);
 };
 player.src=asset.src;
}
function mountLessonMedia(l,step){
 const host=root.querySelector('#media');
 for(const item of [...(l.media||[]),...(mediaCatalog[l.id]||[])]){
 if(item.step!==step||!item.src||!['audio','video'].includes(item.type))continue;
 mediaCard(host,item,JSON.stringify([state.course,l.id,step,item.id,item.version??1]));
 }
}
function localMedia(host,input,map,key){
 function show(){
 releaseMedia(host);host.replaceChildren();
 const clip=map.get(key);
 if(clip)mediaCard(host,{src:clip.url,type:clip.type,title:clip.name});
 }
 input.onchange=()=>{
 const file=input.files[0];if(!file)return;
 input.value='';
 const type=file.type.split('/')[0];
 if(!['audio','video'].includes(type)||!input.accept.includes(type)){
 show();host.append(' Desteklenen bir kayıt seç.');return;
 }
 releaseMedia(host);
 if(map.has(key))URL.revokeObjectURL(map.get(key).url);
 map.set(key,{url:URL.createObjectURL(file),type,name:file.name});show();
 };
 show();
}
const clips=new Map();
function workshop(a){
 const plate=root.querySelector('.plate'),box=document.createElement('div');
 if(!plate)return;
 plate.replaceWith(box);box.className='studio';
 box.innerHTML='<div class="modes">'+['Yazılış','Sen çiz','Dinle'].map(s=>'<button>'+s+'</button>').join('')+'</div><div class="desk"></div>';
 const desk=box.lastElementChild,buttons=[...box.querySelectorAll('button')],paths=strokes[a];
 let mode=0,ink=[],speed=1,frame=0;
 function switchTo(n){releaseMedia(desk);
  cancelAnimationFrame(frame);mode=n;buttons.forEach((b,i)=>b.setAttribute('aria-pressed',n===i));
  const intro='<div class="model"><span lang="ar">'+a+'</span><div><b>'+names[a]+'</b><small>Tek başına yazılışı</small></div></div>';
  if(n===2){
   desk.innerHTML=intro+'<div class="listen"><b>Dinle ve tekrar et</b><p>Diyanet Elif-Bâ’da “Harfler ve Sesleri” bölümünden '+names[a]+' harfini seç. Dinledikten sonra aynı sesi yavaşça tekrarla.</p><a href="https://kuran.diyanet.gov.tr/elifba/" target="_blank" rel="noopener">Diyanet Elif-Bâ’yı aç ↗</a><hr><label class="upload">Cihazdan ses seç<input type="file" accept="audio/*"></label><small>Seçilen kayıt yalnızca bu oturumda kullanılır.</small><div id="player"></div></div>';
   localMedia(desk.querySelector('#player'),desk.querySelector('input'),clips,a);return;
  }
  desk.innerHTML=intro+'<svg class="guide" viewBox="0 0 210 165" aria-label="'+names[a]+' yazım örneği"><path d="M0 53H210M0 114H210M0 146H210" stroke="#c69d5d" stroke-width=".6" stroke-dasharray="3 3"/><g stroke-linecap="round" stroke-linejoin="round" stroke-width="9" fill="none"><g stroke="#dcd3ba">'+paths.map(d=>'<path d="'+d+'"/>').join('')+'</g><g stroke="#13463f" class="drawing"></g></g><circle id="tip" r="5" fill="#d9992e" stroke="#80541a" visibility="hidden"/></svg><div class="actions">'+(n?'<button>Geri al</button><button>Temizle</button>':'<button>▶ Yazılışı izle</button><button>1×</button>')+'</div><small class="how"></small>';
  const svg=desk.querySelector('svg'),drawing=svg.querySelector('.drawing'),tip=svg.querySelector('circle'),how=desk.querySelector('.how'),[first,second]=desk.querySelectorAll('.actions button');
  if(n){
   svg.style.touchAction='none';svg.style.cursor='crosshair';how.textContent='Soluk çizgilerin üzerinden geç. Örneği görmek için Yazılış’a dön.';
   let pointer=null;
   function redraw(){drawing.innerHTML=ink.map(d=>'<path d="'+d+'"/>').join('');first.disabled=second.disabled=!ink.length}
   const xy=e=>{const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());return p.x.toFixed(1)+' '+p.y.toFixed(1)};
   svg.onpointerdown=e=>{if(pointer!==null||e.button!==0)return;svg.setPointerCapture(e.pointerId);pointer=e.pointerId;ink.push('M'+xy(e)+'h.1');redraw()};
   svg.onpointermove=e=>{if(pointer!==e.pointerId)return;ink[ink.length-1]+='L'+xy(e);drawing.lastChild.setAttribute('d',ink.at(-1))};
   svg.onlostpointercapture=e=>{if(pointer===e.pointerId)pointer=null};
   first.onclick=()=>{ink.pop();redraw()};second.onclick=()=>{ink=[];redraw()};redraw();return;
  }
  drawing.innerHTML=paths.map(d=>'<path d="'+d+'"/>').join('');
  how.textContent='Önce hareketi izle, sonra “Sen çiz” ile dene.';
  second.textContent=speed===1?'1×':'0,5×';second.onclick=()=>{speed=speed===1?.5:1;second.textContent=speed===1?'1×':'0,5×';first.click()};
  first.onclick=()=>{
   cancelAnimationFrame(frame);first.textContent='↻ Tekrar izle';
   const lines=[...drawing.children];lines.forEach(p=>p.setAttribute('visibility','hidden'));
   let i=0,start=performance.now();
   function run(now){
    if(!box.isConnected)return;
    const p=lines[i],length=p.getTotalLength(),ratio=Math.min(1,(now-start)*speed/Math.max(450,length*8));
    const point=p.getPointAtLength(length*ratio);
    how.textContent='Adım '+(i+1)+' / '+lines.length+(length<2?' · Noktayı koy':' · Altın noktayı takip et');
    p.setAttribute('visibility','visible');p.style.strokeDasharray=ratio*length+' '+(length+1);
    tip.setAttribute('visibility','visible');tip.setAttribute('cx',point.x);tip.setAttribute('cy',point.y);
    if(ratio===1){p.style.strokeDasharray='none';start=now;if(++i===lines.length){tip.setAttribute('visibility','hidden');how.textContent='Şimdi “Sen çiz” ile sıra sende.';return}}
    frame=requestAnimationFrame(run);
   }frame=requestAnimationFrame(run);
  };
 }
 buttons.forEach((b,i)=>b.onclick=()=>switchTo(i));switchTo(0);
}

const standalone='ادذرزو';
const arabLine=(s,cls='')=>'<div class="ink '+cls+'" dir="rtl" lang="ar">'+s+'</div>';
const highlight=a=>'<span class="target">'+a+'</span>';
const positionNames=['Yalnız','Başta','Ortada','Sonda'];
const moveAllowed=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches;
function positions(el){
 const a=el.dataset.shape,f=forms.find(row=>row[0]===a),single=standalone.includes(a);
 const examples=[highlight(a),highlight(a)+'م','م'+highlight(a)+'م','م'+highlight(a)];
 const descriptions=['Tek başına harfin gövdesini ve varsa noktalarını incele.',single?'Soldaki mîme bağlanmaz.':'Soldaki mîme bağlanır.',single?'Sağdaki mîme bağlanır. Solda bağlantı kesilir.':'İki taraftan da mîme bağlanır.','Sağdaki mîme bağlanarak satırı bitirir.'];
 if(a==='ء'){
  el.innerHTML='<div class="paper">'+arabLine('ء')+'<strong>Bağımsız hemze</strong><p>Hemze tek başına veya bir taşıyıcı üzerinde yazılabilir. Aşağıdaki örneklere dokun.</p><div class="tiles" dir="rtl">'+['ء','أ','إ','ؤ','ئ'].map(x=>'<button lang="ar">'+x+'</button>').join('')+'</div><div class="explain" role="status"></div></div>';
  el.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{el.querySelector('.ink').textContent=b.textContent;el.querySelector('.explain').textContent=['Bağımsız hemze','Elif üzerinde hemze','Elif altında hemze','Vâv üzerinde hemze','Yâ biçimli taşıyıcı üzerinde hemze'][i];b.parentNode.querySelectorAll('button').forEach(v=>v.setAttribute('aria-pressed',v===b))});el.querySelector('button').click();return;
 }
 el.innerHTML='<div class="picks">'+positionNames.map((n,i)=>'<button>'+arabLine(f[i+1])+'<b>'+n+'</b></button>').join('')+'</div><div class="paper"><small></small><div class="sequence"></div><div class="explain" aria-live="polite"></div></div><div class="actions"><button>▶ Sırayla izle</button><button>1×</button></div><small>Renkli harf '+names[a]+'. Gri mîmler bağlantıyı gösterir. Bunlar yazı alıştırmasıdır.</small>';
 let timer,idx=0,slow=false,playing=false;
 const picks=[...el.querySelectorAll('.picks button')],seq=el.querySelector('.sequence'),[play,speed]=el.querySelectorAll('.actions button');
 function stop(){clearTimeout(timer);playing=false;play.textContent='▶ Sırayla izle'}
 function select(i){
  idx=i;picks.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
  el.querySelector('.paper small').textContent=positionNames[i]+' · '+(i+1)+' / 4';
  seq.innerHTML=arabLine(examples[i]);el.querySelector('.explain').textContent=descriptions[i];
  if(moveAllowed())seq.animate([{opacity:.35,transform:'translateX(7px)'},{opacity:1,transform:'none'}],{duration:slow?600:320});
 }
 function cycle(){
  timer=setTimeout(()=>{if(!el.isConnected||!playing)return;if(idx===3)return stop();select(idx+1);cycle()},slow?3900:2100);
 }
 picks.forEach((b,i)=>b.onclick=()=>{stop();select(i)});
 play.onclick=()=>{if(playing)return stop();playing=true;play.textContent='Ⅱ Duraklat';if(idx===3)select(0);cycle()};
 speed.onclick=()=>{slow=!slow;speed.textContent=slow?'0,5×':'1×';if(playing){clearTimeout(timer);cycle()}};
 select(0);
}
function buildWord(el){
 const parts=el.dataset.word.match(/[\u0621-\u064a][\u064b-\u065f]*/gu);
 const key=lesson.id+'-'+pos;
 const record=state.combos??={};
 let k=Math.max(0,Math.min(parts.length,record[key]||0)),timer;
 const next=root.querySelector('button.dark');
 el.innerHTML='<div class="paper"><small>ÖRNEK</small>'+arabLine(parts.join(''))+'<div class="slots" dir="rtl"></div><div class="live"></div></div><p class="help" role="status"></p><div class="tiles" dir="rtl"></div><div class="actions"><button>↶ Geri al</button><button>Baştan</button></div><button class="demo">▶ Birleşmeyi izle</button>';
 const [undo,reset]=el.querySelectorAll('.actions button'),play=el.querySelector('.demo'),tiles=el.querySelector('.tiles'),help=el.querySelector('.help'),live=el.querySelector('.live');
 const items=parts.map((p,i)=>({p,i}));items.push(items.shift());
 tiles.innerHTML=items.map(o=>'<button lang="ar">'+o.p+'</button>').join('');
 function show(i,demo=false){
  el.querySelector('.slots').innerHTML=parts.map((x,j)=>'<span lang="ar" class="'+(i===j?'waiting':'')+'">'+(j<i?x:'')+'</span>').join('');
  live.innerHTML=arabLine(parts.slice(0,i).join('')||' ');
  if(moveAllowed()&&i)live.animate([{transform:'translateX(9px)',opacity:.45},{transform:'none',opacity:1}],250);
  [...tiles.children].forEach((b,j)=>b.disabled=demo||items[j].i<i);
  help.textContent=(demo?'Örnek · ':'')+(i===0?'En sağdaki harften başlayarak aşağıdaki kartlara dokun.':i===parts.length?'Kelime tamamlandı. '+(standalone.includes(parts[i-2][0])?'Bağlantı kesilse de kelime devam eder.':'Harfleri sağdan sola takip et.'):standalone.includes(parts[i-1][0])?'Bu harf soluna bağlanmaz. Sıradaki harfi seç.':'Sıradaki harfi ve harekesini bul.');
  undo.disabled=reset.disabled=demo||!k;next.hidden=demo||k!==parts.length;
 }
 function update(){record[key]=k;save();show(k)}
 items.forEach(({p},j)=>tiles.children[j].onclick=()=>{
  if(p!==parts[k]){help.textContent='Tekrar dene. Sağdan '+(k+1)+'. harfin noktalarına ve harekesine bak.';return}
  k++;update();
 });
 undo.onclick=()=>{k--;update()};reset.onclick=()=>{k=0;update()};
 function stop(){clearInterval(timer);timer=null;play.textContent='▶ Birleşmeyi izle';show(k)}
 play.onclick=()=>{if(timer)return stop();play.textContent='Ⅱ Örneği kapat';let i=0;show(i,true);
 timer=setInterval(()=>{if(!el.isConnected||i===parts.length)return stop();show(++i,true)},1350)};
 show(k);
}
function mountWriting(){
 root.querySelectorAll('[data-shape]').forEach(positions);
 root.querySelectorAll('[data-word]').forEach(buildWord);
}

const signSets={
 short:{names:['Üstün','Esre','Ötre'],tips:har.map(x=>x.description),rows:[...'بتنم'].map(c=>[c,...har.map(h=>c+h.mark)]),labels:['Harf','Harekeli harf']},
 closed:{names:['Cezm','Şedde'],tips:['Son harfteki küçük halkayı bul. Bu harfe yeni bir sesli harf eklemeden önceki heceyi kapat.','Aynı harfi iki kez düşün. İlki önceki heceyi kapatır, ikincisi kendi harekesiyle okunur.'],rows:[[['مِ','مِنْ'],['هَ','هَلْ'],['لَ','لَمْ']],[['رَبْ + بِ','رَبِّ'],['إِنْ + نَ','إِنَّ'],['ثُمْ + مَ','ثُمَّ']]],labels:['İlk ses','Birlikte']},
 double:{names:['İki üstün','İki esre','İki ötre'],tips:['Son harfin üzerinde iki çizgi var. Bu örneklerde sona elif de eklenir.','Son harfin altında iki eğik çizgi var.','Son harfin üzerinde çift ötre işareti var.'].map((s,i)=>s+' Bağlayarak okurken temel ses “'+['an / en','in','un'][i]+'” olur. Duruş ve sonraki harf okunuşu etkileyebilir.'),rows:['عَلِيم','حَكِيم','كِتَاب'].map(c=>[c,c+'ًا',c+'ٍ',c+'ٌ']),labels:['Tenvinsiz','Tenvinli']},
 long:{names:['Elif','Vâv','Yâ'],tips:['Üstünden sonra elif','Ötreden sonra harekesiz vâv','Esreden sonra harekesiz yâ'].map(t=>t+' gelince ses uzar. Çizgiler kısa sesle doğal uzatma arasındaki süre farkını gösterir.'),rows:[...'بنت'].map(c=>['َ','ُ','ِ'].map((m,i)=>[c+m,c+m+'اوي'[i]])),labels:['Kısa · 1 birim','Uzun · 2 birim']}
};
function signPairs(k,i){
 const rows=signSets[k].rows;
 return k==='closed'?rows[i]:rows.map(row=>k==='long'?row[i]:[row[0],row[i+1]]);
}
for(const [g,items] of [[2,['short','short','short','short','short']],[4,['closed','closed','double','double','double','closed']],[5,Array(5).fill('long')]]){
 pathLessons.filter(l=>l.group===g).forEach((l,n)=>{
 const k=items[n],s=signSets[k],i=k==='double'?n-2:n%s.names.length;
 const demo='<div class="signLab" data-kind="'+k+'" data-idx="'+i+'"></div>';
 const qs=l.steps.filter(x=>typeof x==='object');
 if(g===4&&n<5)qs[0].explanation=s.tips[i];
 if(g===4&&n===5){
 for(let j=0;j<3;j++)qs[6+j]=ask(signPairs('double',j)[0][1],'Sonda hangi tenvin var?',signSets.double.names[j],signSets.double.names,signSets.double.tips[j]);
 qs[9]=ask('عَلِيمٌ','Tenvin için ayrı bir nûn harfi yazılmış mı?','Hayır',['Evet','Hayır'],'Sondaki çift ötreye dikkat et.');
 }
 let choices=s.names.map((_,j)=>signPairs(k,j)[(n+1)%3][1]);
 if(k==='closed')choices=['هَلْ','ثُمَّ','عَلِيمٍ'];
 const answer=choices[i];
 choices.push(...choices.splice(0,(n+1)%3));
 const prompt=k==='long'?s.names[i]+' ile uzatılan örneği seç.':s.names[i]+' işaretini taşıyan örneği seç.';
 l.steps=[demo,ask('',prompt,answer,choices,s.tips[i]),...l.steps.filter(x=>typeof x==='string').slice(1),...qs];
 });
}
function mountMarks(){
 const el=document.querySelector('.signLab');if(!el)return;
 const k=el.dataset.kind,s=signSets[k];let i=Number(el.dataset.idx),j=0;
 function replay(){
 const box=el.querySelector('.pair');box.getAnimations({subtree:true}).forEach(a=>a.cancel());
 if(!moveAllowed())return;
 box.querySelectorAll('b').forEach((b,n)=>b.animate([{opacity:.25,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:400,delay:n*480,fill:'backwards'}));
 box.querySelectorAll('em').forEach((bar,n)=>bar.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:480*(n+1),delay:n*480,fill:'backwards'}));
 }
 function render(focus){
 const pairs=signPairs(k,i),pair=pairs[j];
 const title={short:har[i]?.name+' · '+har[i]?.arabic,closed:su.units[i].title,double:su.units[i+2].title,long:med.units[i].title};
 el.closest('.panel').querySelector('h2').textContent=i===Number(el.dataset.idx)?lesson.title:title[k];
 const buttons=(values,active,tag,ar)=>'<div class="signRow">'+values.map((v,a)=>'<button '+(ar?'lang="ar" dir="rtl"':'')+' data-'+tag+'="'+a+'" aria-pressed="'+(a===active)+'">'+v+'</button>').join('')+'</div>';
 el.innerHTML=buttons(s.names,i,'pick',false)+'<div class="pair" aria-live="polite">'+pair.map((c,n)=>(n?'<span aria-hidden="true">→</span>':'')+'<div><b dir="rtl" lang="ar">'+c+'</b>'+(k==='long'?'<em></em>':'')+'<span>'+(!n&&k==='closed'&&i?'Ses çözümü':s.labels[n])+'</span></div>').join('')+'</div><p>'+s.tips[i]+'</p><small>ÖRNEK SEÇ</small>'+buttons(pairs.map(x=>x[k==='closed'?1:0]),j,'sample',true)+(moveAllowed()?'<button class="again">↻ Yeniden göster</button>':'');
 if(focus)el.querySelector(focus).focus({preventScroll:true});replay();
 }
 el.onclick=e=>{const b=e.target.closest('button');if(!b)return;
 if(b.hasAttribute('data-pick')){i=+b.dataset.pick;render('[data-pick="'+i+'"]')}
 else if(b.hasAttribute('data-sample')){j=+b.dataset.sample;render('[data-sample="'+j+'"]')}
 else replay()};
 render();
}


const readingLessons=pathLessons.filter(l=>l.group===6);
const readingSets=[
 [['رَبِّ','رَ بِّ','İlk harfin üstündeki çizgiyi bul.','Be üzerinde şedde, altında esre var.'],['مِنْ','مِ نْ','Mîm esreli.','Nûn cezimli. Önceki sesle birleştir.'],['أَحَدٌ','أَ حَ دٌ','İlk harf üstünlü.','Ortadaki hâ da üstünlü.','Dâl üzerinde çift ötre var.']],
 [['كَتَبَ','كَ تَ بَ','Kef ile başla.','İki noktalı te ile devam et.','Tek noktası altta olan be ile bitir.'],['خَلَقَ','خَ لَ قَ','Üstte tek noktası olan hı ile başla.','Lâmın üstününe bak.','Son harf iki noktalı kāf.'],['وَجَدَ','وَ جَ دَ','Vâv sonraki harfe bağlanmaz.','Cîm harfinin noktasını bul.','Son harf dâl.']],
 [['قَالَ','قَا لَ','Üstünlü kāftan sonra gelen elif sesi uzatır.','Son lâm kısa okunur.'],['نُورٌ','نُو رٌ','Ötreli nûndan sonra vâv uzatma görevi görür.','Râ üzerinde çift ötre var.'],['قِيلَ','قِي لَ','Esreli kāftan sonra yâ sesi uzatır.','Son lâm kısa okunur.']],
 [
 ['قُلْ هُوَ اللّٰهُ اَحَدٌۚ','Lâmın üzerindeki cezmi fark et.','He ve vâv üstünlü.','Şeddeyi ve küçük dik çizgiyi bul.','Kelimenin sonundaki çift ötreyi bul.'],
 ['اَللّٰهُ الصَّمَدُۚ','Lâmın üzerindeki şeddeye bak.','Sâdın üzerindeki şeddeyi bul.'],
 ['لَمْ یَلِدْ وَلَمْ یُولَدْۙ','Mîm cezimli.','Son dâl cezimli.','Başta vâv var. Sonu ilk kelimeyle aynı.','Ötreli yâdan sonra uzatma harfi vâv var.'],
 ['وَلَمْ یَكُنْ لَهُ كُفُوًا اَحَدٌ','İlk kelimeyi önceki ayette de gördün.','Sondaki nûn cezimli.','Lâm üstünlü, he ötreli.','Son bölümde iki üstün var.','İlk ayetin son kelimesini hatırla.']
 ].map(([line,...tips])=>[line,line,...tips])
];
const readAr=s=>'<b lang="ar" dir="rtl">'+s+'</b>';
const exam=readingLessons[4];
exam.steps[6]=ask('أَحَدٌ','Dâlde hangi işaret var?','İki ötre',['İki üstün','İki esre','İki ötre'],'Son harfin üstündeki işareti incele.');
exam.steps[6].topic='Tenvin';
exam.steps[7].prompt='Bu örnekte son harfin altında iki çizgi var.';
exam.steps.forEach((q,i)=>q.review=[0,1,1,0,0,0,0,0,2,2,2,1,0,0,3][i]);
const reviewCount=exam.steps.length;
exam.steps.push('<div id="readResult"></div>');
readingLessons[3].title='İhlâs sûresi · Dört ayet';
readingLessons[3].source+='<p><a href="https://kuran.diyanet.gov.tr/kuran?ayet=1&sure=112" target="_blank" rel="noopener">Diyanet · İhlâs sûresi 1–4</a></p>';
readingSets.forEach((set,g)=>{
 const l=readingLessons[g];
 l.steps=[...set.map((_,n)=>'<div class="readLab" data-set="'+g+'" data-line="'+n+'"></div>'),...l.steps.filter(v=>typeof v==='object')];
});
readingLessons[3].steps.push(ask('اَللّٰهُ الصَّمَدُۚ','İkinci kelimede hangi harf şeddeli?','Sâd',['Dâl','Sâd','Mîm'],'Sâdın üstündeki işareti incele.'),ask('یُولَدْۙ','İlk sesi hangi harf uzatır?','Vâv',['Lâm','Dâl','Vâv'],'Ötreli yâdan sonra gelen harfe bak.'),ask('وَلَمْ یَكُنْ لَهُ كُفُوًا اَحَدٌ','İlk ayetle ortak olan son kelimeyi bul.','اَحَدٌ',['لَهُ','اَحَدٌ','یَكُنْ'],'Soldaki son kelimeye bak.'));
function trackReadAnswer(ok){
 if(lesson!==exam)return;
 state.firstRead??={};state.firstRead[pos]??=ok;save();
}
function mountReading(){
 const result=root.querySelector('#readResult');
 if(result){
 const missed=exam.steps.slice(0,reviewCount).filter((_,i)=>!state.firstRead?.[i]);
 const groups=[...new Set(missed.map(q=>q.review))];
 result.innerHTML='<small>İLK DENEMEDE DOĞRU</small><h2>'+(reviewCount-missed.length)+' / '+reviewCount+'</h2><p>'+(missed.length?'Düzelttiğin yanıtları pekiştirmek için bu dersleri tekrar edebilirsin.':'Tüm soruları ilk denemede doğru yanıtladın.')+'</p>'+groups.map(i=>'<button class="revisit" onclick="openLesson(0,'+pathLessons.indexOf(readingLessons[i])+')">'+readingLessons[i].title+' ›</button>').join('')+'<p>Bu sonuç işaretleri tanıma ve okuma sırası içindir. Telaffuzunu bir öğreticiye dinlet.</p><button class="revisit" id="retryRead">Değerlendirmeyi yeniden çöz</button>';
 result.querySelector('#retryRead').onclick=()=>{state.firstRead={};for(let i=0;i<reviewCount;i++)delete state.answers[exam.id+'-'+i];pos=0;draw()};
 return;
 }
 const el=root.querySelector('.readLab');if(!el)return;
 const g=+el.dataset.set,n=+el.dataset.line,verse=g===3,[line,parts,...tips]=readingSets[g][n],words=parts.split(' ');
 const next=root.querySelector('button.dark'),id=lesson.id+'-'+pos;
 state.readSteps??={};let cursor=state.readSteps[id]||0;
 const total=2*words.length;
 el.innerHTML='<small>'+(verse?'İHLÂS · '+(n+1)+'. AYET':'KELİME '+(n+1)+' / 3')+'</small><div class="readWhole" dir="rtl" lang="ar">'+line+'</div><div class="readStatus" role="status"></div><div class="readTiles" dir="rtl">'+words.map((w,i)=>'<button data-wordindex="'+i+'">'+readAr(w)+'</button>').join('')+'</div><p class="readHint" aria-live="polite"></p><button class="revisit">↻ Baştan çalış</button>';
 const buttons=[...el.querySelectorAll('[data-wordindex]')],hint=el.querySelector('.readHint');
 function update(){
 const complete=cursor===total,solo=cursor>=words.length,index=cursor%words.length;
 next.hidden=!complete;next.style.display=complete?'':'none';
 el.querySelector('.readStatus').textContent=complete?'✓ Sıralama tamamlandı':(solo?'Şimdi sen seç':'Birlikte takip et')+' · '+(index+1)+' / '+words.length;
 buttons.forEach((b,i)=>{b.disabled=complete||i<index;b.className=b.disabled?'readDone':!solo&&i===index?'readNow':''});
 hint.textContent=complete?'Şimdi üstteki '+(verse?'ayeti':'kelimeyi')+' bir bütün olarak oku.':solo?'Sağdan sola, sıradaki '+(verse?'kelimeyi':'parçayı')+' seç.':tips[index]+' Altın çerçeveli kutuya dokun.';
 state.readSteps[id]=cursor;save();
 }
 buttons.forEach((b,i)=>b.onclick=()=>{
 if(i!==cursor%words.length){hint.textContent='Sağdan başla. '+tips[cursor%words.length];return}
 cursor++;update();
 if(moveAllowed())el.querySelector('.readStatus').animate([{opacity:.45},{opacity:1}],260);
 });
 el.querySelector('.revisit').onclick=()=>{cursor=0;update()};update();
}

const memoryBooks=[
 [112,'İhlâs',readingSets[3].map(v=>v[0])],
 [113,'Felak',['قُلْ اَعُوذُ بِرَبِّ الْفَلَقِۙ','مِنْ شَرِّ مَا خَلَقَۙ','وَمِنْ شَرِّ غَاسِقٍ اِذَا وَقَبَۙ','وَمِنْ شَرِّ النَّفَّاثَاتِ فِی الْعُقَدِۙ','وَمِنْ شَرِّ حَاسِدٍ اِذَا حَسَدَ']],
 [114,'Nâs',['قُلْ اَعُوذُ بِرَبِّ النَّاسِۙ','مَلِكِ النَّاسِۙ','اِلٰهِ النَّاسِۙ','مِنْ شَرِّ الْوَسْوَاسِ الْخَنَّاسِۙ','اَلَّذٖی یُوَسْوِسُ فٖی صُدُورِ النَّاسِۙ','مِنَ الْجِنَّةِ وَالنَّاسِ']]
];
modules.push('Kısa sûreler ve ezber');
memoryBooks.forEach(([id,name,lines])=>{
 pathLessons.push({group:7,id:'ezber-'+id,title:name+' sûresi',book:id,media:[],
 source:'<a href="https://kuran.diyanet.gov.tr/kuran?ayet=1&sure='+id+'" target="_blank" rel="noopener">Diyanet · '+name+' sûresi</a>',
 steps:[...lines.map(()=>'<div class="memo"></div>'),'<div class="memo"></div>']});
});
function memoryDay(delta=0){
 const now=new Date();return Date.UTC(now.getFullYear(),now.getMonth(),now.getDate()+delta)/86400000;
}
function memoryLabel(record){
 const days=record.due-memoryDay();
 return days<=0?'Bugün tekrar et':days===1?'Yarın':days+' gün sonra';
}
function memoryList(){
 const entries=[];
 for(const [id,name,lines] of memoryBooks)lines.forEach((line,i)=>{
 const rec=state.memo?.[id+'-'+i];if(rec)entries.push({id,name,i,rec});
 });
 if(!entries.length)return '';
 entries.sort((a,b)=>a.rec.due-b.rec.due);
 const due=entries.filter(e=>e.rec.due<=memoryDay()).length;
 return '<section class="panel"><small>EZBER DEFTERİ</small><h3>Bugün '+due+' ayet tekrarı</h3>'+entries.map(({id,name,i,rec})=>'<button class="memoGo" onclick="memoryJump('+id+','+i+')">'+name+' · '+(i+1)+'. ayet <span>'+memoryLabel(rec)+' ›</span></button>').join('')+'</section>';
}
function memoryJump(id,i){
 const index=pathLessons.findIndex(l=>l.book===id);state.steps[pathLessons[index].id]=i;openLesson(0,index);
}
function mountMemory(){
 const el=root.querySelector('.memo');if(!el)return;
 const [id,name,lines]=memoryBooks.find(b=>b[0]===lesson.book);
 state.memo??={};
 const next=root.querySelector('button.dark'),key=id+'-'+pos;
 const arabic=str=>'<div class="readWhole" lang="ar" dir="rtl">'+str+'</div>';
 const button=(act,label)=>'<button class="memoBtn" data-act="'+act+'">'+label+'</button>';
 const allow=on=>{next.hidden=!on;next.style.display=on?'':'none'};
 if(pos===lines.length){
 const missing=lines.findIndex((_,i)=>!state.memo[id+'-'+i]);allow(false);
 let shown=0;
 function show(){
 el.innerHTML='<small>SÛREYİ BİRLEŞTİR</small><p>Her ayeti önce ezberden oku. Ardından açıp kendin kontrol et.</p><div class="memoLines" dir="rtl" lang="ar">'+lines.slice(0,shown).map((line,i)=>'<span>'+line+' ﴿'+(i+1).toLocaleString('ar-EG')+'﴾</span>').join(' ')+'</div>'+(shown<lines.length?button('more',(shown+1)+'. ayeti göster'):button('again','↻ Yeniden oku')+'<p>Bu çalışma kendi değerlendirmene dayanır. Telaffuzunu bir öğreticiye dinlet.</p>'+lines.map((_,i)=>'<button class="memoGo" onclick="memoryJump('+id+','+i+')">'+(i+1)+'. ayet <span>'+(state.memo[id+'-'+i]?memoryLabel(state.memo[id+'-'+i]):'Çalış')+' ›</span></button>').join(''));
 allow(shown===lines.length&&missing<0);
 }
 el.onclick=e=>{const a=e.target.dataset.act;if(a==='more'||a==='again'){shown=a==='more'?shown+1:0;show()}};show();return;
 }
 const line=lines[pos];let mode=state.memo[key]?.due<=memoryDay()?'hidden':'read',hint=false;
 function render(){
 const rec=state.memo[key],hidden=mode==='hidden';
 allow(mode==='rated'||(mode==='read'&&!!rec));
 el.innerHTML='<small>AYET '+(pos+1)+' / '+lines.length+'</small><div aria-live="polite">'+(hidden?(hint?arabic(line.split(' ')[0]+' …'):'<div class="memoCover">Şimdi ezberden oku</div>'):arabic(line))+'</div>'+
 (mode==='read'?'<p>Ayeti dikkatle oku. Hazır olduğunda metni gizleyip tekrar et.</p>'+button('hide','Metni gizle')+(rec?'<p>'+memoryLabel(rec)+'</p>':''):
 hidden?(!hint?button('hint','İlk kelimeyi göster'):'')+button('check','Ayeti aç ve kontrol et'):
 mode==='check'?'<p>Okuduğunu ayetle karşılaştır. Nasıl geçti?</p>'+button('hard','Tekrar çalışacağım')+button('good',hint?'İpucuyla hatırladım':'Hatırladım'):
 '<p role="status">✓ Çalışmalarıma kaydedildi · '+memoryLabel(rec)+'</p>'+button('hide','↻ Tekrar dene'));
 }
 el.onclick=e=>{
 const a=e.target.dataset.act;if(!a)return;
 if(a==='hide'){mode='hidden';hint=false}
 if(a==='hint')hint=true;
 if(a==='check')mode='check';
 if(a==='hard'||a==='good'){
 const prev=state.memo[key],today=memoryDay();
 const level=a==='hard'?0:hint?1:Math.min(3,(prev?.level||0)+(prev?.due>today?0:1));
 state.memo[key]={level,due:prev?.due>today&&level===prev.level?prev.due:memoryDay([0,1,3,7][level])};
 mode='rated';save();
 }
 render();
 };render();
}

const tajCourse=courses[1];
const tajData=[
 ['Harfin çıkış bölgesini seç.',['Boğaz','Dil','Dudaklar'],[
 ['حَ','حَ',0,'Hâ sesi boğazın orta bölümünden çıkar.'],['مَ','مَ',2,'Mîm için dudaklar birleşir.'],['تَ','تَ',1,'Te sesini çıkarırken dil ucu üst ön dişlerin dibine yaklaşır.']]],
 ['İlk harf bu örnekte nasıl okunur?',['Kalın','İnce'],[
 ['قَلْبٌ','قَ',0,'Kāf kalın okunan yedi harften biridir.'],['سَمِيعٌ','سَ',1,'Sîn ince okunur. Sâd ile karşılaştır.'],['صِرَاطَ','صِ',0,'Sâd esreli olsa da kalınlık özelliğini korur.']]],
 ['Başta bulunan takının lâmı nasıl okunur?',['Kamerî · Açık','Şemsî · Sonraki harfe katılır'],[
 ['الْكِتَابُ','لْكِ',0,'Kef kamerî harftir. Cezimli lâmı açıkça oku.'],['الرَّحْمٰنُ','لرَّ',1,'Râ şemsî harftir. Lâmı ayrı okuma, râ üzerindeki şeddeyi izle.'],['النَّاسِ','لنَّ',1,'Lâmdan sonraki nûn şeddeli okunur.']]],
 ['Doğal uzatmayı hangi harf sağlıyor?',['Elif','Vâv','Yâ'],[
 ['قَالَ','قَا',0,'Üstünlü kāftan sonra elif gelir.'],['يَقُولُ','قُو',1,'Ötreli kāftan sonra harekesiz vâv gelir.'],['قِيلَ','قِي',2,'Esreli kāftan sonra harekesiz yâ gelir.']]],
 ['Kalkale hangi harfte gerçekleşir?',['Dâl','Cîm','Kāf'],[
 ['أَحَدٌ','دٌ',0,'Burada durduğunda son dâl sakinleşir. Bu örnekte kalkale duruşa bağlıdır.'],['يَجْعَلْ','جْ',1,'Cîm cezimli. Sesi belirginleştirirken fazladan hareke ekleme.'],['يَقْطَعُ','قْ',2,'Kāf cezimli, yanındaki tı ise harekeli.']]],
 ['Bağlayarak okurken sakin nûn veya tenvin için hangi kural geçerli?',['İzhâr','İhfâ','İklâb','İdğam'],[
 ['مِنْ هَادٍ','نْ هَ',0,'He bir boğaz harfidir. Nûn sesini açıkça çıkar.'],['مِنْ شَرِّ','نْ شَ',1,'Şîn öncesinde nûn sesini genizden, gizleyerek oku.'],['سَمِيعٌ بَصِيرٌ','عٌ بَ',2,'Tenvinden sonra be geldiği için nûn sesi gizli bir mîm sesine dönüşür.'],['مِنْ رَبِّهِمْ','نْ رَ',3,'Nûn, sonraki râya geniz sesi eklenmeden katılır.'],['مِنْ مَاءٍ','نْ مَ',3,'Nûn, mîme katılırken geniz sesi korunur.']]],
 ['Bağlayarak okurken sakin mîm için hangi kural uygulanır?',['İhfâ-i şefevî','İdğâm-ı misleyn','İzhâr-ı şefevî'],[
 ['هُمْ بِهِ','مْ بِ',0,'Mîmden sonra be gelir. Mîm sesi dudaklarda gizlenir.'],['لَكُمْ مَا','مْ مَ',1,'İki mîmi geniz sesiyle tek bir şeddeli mîm gibi oku.'],['عَلَيْهِمْ فِيهَا','مْ فِ',2,'Fe öncesinde sakin mîmi açıkça oku.']]],
 ['Bu örnekte hangi özel yazım işaretini görüyorsun?',['Vasl hemzesi','Hançer elif'],[
 ['ٱلْحَمْدُ','ٱ',0,'Başlangıçta okunur. Önceki kelimeye bağlandığında hemze sesi düşer.'],['هَٰذَا','هَٰ',1,'He üzerindeki küçük dik çizgi uzatmayı gösterir.'],['الرَّحْمَٰنِ','مَٰ',1,'Mîm üzerindeki küçük elif uzatmayı gösterir.']]],
 ['Allah lafzındaki lâm veya örnekteki râ nasıl okunur?',['Kalın','İnce'],[
 ['قَالَ اللَّهُ','لَ اللَّ',0,'Allah lafzına bağlanırken önceki ses üstünlüdür. Lâm kalın okunur.'],['بِاللَّهِ','بِاللَّ',1,'Önceki be esrelidir. Allah lafzının lâmı ince okunur.'],['رِزْقًا','رِ',1,'Burada râ esreli olduğu için ince okunur.']]],
 ['Bu durak işareti neyi bildirir?',['Durmak gerekir','Geçmek uygun','İkisi de mümkün'],[
 ['مـ','مـ',0,'Vakf-ı lâzım. Anlamı korumak için burada dur.'],['لا','لا',1,'Ayet içinde bu işarette durmadan devam et.'],['ج','ج',2,'Vakf-ı câiz. Burada durmak da devam etmek de mümkündür.']]]
];
tajCourse.lessons.forEach((l,i)=>{
 const [prompt,options,rows]=tajData[i];
 const original=pages(l);l.tajIntro=original[0];
 l.steps=['<div class="taj" data-topic="'+i+'"></div>',...rows.map((_,n)=>{
 const [word,focus,answer,why]=rows[(n+1)%rows.length];
 if(!word.includes(focus))throw Error(word);
 return {...ask(word,i===4&&word==='أَحَدٌ'?'Bu kelimede durduğunda hangi harfte kalkale oluşur?':prompt,options[answer],options,why),taj:true};
 }),...original];
 l.source+='<p><a href="https://hafiz.meb.gov.tr/pdf/Tecvid_2020.pdf" target="_blank" rel="noopener">MEB · Kur’an’ı Doğru ve Güzel Okuma</a></p>';
});
function mountTaj(){
 const el=root.querySelector('.taj');
 if(!el)return;
 const i=Number(el.dataset.topic),[prompt,options,rows]=tajData[i];
 state.taj??={};
 let index=state.taj[i]||0;
 function show(){
 const [word,focus,answer,why]=rows[index];
 const tabs=rows.map((r,j)=>'<button aria-label="'+(j+1)+'. örnek" aria-pressed="'+(index===j)+'" data-example="'+j+'">'+(j+1)+'</button>').join('');
 el.innerHTML='<div class="tajTabs"><small>ÖRNEKLER</small>'+tabs+'</div><div class="tajBoard"><div dir="rtl" lang="ar">'+word.replace(focus,'<mark>'+focus+'</mark>')+'</div><span>'+options[answer]+'</span></div><p aria-live="polite">'+why+'</p><div class="tajTools"><button data-action="color">Vurguyu gizle</button>'+(moveAllowed()?'<button data-action="play">↻ Yeniden göster</button>':'')+'</div><details><summary>Kuralı incele</summary>'+lesson.tajIntro+'</details>';
 state.taj[i]=index;save();pulse();
 }
 function pulse(){
 const m=el.querySelector('mark');m.getAnimations().forEach(a=>a.cancel());
 if(moveAllowed())m.animate([{color:'#fffaf1',backgroundColor:'transparent'},{color:'#ffdc83',backgroundColor:'#674e24'},{color:'#ffdc83',backgroundColor:'transparent'}],{duration:1350});
 }
 el.onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.hasAttribute('data-example')){index=+b.dataset.example;show();el.querySelector('[aria-pressed=true]').focus({preventScroll:true});return}
 const board=el.querySelector('.tajBoard'),toggle=el.querySelector('[data-action=color]');
 const off=b.dataset.action==='color'&&!board.classList.contains('off');
 board.classList.toggle('off',off);toggle.textContent=off?'Vurguyu göster':'Vurguyu gizle';
 if(off)board.querySelector('mark').getAnimations().forEach(a=>a.cancel());else pulse();
 };
 show();
}


const freshTaj=[
 ['بَ',2,'Be sesinde iki dudak birleşir.'],
 ['طَيِّبٌ',0,'İlk harf tı, kalın harfler arasındadır.'],
 ['الْفَلَقِ',0,'Fe kamerî harflerdendir. Lâmı açıkça oku.'],
 ['نُورٌ',1,'Ötreli nûndan hemen sonra vâv var.'],
 ['قَدْ',0,'Dâl cezimlidir. Kāf ise harekelidir.'],
 ['مِنْ خَيْرٍ',0,'Hı boğaz harflerinden biridir. Nûnu açıkça oku.'],
 ['عَلَيْهِمْ وَلَا',2,'Vâv öncesinde sakin mîm açık okunur.'],
 ['ذَٰلِكَ',1,'Zel üzerindeki küçük elif uzatmaya işaret eder.'],
 ['رَبِّ',0,'Üstünlü râ kalın okunur.'],
 ['قلى',0,'İki tercih de mümkündür. Bu işaret durmanın daha uygun olduğunu bildirir.']
];
tajCourse.lessons.forEach((l,i)=>{
 const [word,a,why]=freshTaj[i], [prompt,options,rows]=tajData[i];
 const test=i===9?ask(word,'Bu işarette hangi tercih daha uygundur?','Durmak',['Geçmek','Durmak'],why):ask(word,prompt,options[a],options,why);
 l.steps.splice(1+rows.length,1,{...test,taj:true});
});

const areas=['Harfler ve yazılış','Harekeler ve birleştirme','İşaretler ve okuma','Tecvid'];
const targets=[[0,0,1],[0,2,2],[0,7,1],[0,13,0],[0,14,1],[0,15,1],[0,16,1],[0,23,1],[0,24,1],[0,25,1],[0,31,1],[0,38,2],[1,2,0],[1,4,1],[1,5,0],[1,6,1]];
const levelBank=targets.map(([c,j,k],i)=>{
 const l=courses[c].lessons[j],q=l.steps.filter(s=>typeof s==='object')[k];
 if(!q?.options?.includes(q.answer)||!q.display||new Set(q.options).size!==q.options.length)throw Error('Soru '+i+' '+JSON.stringify(q));
 return {...q,prompt:i===8?'Nûn üzerindeki işaret hangisi?':i===9?'Be harfinde esreyle birlikte hangi işaret var?':q.prompt,c,j,l,area:Math.floor(i/4)};
});
function levelEntry(){
 const draft=state.trial,report=state.report;
 const title=draft?'Sınava devam et':report?'Başarı karnem':'Seviyemi belirle';
 const detail=draft?draft.a.length+' / 16 yanıtlandı':report?report.score+' / 16 doğru · Öğrenme yolum':'16 soru · Kişisel ders önerileri';
 const card='<button class="lvLink" onclick="levelView()"><span class="lvSeal">✧</span><span><strong>'+title+'</strong><span>'+detail+'</span></span><span>›</span></button>';
 if(tab===0&&state.course<2)root.querySelector('.pick').insertAdjacentHTML('afterend',card);
 if(tab===2)root.insertAdjacentHTML('afterbegin',card+(draft&&report?'<button class="back" onclick="levelReport()">Son karnemi gör ›</button>':''));
}
function levelPage(html){releaseMedia();
 lesson=null;root.innerHTML='<button class="back" onclick="home(tab)">← '+(['Öğrenme Yolu','Çalışmalarım','Gelişimim'][tab])+'</button><div class="lv">'+html+'</div>';educationTop();
}
function levelView(){
 if(state.trial)return levelQuestion();
 if(state.report)return levelReport();
 levelPage('<section class="panel"><small>KUR’AN OKUMA · SEVİYE BELİRLEME</small><h2>Nereden başlamalıyım?</h2><p>Her bölümde dört soru var. Emin değilsen soruyu boş bırakabilirsin. Sonuçlarına göre çalışacağın dersleri sıralayacağız.</p>'+areas.map((a,i)=>'<div class="lvLine"><b>0'+(i+1)+'</b>'+a+'</div>').join('')+'<p>Bu çalışma yazılı işaretleri tanımayı ölçer. Ses kaydı veya telaffuz puanı içermez.</p></section><button class="dark" onclick="levelStart()">Sınava başla ›</button>');
}
function levelStart(){
 const choices=levelBank.map(q=>{const options=[...q.options];for(let i=options.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[options[i],options[j]]=[options[j],options[i]]}return options});
 state.trial={a:[],choices};save();levelQuestion();
}
function levelQuestion(){
 const d=state.trial,i=d.a.length,q=levelBank[i];
 levelPage('<section class="panel"><small>SORU '+(i+1)+' / 16</small><div class="track"><i style="width:'+100*i/16+'%"></i></div><h2>'+areas[q.area]+'</h2><div class="readWhole" lang="ar" dir="rtl">'+q.display+'</div><h3>'+q.prompt+'</h3><div class="lvOptions">'+d.choices[i].map((a,j)=>'<button data-lv="'+j+'" aria-pressed="false" '+(/[ء-ي]/.test(a)?'lang="ar" dir="rtl"':'')+'>'+a+'</button>').join('')+'<button data-lv="-1" aria-pressed="false">Boş bırak</button></div></section><button disabled class="dark" id="lvNext">'+(i===15?'Karnemi gör':'Sonraki soru')+' ›</button><button class="back" onclick="home(tab)">Kaydet ve ara ver</button>');
 const next=root.querySelector('#lvNext');
 root.querySelectorAll('[data-lv]').forEach(b=>b.onclick=()=>{
 root.querySelectorAll('[data-lv]').forEach(x=>x.setAttribute('aria-pressed',x===b?'true':'false'));next.disabled=false;d.selected=+b.dataset.lv;save();
 next.onclick=()=>{
 delete d.selected;d.a.push(d.choices[i][+b.dataset.lv]??null);
 if(i<15){save();levelQuestion();return}
 state.report={a:d.a,score:d.a.filter((v,j)=>v===levelBank[j].answer).length,date:new Date().toLocaleDateString('tr-TR'),studied:[],previous:state.report?.score};
 delete state.trial;save();levelReport();
 };
 });
 if(d.selected!=null)root.querySelector('[data-lv='+String.fromCharCode(34)+d.selected+String.fromCharCode(34)+']').click();
}
function levelReport(){
 const r=state.report,miss=levelBank.map((q,i)=>i).filter(i=>r.a[i]!==levelBank[i].answer),blank=r.a.filter(a=>a===null).length;
 const todo=miss.filter(i=>!r.studied.includes(i));
 const scores=areas.map((_,a)=>4-miss.filter(i=>levelBank[i].area===a).length);
 const stage=scores[0]<3?'Harflerden başla':scores[1]<3?'Harekeleri pekiştir':scores[2]<3?'Okuma pratiği yap':scores[3]<3?'Tecvide odaklan':miss.length?'Eksiklerini pekiştir':'Sûrelerle ilerle';
 const links=[...todo,...miss.filter(i=>r.studied.includes(i))].map(i=>'<button class="memoGo" onclick="levelLesson('+i+')">'+(r.studied.includes(i)?'✓ ':'')+levelBank[i].l.title+' ›</button>').join('');
 levelPage('<section class="lvHero"><small>BAŞARI KARNEM · '+r.date+'</small><h2>'+r.score+' / 16</h2><div>'+r.score+' doğru · '+(miss.length-blank)+' yanlış · '+blank+' boş</div>'+(r.previous!=null?'<div>Önceki sonuç '+r.previous+' / 16</div>':'')+'</section><section class="panel"><h2>'+stage+'</h2>'+areas.map((a,i)=>'<div class="lvScore">'+a+'<b>'+scores[i]+' / 4</b></div><div class="track"><i style="width:'+scores[i]*25+'%"></i></div>').join('')+'<h3>Öğrenme yolum</h3>'+(miss.length?'<p>'+(todo.length?todo.length+' ders kaldı. Yanlış ve boş yanıtlarına göre sıraladık.':'Önerilen dersleri bitirdin. Yeniden sınava girebilirsin.')+'</p>'+links:'<button class="memoGo" onclick="memoryJump(112,0)">İhlâs sûresiyle çalış ›</button>')+'</section>'+
 reveal('Yanıtlarımı incele',levelBank.map((q,i)=>'<div class="lvReview"><small>'+(i+1)+'. SORU · '+(r.a[i]===null?'BOŞ':r.a[i]===q.answer?'DOĞRU':'YANLIŞ')+'</small><div dir="rtl" lang="ar">'+q.display+'</div>'+q.prompt+'<p>Yanıtın · '+(r.a[i]??'Boş')+'<br>Doğru yanıt · '+q.answer+'</p>'+q.explanation+'</div>').join(''))+
 '<button class="dark" onclick="'+(state.trial?'levelQuestion()':'levelStart()')+'">'+(state.trial?'Sınava devam et':'Yeniden dene')+'</button><p>Öneriler dört soruluk konu sonuçlarına dayanır. Telaffuzun değerlendirilmez.</p>');
}
function levelLesson(i){
 const q=levelBank[i];state.fromReport=q.l.id;openLesson(q.c,q.j);
}
function levelCompleted(){
 const r=state.report;if(!r)return false;
 const i=levelBank.findIndex(q=>q.l===lesson);
 if(i<0||r.a[i]===levelBank[i].answer||r.studied.includes(i))return false;
 r.studied.push(i);save();if(state.fromReport!==lesson.id)return false;delete state.fromReport;save();levelReport();return true;
}



const life=courses[2].lessons,scenes=["../classic/siyer/lineage-birth.webp","../classic/siyer/childhood.webp","../classic/siyer/youth.webp","../classic/siyer/khadija-family.webp","../classic/siyer/first-revelation.webp","../classic/siyer/abyssinia-boycott.webp","../classic/siyer/aqaba-hijra.webp","../classic/siyer/medina-community.webp","../classic/siyer/badr.webp","../classic/siyer/hudaybiya.webp","../classic/siyer/conquest-delegations.webp","../classic/siyer/farewell-death.webp"];
const eras=[
 ['Mekke’de ilk yıllar','Çocukluk ve gençlik',[['Abdülmuttalib','Dedesi'],['Ebû Tâlib','Amcası'],['el-Emîn','Güvenilir kişi']]],
 ['Aile ve ilk vahiy','Vahiy öncesinden ilk hicrete',[['Hz. Hatice','İlk iman eden'],['Hira','İlk vahiy'],['Habeşistan','İlk göçün hedefi']]],
 ['Hicret ve Medine','621 – 627',[['621','Birinci Akabe Biatı'],['622','Medine’ye hicret'],['624','Bedir'],['625','Uhud'],['627','Hendek']]],
 ['Barış ve vedâ','628 – 632',[['628','Hudeybiye'],['630','Mekke’nin fethi'],['632','Vedâ Haccı']]]
];
const lifeDates=['Siyere giriş','Çocukluk','Gençlik','İlk vahiyden önce','610','Mekke’de tebliğ','621 – 622','622','624 – 627','628','630','632'];
const lifeQuiz=[
 ['Mekke ve Medine dönemlerini hangi olay ayırır?',['İlk vahiy','Medine’ye hicret','Vedâ Haccı'],1],
 ['Annesinin vefatından sonra Hz. Muhammed’i önce kim himaye etti?',['Dedesi Abdülmuttalib','Amcası Ebû Tâlib','Sütannesi Halîme'],0],
 ['Bir tüccarın kendisine bırakılan emaneti eksiksiz geri vermesi hangi sıfatı örnekler?',['Muhacir','Ensar','el-Emîn'],2],
 ['İlk vahiyden sonra Hz. Hatice nasıl karşılık verdi?',['Medine’ye taşındı','Destek oldu ve iman etti','Habeşistan’a gitti'],1],
 ['İlk vahiy hangi yerde geldi?',['Hira','Akabe','Kuba'],0],
 ['Mekke’de baskı gören ilk Müslümanlardan bir kısmı nereye göç etti?',['Taif','Kudüs','Habeşistan'],2],
 ['Medine’ye hicreti hazırlayan görüşmeler hangileriydi?',['Hudeybiye görüşmeleri','Akabe biatları','Vedâ Haccı'],1],
 ['Mescid-i Nebevî’de ibadetin yanında hangi faaliyetler yürütüldü?',['Eğitim ve istişare','Yalnızca ticaret','Sadece konaklama'],0],
 ['Olayları eskiden yeniye sıralayan seçenek hangisi?',['Uhud, Bedir, Hendek','Hendek, Uhud, Bedir','Bedir, Uhud, Hendek'],2],
 ['Hudeybiye’de hangi gelişme yaşandı?',['Mekkelilerle antlaşma yapıldı','İlk vahiy geldi','Medine’ye hicret edildi'],0],
 ['Mekke’nin fethi hangi yılda gerçekleşti?',['622','628','630'],2],
 ['Vedâ Haccı hangi hicrî yılda gerçekleşti?',['8. yıl','10. yıl','2. yıl'],1]
];
const lifeSource='<p><a href="https://islamansiklopedisi.org.tr/muhammed" target="_blank" rel="noopener">TDV İslâm Ansiklopedisi · Muhammed</a></p>';
life.forEach((l,i)=>{
 const e=Math.floor(i/3),steps=pages(l);l.era=e;l.source+=lifeSource;
 steps[0]='<figure class="lifeArt"><img alt="" src="'+scenes[i]+'"><figcaption>'+lifeDates[i]+' · Temsilî çizim</figcaption></figure>'+steps[0];
 if(i%3===2){
 steps.push('<div class="lifeMatch"></div>');
 for(let j=i-2;j<=i;j++){
 const [prompt,options,k]=lifeQuiz[j];
 steps.push({...ask('',prompt,options[k],options,life[j].checks[0][1]),lifeIndex:j});
 }
 steps.push('<div class="lifeSummary"></div>');
 }
 l.steps=steps;
});
function lifeRoad(){
 const next=life.findIndex(l=>l.id===state.last&&!done(l));
 let active=next>=0?next:life.findIndex(l=>!done(l));
 const path=root.querySelector('.path');path.className='lifeRoad';
 path.innerHTML=eras.map(([name,dates],e)=>{
 const group=life.slice(e*3,e*3+3);
 return '<section class="lifeEra"><header><img alt="" src="'+scenes[e*3+1]+'"><div><small>0'+(e+1)+' · '+dates+'</small><h3>'+name+'</h3><span>'+group.filter(done).length+' / 3 ders</span></div></header>'+group.map((l,k)=>{
 const i=3*e+k;
 return '<button class="lifeRow '+(i===active?'active':'')+'" onclick="openLesson(2,'+i+')"><b>'+(done(l)?'✓':i+1)+'</b><span><small>'+lifeDates[i]+'</small>'+l.title+'</span>›</button>'
 }).join('')+'<button class="lifeTest" onclick="lifeTest('+e+')">Eşleştirme ve sınav '+(state.life?.[e]?.reported?'· Karnem':'›')+'</button></section>';
 }).join('');
}
function lifeTest(e,restart=false){
 const i=e*3+2,l=life[i];
 if(restart){
 delete state.life[e];for(let k=3;k<=5;k++)delete state.answers[l.id+'-'+k];
 }
 const current=state.life?.[e];
 state.steps[l.id]=current?.reported?6:current?.step||2;openLesson(2,i);
}
function lifeAnswer(q,ok){
 if(q.lifeIndex==null)return;
 const rec=state.life[lesson.era];rec.first[q.lifeIndex]??=ok;save();
}
function mountLife(){
 if(state.course!==2)return;
 const e=lesson.era,[name,dates,pairs]=eras[e],panel=root.querySelector('.panel');
 if(pos<2){
 const i=life.indexOf(lesson);
 if(pos===0)panel.querySelector('h2').after(panel.querySelector('figure'));
 if(state.life?.[e]?.reported)panel.insertAdjacentHTML('beforeend','<button class="lifeTest" onclick="lifeTest('+e+')">Dönem karnesine dön ›</button>');
 if(pos===1){
 state.lifeRead??={};state.lifeRead[i]=true;save();
 }
 return;
 }
 state.life??={};
 const rec=state.life[e]??={matched:[],first:{},step:2};
 rec.step=pos;save();
 panel.querySelector('h2').textContent=pos===2?'Eşleştirme':pos===6?'Dönem karnem':'Dönem sınavı · '+(pos-2)+' / 3';
 panel.querySelector('small').textContent=name;
 const match=panel.querySelector('.lifeMatch'),report=panel.querySelector('.lifeSummary'),next=root.querySelector('button.dark');
 if(match){
 const drawPairs=()=>{
 const i=rec.matched.length,finished=i===pairs.length;
 next.style.display=finished?'':'none';
 const order=pairs.map((_,j)=>j);order.unshift(order.pop());if(order.length>3)order.reverse();
 match.innerHTML=(finished?'<h3>✓ Tüm eşleşmeler doğru</h3>':'<p>'+(e<2?'İlgili karşılığı seç.':'Bu yılda hangi olay gerçekleşti?')+'</p><div class="lifePrompt">'+pairs[i][0]+'</div><div class="lifeChoices">'+order.filter(j=>j>=i).map(j=>'<button data-pair="'+j+'">'+pairs[j][1]+'</button>').join('')+'</div>')+'<p role="status"></p>'+rec.matched.map(j=>'<div class="lifePair"><b>'+pairs[j][0]+'</b>'+pairs[j][1]+'</div>').join('');
 match.querySelectorAll('button').forEach(b=>b.onclick=()=>{
 if(+b.dataset.pair!==i){const [key,label]=pairs[+b.dataset.pair];b.disabled=true;match.querySelector('p[role]').textContent='Tekrar dene. '+label+' için doğru eşleşme '+key+'.';return}
 rec.matched.push(i);save();drawPairs();
 });
 };drawPairs();
 }
 if(report){
 rec.reported=true;save();
 const wrong=[3*e,3*e+1,3*e+2].filter(i=>!rec.first[i]);
 report.innerHTML='<div class="lifePrompt">'+(3-wrong.length)+' / 3<small>İlk denemede doğru</small></div><p>'+(!wrong.length?'Üç soruyu da ilk denemede doğru yanıtladın.':'Şu derslere yeniden göz atabilirsin.')+'</p>'+wrong.map(i=>'<button class="memoGo" onclick="state.steps[life['+i+'].id]=0;openLesson(2,'+i+')">'+life[i].title+' ›</button>').join('')+'<button class="lifeTest" onclick="lifeTest('+e+',true)">Eşleştirmeyi ve sınavı tekrarla</button>';
 if(!state.lifeRead?.[3*e+2]&&!done(lesson))next.textContent='Öğrenme yoluna dön';
 }
}

const principles=courses[3].lessons,principleArt=["../classic/siyer/habit-learning.webp","../classic/siyer/habit-night-prayer.webp","../classic/siyer/habit-consultation-justice.webp","../classic/siyer/habit-food-sharing.webp","../classic/siyer/habit-water.webp"];
const unitsP=['İnanç ve bilgi','İbadet ve paylaşma','Kulluk ve ilişkiler','Haklar ve sorumluluklar','Umut ve birlikte yaşama'];
const casesP=[
 ['Dersteki bir açıklamayı arkadaşına nasıl aktarırsın?','Ayet numarasını verip bunun bir açıklama olduğunu söylerim.','Açıklamayı ayetin birebir meâli diye paylaşırım.'],
 ['Bir arkadaşın tevhidi günlük hayattan bir örnekle anlatmanı istedi.','Yalnız Allah’a kulluk etmeyi örnek veririm.','Sadece alışverişte ölçüyü doğru tutmayı anlatırım.'],
 ['Kimse fark etmeyecek küçük bir iyilik yapma fırsatın var.','Küçük de olsa yardım ederim.','Görülmeyeceği için değersiz sayarım.'],
 ['Bir mesaj grubunda bir kişi hakkında suçlayıcı bir iddia gördün.','Paylaşmadan önce kaynağını araştırırım.','Grupta çok konuşulduğu için doğru kabul ederim.'],
 ['Bir iyilik yaparken övgü beklediğini fark ettin.','Niyetimi gözden geçiririm.','Yalnızca övüleceğim zaman yardım ederim.'],
 ['Namazdan sonra bir tartışmada öfkelendin.','Sözlerimi ölçüp kırıcı olmaktan kaçınırım.','Namazın davranışlarımla ilgisi olmadığını düşünürüm.'],
 ['Ramazan için günlük bir plan hazırlıyorsun.','Sahur ve iftarın yanı sıra davranışlarıma da dikkat ederim.','Tek hedef olarak yemek saatlerini belirlerim.'],
 ['Bir aileye yardım ulaştırdın.','Ailenin mahremiyetini korurum.','Yaptığım yardımı ailenin yüzüne vururum.'],
 ['Hac yolculuğunda sırada bir anlaşmazlık yaşandı.','Tartışmayı büyütmeden çözüm ararım.','Sırayı korumak için hakaret ederim.'],
 ['Arkadaşının da karıştığı bir olayda tanık olarak konuşacaksın.','Arkadaşımın aleyhine de olsa gördüğümü anlatırım.','Onu korumak için olayı değiştiririm.'],
 ['Bir arkadaşının özel mesajı sana ulaştı.','İzinsiz yaymam.','Eğlenceli olduğu için gruba yollarım.'],
 ['Anne babanla aynı görüşte değilsin.','Gerekçemi incitmeden açıklarım.','Onları küçümseyerek konuşurum.'],
 ['Bir arkadaşınla vadeli bir borç anlaşması yapıyorsun.','Tutarı ve vadeyi birlikte yazılı hâle getiririz.','Anlaşmazlık çıkarsa tutarı ben belirlerim.'],
 ['Bir yetimin parası sana emanet edildi.','Onun hakkını korur, kendi paramdan ayrı tutarım.','Kendi harcamalarım için kullanırım.'],
 ['Bir görevi arkadaşın ve daha deneyimli bir aday istiyor.','Görevin gerektirdiği yeterliliği esas alırım.','Yalnızca yakınlığıma göre karar veririm.'],
 ['Misafirler için yemek hazırlanıyor.','Kişi sayısını gözetir, artanları değerlendiririm.','Bol görünsün diye yenmeyecek kadar yemek hazırlatırım.'],
 ['Hatanla birini incittiğini fark ettin.','Özür diler, zararı gidermeye çalışırım.','Düzeltemeyeceğimi düşünüp vazgeçerim.'],
 ['Farklı inançtan biriyle sohbet ediyorsun.','Görüşümü saygıyla açıklar, onu da dinlerim.','Benimle aynı fikirde olması için baskı kurarım.'],
 ['Ortak bir konuda ekip ikiye ayrıldı.','İki tarafı dinleyip adil çözüm ararım.','Diğer tarafı dinlemeden kendi kararımı dayatırım.'],
 ['Okulda bir musluğun su kaçırdığını gördün.','Suyu kapatıp arızayı bildiririm.','Ücretini ben ödemediğim için önemsemem.']
];
function pLinks([ref,desc]){
 const [,s,v,end]=ref.match(/(\d+)\/(\d+)(?:-(\d+))?$/);
 let links='';
 for(let a=+v;a<=Number(end||v);a++)links+='<a target="_blank" rel="noopener" href="https://kuran.diyanet.gov.tr/kuran?ayet='+a+'&amp;mode=tefsir&amp;sure='+s+'">'+a+'. ayet ↗</a>';
 return '<section class="pRef"><b>'+ref+'</b><p>'+desc+'</p>'+links+'</section>';
}
principles.forEach((l,i)=>{
 const [text,example]=l.body.split('<h3>Günlük Hayattan Bir Örnek</h3>');
 const [prompt,good,bad]=casesP[i],opts=([1,2,4,7,8,10,13,15,16,19].includes(i)?[bad,good]:[good,bad]);
 const scenario=ask('',prompt,good,opts,example.split('<p><small>')[0].replace(/<[^>]+>/g,''));
 const questions=[scenario,...l.quiz];
 l.steps=['<div class="pIntro">'+l.goals[0]+'</div>'+text+'<p><small>Bu metin ayetlere dayalı bir eğitim açıklamasıdır.</small></p>',
 '<h3>Ayetlerle çalış</h3><p>Aşağıda konu açıklamaları yer alıyor. Ayet numarasına dokunarak Kur’an bölümünde ilgili ayeti açabilirsin.</p>'+l.verses.map(pLinks).join(''),
 ...questions.map((q,j)=>({...q,pIndex:i,pQ:j})), '<div class="pSummary"></div>'];
});
function pRoad(){
 const path=root.querySelector('.path');path.className='lifeRoad';
 let current=principles.findIndex(l=>l.id===state.last&&!done(l));if(current<0)current=principles.findIndex(l=>!done(l));
 path.innerHTML=unitsP.map((name,g)=>{
 const list=principles.slice(g*4,g*4+4);
 return '<section class="lifeEra"><header><img alt="" src="'+principleArt[g]+'"><div><small>0'+(g+1)+' · TEMEL İLKELER</small><h3>'+name+'</h3><span>'+list.filter(done).length+' / 4 ders</span></div></header>'+list.map((l,k)=>{
 const i=g*4+k,r=state.pFirst?.[l.id],score=r&&Object.keys(r).length===4?Object.values(r).filter(Boolean).length:null;
 return '<button class="lifeRow '+(i===current?'active':'')+'" onclick="openLesson(3,'+i+')"><b>'+(done(l)?'✓':i+1)+'</b><span><small>'+(score==null?l.verses.length+' ayet referansı':score+' / 4 ilk denemede doğru')+'</small>'+l.title+'</span>›</button>';
 }).join('')+'<button class="lifeTest" onclick="pResult('+g+')">Bölüm karnesi ›</button></section>'
 }).join('');
}
function pAnswer(q,ok){
 if(q.pIndex==null)return;
 state.pFirst??={};const rec=state.pFirst[lesson.id]??={};
 rec[q.pQ]??=ok;save();
}
function pResult(g){
 const list=principles.slice(g*4,g*4+4),results=list.map(l=>Object.values(state.pFirst?.[l.id]||{})),all=results.flat();
 levelPage('<section class="lvHero"><small>BÖLÜM KARNESİ</small><h2>'+unitsP[g]+'</h2>'+all.filter(Boolean).length+' doğru · '+all.filter(x=>!x).length+' tekrar · '+(16-all.length)+' bekliyor</section><section class="panel"><h3>İlk denemedeki sonuçların</h3>'+list.map((l,k)=>{
 const count=results[k].filter(Boolean).length;
 return '<button class="memoGo" onclick="pVisit('+(g*4+k)+')">'+l.title+'<span>'+(results[k].length<4?'Devam et':count<4?'Tekrar önerisi':'Tamamı doğru')+' · '+count+'/4 ›</span></button>';
 }).join('')+'</section>');
}
function pVisit(i){
 const l=principles[i];if([2,3,4,5].every(k=>state.answers[l.id+'-'+k]))state.steps[l.id]=6;
 openLesson(3,i);
}
function pRetry(){
 for(let i=2;i<=5;i++)delete state.answers[lesson.id+'-'+i];
 delete state.pFirst[lesson.id];pos=2;draw();
}
function mountPrinciples(){
 if(state.course!==3)return;
 const i=principles.indexOf(lesson),g=Math.floor(i/4);
 root.querySelector('.panel small').textContent=unitsP[g]+' · '+['Anlatım','Ayetler','Günlük hayat','Bilgi sorusu','Doğru veya yanlış','Boşluğu doldur','Ders karnesi'][pos];
 const report=root.querySelector('.pSummary');if(!report)return;
 const rec=state.pFirst?.[lesson.id]||{},wrong=lesson.steps.slice(2,6).filter(q=>!rec[q.pQ]);
 report.innerHTML='<div class="lifePrompt">'+(4-wrong.length)+' / 4<small>İlk denemede doğru</small></div>'+(wrong.length?'<h3>Tekrar için</h3>'+wrong.map(q=>reveal(q.prompt,'<p>'+answerData(q).answers[0]+'</p>')).join('')+'<button class="memoGo" onclick="pos=1;draw()">Ayetlere geri dön ›</button>':'<p>Dört soruyu da ilk denemede doğru yanıtladın.</p>')+'<button class="lifeTest" onclick="pRetry()">Soruları yeniden çöz</button><button class="memoGo" onclick="pResult('+g+')">Bölüm karnesi ›</button>';
}


const worshipArt=["../classic/siyer/habit-ablution.webp","../classic/siyer/habit-mosque-entry.webp","../classic/siyer/habit-night-prayer.webp","../classic/siyer/verse-quran-family-prayer.webp"],notesW={"namaz":{"title":"Namazın şartları ve rükünleri","body":["Namaz; vakti, temizliği, kıbleyi ve niyeti gözeterek yerine getirilen bir ibadettir. Abdest veya gerektiğinde gusül ile hükmî temizlik sağlanır; beden, elbise ve namaz kılınan yer necasetten temizlenir. Avret yerleri örtülür ve kıbleye yönelinir.","İftitah tekbiriyle başlanır. Gücü yeten farz namazı ayakta kılar; kıraat, rükû, secdeler ve son oturuş namazın temel unsurları arasındadır. Unsurların farz, şart veya vâcip olarak sınıflandırılmasında mezhep ayrıntıları vardır. Bir rüknün hiç yapılmaması, yalnız sehiv secdesiyle giderilemez."]},"tadil":{"title":"Ta‘dîl-i erkân","body":["Rükûdan sonra doğrulmaya kavme, iki secde arasındaki oturuşa celse denir. Bu duruşları aceleyle geçmek yerine bedenin yerleşmesine zaman tanınır. Diyanet açıklamasında en az bir defa “sübhânallah” denilecek kadar beklemek esas alınır."]},"abdest":{"title":"Abdest nasıl alınır?","body":["Niyet ve besmeleyle başlanır. Eller yıkanır; ağız ve burun temizlenir. Yüz, ardından dirseklerle birlikte kollar yıkanır; baş mesh edilir, ayaklar topuklarla birlikte yıkanır. Suyun yıkanacak yere ulaşması gerekir.","Organları yıkamakla mesh etmek farklı işlemlerdir. Yıkamada suyun organın üzerinden akması, meshte ıslak elin ilgili yere sürülmesi söz konusudur. Suyu israf etmeden bütün gerekli bölgelere ulaştırmak gözetilir. Farzların kapsamı için “Abdestte mezhep farklılıkları” konusuna bakılabilir."]},"abdest-farz":{"title":"Abdestte mezhep farklılıkları","body":["Yüzün ve kolların yıkanması, başın meshi ve ayakların yıkanması abdestin temelidir. Aşağıdaki bilgiler, kaynakta açıklanan başlıca ayrımlardır; her mezhebin bütün ayrıntılarının listesi değildir."]}};
const bowW=['Rükû','Tekbirle eğil ve ellerini dizlerine koy. Duruşun yerleşince üç kez “Sübhâne rabbiye’l-azîm” de.'];
const upW=['Kavme','“Semiallahü limen hamideh” diyerek doğrul. Ayakta “Rabbenâ leke’l-hamd” de. Tam doğrulmadan secdeye geçme.'];
const downW=['Birinci secde','Tekbirle secdeye var. Alın ve burun, eller, dizler ve ayak parmakları yere temas etsin. Üç kez “Sübhâne rabbiye’l-a‘lâ” de.'];
const sitW=['Celse','Tekbirle secdeden kalkıp otur. Bedenin sakinleşinceye kadar bekle. Bu kısa oturuş iki secdeyi birbirinden ayırır.'];
const againW=['İkinci secde','Tekbirle yeniden secdeye var ve secde tesbihini üç kez söyle. Böylece bu rekâtın iki secdesi tamamlanır.'];
const worshipUnits=[
 ['Abdest','Yıkama ve mesh','habit-ablution','abdest',[
 ['Niyet ve besmele','Abdest almaya kalben niyet et ve besmele çek. Suyu ölçülü kullan.'],
 ['Eller','Ellerini bileklerle birlikte üç kez yıka. Parmak aralarına da su ulaştır.'],
 ['Ağız ve burun','Üç kez ağzına su alıp çalkala. Ardından üç kez burnuna su alıp temizle.'],
 ['Yüz','Saç bitiminden çene altına ve iki kulak arasına kadar yüzünü üç kez yıka.','Yüzü yıkamak'],
 ['Kollar','Önce sağ, sonra sol kolunu dirsekleri de içine alarak üçer kez yıka.','Kolları dirseklerle yıkamak'],
 ['Baş','Islak ellerini başının üzerinden bir kez geçir. Hanefî mezhebinde başın en az dörtte birini mesh etmek yeterlidir.','Başı mesh etmek'],
 ['Kulaklar ve ense','Islak parmaklarla kulakların iç ve dış kısımlarını mesh et. Ardından ellerinin tersiyle enseni mesh edebilirsin.'],
 ['Ayaklar','Önce sağ, sonra sol ayağını ayak bileğindeki topuk kemikleriyle birlikte üçer kez yıka. Parmak aralarında kuru yer kalmasın.','Ayakları topuklarla yıkamak']
 ],[
 ['Hangisi mesh edilir?','Baş','Yüz','Kollar',5],['Kolları yıkarken hangi bölge de yıkanır?','Dirsekler','Omuzlar','Yalnız bilekler',4],['Hanefî uygulamasında hangisi abdestin dört farzından biridir?','Yüzü yıkamak','Elleri başlangıçta üç kez yıkamak','Enseyi mesh etmek',3]]],
 ['Namaza hazırlık','Altı şart','habit-mosque-entry','namaz',[
 ['Hadesten tahâret','Abdestli ol. Gusül gereken durumda önce gusül al.'],
 ['Necâsetten tahâret','Bedeninde, elbisende ve namaz kılacağın yerde namaza engel bir pislik bulunmadığını kontrol et.'],
 ['Setr-i avret','Namazda örtülmesi gereken yerleri ört.'],
 ['Vakit','Kılacağın namazın vaktinin girmiş olduğunu kontrol et.'],
 ['İstikbâl-i kıble','Kâbe yönüne dön.'],
 ['Niyet','Hangi namazı kılacağını kalbinde belirle. Bu örnekte sabah namazının iki rekât farzını tek başına kılmaya niyet ediyorsun.']
 ],[
 ['Abdest hangi hazırlıkla ilgilidir?','Hadesten tahâret','Vakit','Setr-i avret',0],['Kâbe yönüne dönmenin adı nedir?','İstikbâl-i kıble','Niyet','Vakit',4],['Niyet ederken neyi belirlersin?','Kılacağım namazı','Sadece günün tarihini','Yalnızca kıble yönünü',5]]],
 ['Birinci rekât','Sabah namazının farzı','habit-night-prayer','tadil',[
 ['İftitah tekbiri','Kıbleye dönüp niyet ettikten sonra ellerini kaldır. “Allahu ekber” diyerek namaza başla ve ellerini bağla.'],
 ['Kıyam ve kıraat','Ayakta önce Sübhâneke’yi oku. Eûzü ve besmeleden sonra Fâtiha’yı oku, âmin de. Ardından kısa bir sûre oku.'],
 bowW,upW,downW,sitW,againW,
 ['İkinci rekâta kalkış','Tekbir getirerek ayağa kalk ve ellerini bağla. İkinci rekâta geçtin.']
 ],[
 ['Namaza hangi tekbirle başlanır?','İftitah tekbiri','Bayram teşrik tekbiri','Rükû tekbiri',0],['Rükûdan sonra ne yapılır?','Tam doğrulunur','Hemen selâm verilir','Doğrulmadan secdeye gidilir',3],['İki secde arasındaki oturuşun adı nedir?','Celse','Kavme','Kıyam',5]]],
 ['İkinci rekât ve selâm','Sabah namazının farzı','verse-quran-family-prayer','tadil',[
 ['Kıyam ve kıraat','Ayakta besmeleyle Fâtiha’yı oku, âmin de. Ardından kısa bir sûre oku. Bu rekâtta Sübhâneke ve eûzü tekrarlanmaz.'],
 bowW,upW,downW,sitW,againW,
 ['Son oturuş','İkinci secdeden tekbirle kalkıp otur. Sırasıyla Ettehiyyâtü, Allahümme Salli, Allahümme Bârik ve Rabbenâ dualarını oku.'],
 ['Selâm','Önce sağa, sonra sola dönerek her iki tarafta “Esselâmü aleyküm ve rahmetullah” de. Bu örnekte sabah namazının farzı tamamlanır.']
 ],[
 ['İkinci rekâtta kıraate nasıl başlanır?','Besmele ve Fâtiha ile','Sübhâneke ile','Ettehiyyâtü ile',0],['Son oturuşa ne zaman geçilir?','İkinci rekâtın ikinci secdesinden sonra','İlk rekâtın rükûundan sonra','İkinci rekâtın ilk secdesinden sonra',6],['Selâm hangi sırayla verilir?','Önce sağa sonra sola','Yalnız sağa','Önce sola sonra sağa',7]]]
];
const worship={id:'worship',title:'Abdest ve Namaz Öğreniyorum',kicker:'UYGULAMALI EĞİTİM',lessons:[]};
courses.push(worship);
worshipUnits.forEach(([title,subtitle,image,note,rows,exam],i)=>{
 const steps=rows.map(([name,text,farz],j)=>'<div class="wStep"><small>'+subtitle+' · '+(j+1)+' / '+rows.length+'</small><div class="wDots">'+rows.map((_,k)=>'<button aria-label="'+(k+1)+'. adım" '+(j===k?'aria-current="step"':'')+' onclick="pos='+k+';draw()">'+(k+1)+'</button>').join('')+'</div><h3>'+name+'</h3><p>'+text+'</p>'+(farz?'<div class="wFarz">Hanefî · Farz olan işlem<br><b>'+farz+'</b></div>':'')+'</div>'+reveal('İlmihal · '+notesW[note].title,notesW[note].body.map(t=>'<p>'+t+'</p>').join('')));
 steps.push('<div class="wPractice"></div>');
 exam.forEach(([q,a,b,c,review],k)=>{
 const options=[a,b,c];for(let j=0;j<(i+k+1)%3;j++)options.push(options.shift());
 steps.push({...ask('',q,a,options,rows[review][1]),wReview:review});
 });
 steps.push('<div class="wResult"></div>');
 worship.lessons.push({id:'ibadet-'+i,title,w:i,steps,media:[],source:'<a target="_blank" rel="noopener" href="https://dijital.diyanet.gov.tr/File/Download?id='+(i?'4218&path=4218_1.pdf#page=114':'437&path=etkinliklerle_dinimi_ogreniyorum.pdf#page=66')+'">Diyanet · '+(i?'Sabah namazı':'Abdest')+'</a><p>Salât İlmihal · '+notesW[note].title+'</p>'});
});
function wRoad(){
 const path=root.querySelector('.path');path.className='wRoad';
 path.innerHTML='<div class="pIntro">Hanefî uygulaması · Abdest ve tek başına kılınan sabah namazının iki rekât farzı. Ayrıntılar mezheplere göre değişebilir.</div>'+worship.lessons.map((l,i)=>{
 const [title,subtitle,,,rows]=worshipUnits[i];
 return '<button class="lifeEra wCard" onclick="openLesson(4,'+i+')"><header><img alt="" src="'+worshipArt[i]+'"><div><small>0'+(i+1)+' · '+subtitle+'</small><h3>'+title+'</h3><span>'+rows.length+' adım · Uygulama · 3 soru</span></div></header><div class="lifeTest">'+(done(l)?'✓ Tekrar et':state.steps[l.id]!=null?'Devam et':'Başla')+' ›</div></button>';
 }).join('');
}
function wAnswer(q,ok){
 if(q.wReview==null)return;
 state.wWork[lesson.id].first[pos]??=ok;save();
}
function mountW(){
 if(course()!==worship)return;
 const i=lesson.w,rows=worshipUnits[i][4],n=rows.length,practice=root.querySelector('.wPractice'),report=root.querySelector('.wResult'),next=root.querySelector('button.dark');
 root.querySelector('.panel small').textContent=pos<n?'ADIM ADIM ÖĞREN':practice?'UYGULAMA':report?'DERS KARNESİ':'BİLGİ SORUSU · '+(pos-n)+' / 3';
 state.wWork??={};const rec=state.wWork[lesson.id]??={selected:[],first:{}};
 if(pos<n){
 if(i===0)root.querySelector('.wStep').insertAdjacentHTML('beforeend','<p class="wNote">Hanefî uygulamasında yüz, kollar ve ayakları birer kez tam yıkamak yeterlidir. Üçer kez yıkama burada sünnetiyle gösterilir.</p>'+reveal(notesW['abdest-farz'].title,notesW['abdest-farz'].body.map(t=>'<p>'+t+'</p>').join('')));
 if(i>=2)root.querySelector('.wStep').insertAdjacentHTML('beforeend','<small>Tek başına kılınış · Hanefî uygulaması</small>');
 if(pos===n-1)next.textContent='Uygulamaya geç ›';
 return;
 }
 if(practice){
 const drawW=()=>{
 const k=rec.selected.length,finished=k===n;
 next.style.display=finished?'':'none';next.textContent='Sorulara geç ›';
 const order=rows.map((_,j)=>j).filter(j=>!rec.selected.includes(j)).sort((a,b)=>((a*5+3)%n)-((b*5+3)%n));
 practice.innerHTML='<h3>'+(finished?'✓ Çalışma tamamlandı':i===1?'Altı şartı gözden geçir':'Öğretilen sırayı kur')+'</h3><p>'+(i===1?'Her şartı hatırladığında işaretle. Sıra serbest.':i===0?'Bu örnekteki sırayı takip et. Sıralama bir geçerlilik testi değildir.':'Hareketleri namazdaki sırasıyla seç.')+'</p><small>'+k+' / '+n+(k?' · Son seçim '+rows[rec.selected[k-1]][0]:'')+'</small><p role="status"></p><div class="wChoices">'+order.map(j=>'<button data-w="'+j+'">'+rows[j][0]+'</button>').join('')+'</div>'+(k?'<button class="back" data-reset>↻ Baştan çalış</button>':'')+(finished?'<ol>'+rec.selected.map(j=>'<li>'+rows[j][0]+'</li>').join('')+'</ol>':'');
 practice.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{
 const j=Number(b.dataset.w);
 if(i!==1&&j!==k){practice.querySelector('[role=status]').textContent='Tekrar dene. '+rows[k][1];return}
 rec.selected.push(j);save();drawW();
 });
 const reset=practice.querySelector('[data-reset]');if(reset)reset.onclick=()=>{rec.selected=[];save();drawW()};
 };drawW();
 }
 if(report){
 const missed=lesson.steps.slice(n+1,n+4).filter((q,k)=>!rec.first[n+1+k]);
 report.innerHTML='<div class="lifePrompt">'+(3-missed.length)+' / 3<small>İlk denemede doğru</small></div><p>Bu sonuç yalnızca bilgi sorularını ölçer.</p>'+missed.map(q=>'<button class="memoGo" onclick="pos='+q.wReview+';draw()">Tekrar et · '+rows[q.wReview][0]+' ›</button>').join('')+'<button class="lifeTest">Soruları yeniden çöz</button>';
 report.querySelector('.lifeTest').onclick=()=>{for(let j=n+1;j<n+4;j++)delete state.answers[lesson.id+'-'+j];rec.first={};pos=n+1;draw()};
 }
}


const dayLabels=['Paz','Pzt','Sal','Çar','Per','Cum','Cmt'];
const goalOptions={lessons:[1,2,3,5],correct:[3,5,10,15]};
const unitText=k=>k==='lessons'?'ders':'doğru yanıt';
const goalPlan=()=>state.plan||{kind:'lessons',target:1,on:false,time:'19:00',days:[1,2,3,4,5,6,0]};
const weekIndex=d=>new Date(d*86400000).getUTCDay();
function goalProgress(day=memoryDay()){
 const rec=state.journal?.[day],plan=day===memoryDay()?goalPlan():rec||goalPlan();
 const count=rec?.[plan.kind]?.length||0;
 return {count,hit:count>=plan.target,plan};
}
function goalEvent(kind){
 const d=memoryDay(),{kind:unit,target}=goalPlan();
 state.journal??={};
 const rec=state.journal[d]??={kind:unit,target,lessons:[],correct:[]};
 const id=state.course+'/'+lesson.id+(kind==='correct'?'/'+pos:'');
 if(!rec[kind].includes(id))rec[kind].push(id);
 if(goalProgress().hit)document.getElementById('dayReminder')?.remove();
 save();
}
function goalEntry(){
 if(tab===1)return;
 const {count,hit,plan}=goalProgress();
 const html='<button class="dayEntry" onclick="goalScreen()"><span>'+(hit?'✓ Hedef tamamlandı':'Günlük hedefim')+'</span><b>'+count+' / '+plan.target+' '+unitText(plan.kind)+' ›</b></button>';
 if(tab===0)root.querySelector('.pick').insertAdjacentHTML('afterend',html);
 else root.insertAdjacentHTML('afterbegin',html);
}
function goalContinue(){
 const all=courses.flatMap((c,ci)=>c.lessons.map((l,j)=>({l,ci,j})));
 const task=all.find(x=>x.l.id===state.last)||all.find(x=>x.ci===state.course&&!done(x.l))||all.find(x=>!done(x.l))||all[0];
 openLesson(task.ci,task.j);
}
function goalStats(){
 const day=memoryDay(),{count,hit,plan}=goalProgress(),rows=Array.from({length:7},(_,i)=>day-6+i);
 return '<section class="lvHero"><small>'+(hit?'HEDEF TAMAMLANDI':'BUGÜNKÜ HEDEFİM')+'</small><h2>'+count+' / '+plan.target+'</h2>'+unitText(plan.kind)+'<div class="dayBar"><i style="width:'+Math.min(100,count*100/plan.target)+'%"></i></div></section><section class="panel"><h3>Son 7 gün</h3><div class="dayWeek">'+rows.map(d=>{
 const p=goalProgress(d),rec=state.journal?.[d],date=new Date(d*86400000).toLocaleDateString(parent.SalatUI.locale(),{timeZone:'UTC',day:'numeric',month:'long'});
 return '<span class="'+(p.hit?'won':rec?'started':'')+'"><b>'+dayLabels[weekIndex(d)]+'</b><i title="'+date+'" aria-label="'+date+' '+(p.hit?'tamamlandı':rec?'çalışıldı':'kayıt yok')+'">'+(p.hit?'✓':rec?'•':'–')+'</i></span>';
 }).join('')+'</div><p>'+rows.filter(d=>goalProgress(d).hit).length+' gün hedef tamamlandı. Nokta, çalışma yapılan günleri gösterir.</p></section>';
}
function goalScreen(){
 releaseMedia();lesson=null;educationTop();
 const p=goalPlan();
 root.innerHTML='<button class="back" onclick="home(tab)">← Geri dön</button><div id="goals"><div id="goalStats">'+goalStats()+'</div><form class="panel" id="dayForm"><h3>Çalışma hedefi</h3><div class="dayGrid"><label>Ölçü<select name="kind"><option value="lessons">Ders</option><option value="correct">Doğru yanıt</option></select></label><label>Günlük sayı<select name="target"></select></label></div><p>Beş eğitimin tamamı sayılır. Aynı ders veya soru günde bir kez sayılır. Seviye sınavı buna dahil değildir.</p><label class="dayOn">Hatırlatma<input type="checkbox" name="enabled"></label><fieldset><label>Saat <input type="time" name="clock" required></label><div class="dayWeek">'+[1,2,3,4,5,6,0].map(d=>'<button type="button" data-day="'+d+'" aria-pressed="'+p.days.includes(d)+'">'+dayLabels[d]+'</button>').join('')+'</div><p>Seçtiğin günlerde hedefin eksikse hatırlatma alırsın. Telefon bildirimleri için Salât bildirim izni gerekir.</p></fieldset><button class="dark">Kaydet</button><div role="status"></div></form><div id="calendarSlot"></div><button class="memoGo" onclick="goalContinue()">Çalışmaya devam et ›</button></div>';
 const form=root.querySelector('#dayForm'),{kind,target,enabled,clock}=form.elements,field=form.querySelector('fieldset'),status=form.querySelector('[role=status]');
 function amounts(){target.innerHTML=goalOptions[kind.value].map(x=>'<option>'+x+'</option>').join('');if(p.kind===kind.value)target.value=p.target}
 kind.value=p.kind;amounts();kind.onchange=amounts;enabled.checked=p.on;clock.value=p.time;field.hidden=field.disabled=!p.on;
 enabled.onchange=()=>field.hidden=field.disabled=!enabled.checked;
 form.querySelectorAll('[data-day]').forEach(b=>b.onclick=()=>{b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true');dirty()});
 function dirty(){status.textContent='';root.querySelector('#calendarSlot').replaceChildren()}
 form.onchange=dirty;
 function calendar(){host.showStatus()}
 calendar();
 form.onsubmit=e=>{
 e.preventDefault();
 const days=Array.from(form.querySelectorAll('[aria-pressed=true]'),b=>+b.dataset.day);
 if(enabled.checked&&!days.length){status.textContent='En az bir gün seç.';return}
 state.plan={kind:kind.value,target:+target.value,on:enabled.checked,time:clock.value||p.time,days:days.length?days:p.days};
 const rec=state.journal?.[memoryDay()];if(rec){rec.kind=kind.value;rec.target=+target.value}
 save();document.getElementById('dayReminder')?.remove();root.querySelector('#goalStats').innerHTML=goalStats();calendar();status.textContent='Hedef kaydedildi.';
 };
}
let goalDay=memoryDay();
function goalTick(now=new Date()){
 const d=memoryDay(),p=goalPlan();
 if(d!==goalDay){
 goalDay=d;document.getElementById('dayReminder')?.remove();
 if(root.querySelector('#goalStats'))root.querySelector('#goalStats').innerHTML=goalStats();
 if(root.querySelector('.dayEntry[onclick*=goalScreen]')){root.querySelector('.dayEntry[onclick*=goalScreen]').remove();goalEntry()}
 }
 if(!host.visible()||document.hidden||!root.querySelector('.dayEntry')||!p.on||!p.days.includes(weekIndex(d))||state.reminded===d||goalProgress().hit||now.toTimeString().slice(0,5)<p.time)return;
 state.reminded=d;save();
 root.insertAdjacentHTML('afterbegin','<aside id="dayReminder" role="status"><strong>Çalışma zamanı</strong><button onclick="this.parentNode.remove();goalContinue()">Derse git ›</button><button aria-label="Kapat" onclick="this.parentNode.remove()">×</button></aside>');
}
setInterval(goalTick,15000);document.addEventListener('visibilitychange',()=>goalTick());

const awardIcons=[
'M12 3 15 9 22 10 17 15 18 22 12 19 6 22 7 15 2 10 9 9Z',
'M4 19h16M6 15h12M8 11h8M10 7h4M12 3v4',
'M3 12l6 6L21 5M12 21h9',
'M4 6h16v15H4ZM8 3v6M16 3v6M4 11h16M9 16l2 2 4-4',
'M3 6l9-3 9 3v12l-9 3-9-3ZM3 6l9 3 9-3M12 9v12',
'M12 7Q8 3 2 5v14q6-2 10 2 4-4 10-2V5q-6-2-10 2v14',
'M3 10v4M7 6v12M12 2v20M17 6v12M21 10v4',
'M5 3h14l-2 5H7ZM7 8v13l5-4 5 4V8M10 12h4',
'M12 2l3 6 7 4-7 4-3 6-3-6-7-4 7-4ZM12 9l3 3-3 3-3-3Z',
'M3 21h18M5 21V9l7-6 7 6v12M9 21v-7l3-3 3 3v7'
];
function medal(i,won=true){
 return '<svg class="medal '+(won?'earned':'')+'" aria-hidden="true" viewBox="0 0 80 80"><circle cx="40" cy="40" r="37"/><circle cx="40" cy="40" r="33" stroke-dasharray="1 3"/><circle cx="40" cy="40" r="28" fill="none"/><path d="M40 9l3 3-3 3-3-3ZM40 65l3 3-3 3-3-3ZM9 40l3-3 3 3-3 3ZM65 40l3-3 3 3-3 3Z" fill="currentColor"/><path d="'+awardIcons[i]+'" transform="translate(20.8 20.8) scale(1.6)" fill="none" stroke-width="1.55" stroke-linejoin="round" stroke-linecap="round"/></svg>';
}
function awardRows(){
 const total=courses.reduce((n,c)=>n+count(c),0);
 const days=Object.keys(state.journal||{}).filter(d=>goalProgress(+d).hit).length;
 return [
 ['İlk adım','Bir ders bitir',total,1],
 ['On ders','10 farklı ders bitir',total,10],
 ['Doğru izde','25 farklı soruyu doğru yanıtla',Object.values(state.answers).filter(Boolean).length,25],
 ['İstikrar','3 farklı gün hedefini tamamla',days,3],
 ['Beş kapı','Her eğitimden bir ders bitir',courses.filter(c=>count(c)>0).length,5],
 ...courses.map((c,i)=>[['Kur’an yolu','Tecvid','Siyer','Temel ilkeler','İbadet'][i],c.title+' eğitimini tamamla',count(c),c.lessons.length])
 ];
}
function awardDate(d){return new Date(d*86400000).toLocaleDateString(parent.SalatUI.locale(),{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'})}
function collectAwards(){
 const fresh=[];
 state.badges??={};
 awardRows().forEach(([name,,n,max],i)=>{
 if(n>=max&&state.badges[i]==null){state.badges[i]=memoryDay();fresh.push(name)}
 });
 if(fresh.length){state.newBadges=[...new Set([...(state.newBadges||[]),...fresh])];save()}
}
function awardEntry(){
 collectAwards();
 if(tab===2)root.insertAdjacentHTML('afterbegin','<button class="lvLink" onclick="awardsPage()">'+medal(0)+'<span><strong>Başarılarım</strong>'+Object.keys(state.badges).length+' / 10 rozet · '+courses.filter(c=>c.lessons.every(done)).length+' / 5 belge</span><span>›</span></button>');
 if(tab===0&&state.newBadges?.length)root.querySelector('.pick').insertAdjacentHTML('afterend','<button class="awardNotice" onclick="awardsPage()">Yeni rozet · '+state.newBadges.join(', ')+' ›</button>');
}
function awardsPage(){
 home(2);state.newBadges=[];save();
 const rows=awardRows(),n=Object.keys(state.badges).length;
 levelPage('<section class="lvHero"><small>SALÂT · EĞİTİM MERKEZİ</small><h2>Başarılarım</h2>'+n+' / 10 rozet · '+courses.filter(c=>c.lessons.every(done)).length+' / 5 belge<div class="dayBar"><i style="width:'+n*10+'%"></i></div></section><div class="awardTabs"><button aria-pressed="true" onclick="awardTab(0)">Rozetler</button><button aria-pressed="false" onclick="awardTab(1)">Sertifikalar</button></div><div id="awardGrid">'+rows.map(([name,goal,v,max],i)=>{
 const date=state.badges[i],won=date!=null;
 return '<article class="panel badgeItem">'+medal(i,won)+'<h3>'+name+'</h3><p>'+goal+'</p><small>'+(won?'✓ '+awardDate(date):v+' / '+max)+'</small></article>';
 }).join('')+'</div><div hidden id="certList"><p>Bir eğitimin tüm derslerini bitirdiğinde kişisel tamamlanma belgen açılır.</p>'+courses.map((c,i)=>{
 const ready=c.lessons.every(done);
 return '<section class="panel"><h3>'+c.title+'</h3>'+meter(c)+'<button class="dark" onclick="certificate('+i+')">'+(ready?'Sertifikamı aç':'Örnek belgeyi gör')+' ›</button>'+(ready?'':'<button class="back" onclick="changeCourse('+i+')">Eğitime git ›</button>')+'</section>';
 }).join('')+'</div>');
}
function awardTab(index){
 root.querySelectorAll('.awardTabs button').forEach((b,i)=>b.setAttribute('aria-pressed',i===index));
 root.querySelector('#awardGrid').hidden=index===1;root.querySelector('#certList').hidden=index===0;
}
function certificate(i){
 const c=courses[i],ready=c.lessons.every(done);
 levelPage('<button class="back" onclick="awardsPage();awardTab(1)">← Sertifikalar</button>'+(ready?'<label class="certName">Belgedeki ad soyad<input type="text" maxlength="60" autocomplete="off" placeholder="Adını yaz"></label>':'<p>Ön izleme · Belgeyi almak için kalan '+(c.lessons.length-count(c))+' dersi tamamla.</p>')+
 '<article id="certificate" class="'+(ready?'issued':'preview')+'"><small>SALÂT · UYGAR MEDYA</small>'+medal(i+5)+'<h2>Tamamlanma Belgesi</h2><div class="certPerson">'+(ready?eduText('Ad Soyad'):eduText('ÖRNEK BELGE'))+'</div><p>Salât Eğitim Merkezi’nde</p><h3>'+c.title+'</h3><p>eğitiminin '+c.lessons.length+' dersini tamamladı.</p><strong>'+(ready?awardDate(state.badges[i+5]):'Ön izleme')+'</strong><div class="certNote">Kişisel çalışma kaydıdır. Resmî yeterlilik belgesi değildir.</div></article>'+(ready?'<button disabled id="certPrint" class="dark">Belgeyi paylaş</button><p>Adın paylaşacağın belgede görünür.</p>':''));
 root.querySelector('.lv').previousElementSibling.remove();
 if(!ready)return;
 const input=root.querySelector('.certName input'),print=root.querySelector('#certPrint');
 input.oninput=()=>{const val=input.value.trim();root.querySelector('.certPerson').textContent=val||eduText('Ad Soyad');print.disabled=!val};
 print.onclick=()=>{if(input.value.trim()&&c.lessons.every(done))shareCertificate(c,input.value.trim(),awardDate(state.badges[i+5]),print)};
}



const initialProgress=()=>({course:0,done:[],last:null,answers:{},steps:{},media:{},sample:false});
const syncFields=['done','steps','answers','combos','firstRead','readSteps','memo','taj','report','life','lifeRead','pFirst','wWork','journal','badges','plan','resume'];
const syncSame=(a,b)=>a===b||!!(a&&b&&typeof a==='object'&&typeof b==='object'&&Array.isArray(a)===Array.isArray(b)&&Object.keys(a).length===Object.keys(b).length&&Object.keys(a).every(k=>Object.hasOwn(b,k)&&syncSame(a[k],b[k])));
function packageProgress(s){
 const data={};
 for(const field of syncFields){
 const v=s[field];
 if(v!=null&&Object.keys(v).length)data[field]=v;
 }
 if(s.last){const c=courses.findIndex(course=>course.lessons.some(l=>l.id===s.last));if(c>=0)data.resume={course:c,last:s.last}}
 if(s.plan)data.plan={kind:s.plan.kind,target:s.plan.target};
 return JSON.parse(JSON.stringify(data));
}
function safeProgress(data){
 const plain=x=>x&&typeof x==='object'&&!Array.isArray(x);
 const ids=new Set(courses.flatMap(c=>c.lessons.map(l=>l.id)));
 function guard(x){
 if(typeof x==='string'&&/[<>]/.test(x))throw Error('data');
 if(x&&typeof x==='object')for(const [k,v] of Object.entries(x)){
 if(['constructor','prototype','__proto__'].includes(k)||/[<>]/.test(k))throw Error('data');guard(v)}
 }
 guard(data);
 if(!plain(data)||Object.keys(data).some(k=>!syncFields.includes(k)||(k==='done'?!Array.isArray(data[k]):!plain(data[k]))))throw Error('data');
 if(data.done?.some(id=>!ids.has(id)))throw Error('data');
 for(const [id,n] of Object.entries(data.steps||{})){
 const l=courses.flatMap(c=>c.lessons).find(x=>x.id===id);
 if(!l||!Number.isInteger(n)||n<0||n>=pages(l).length)throw Error('data');
 }
 if(data.resume&&(!Number.isInteger(data.resume.course)||!courses[data.resume.course]?.lessons.some(l=>l.id===data.resume.last)))throw Error('data');
 if(data.plan&&!goalOptions[data.plan.kind]?.includes(data.plan.target))throw Error('data');
 for(const row of Object.values(data.journal||{}))if(!Array.isArray(row.correct)||!Array.isArray(row.lessons)||!goalOptions[row.kind]?.includes(row.target))throw Error('data');
 for(const [id,v] of Object.entries(data.wWork||{})){
 const idx=worship.lessons.findIndex(l=>l.id===id);
 if(idx<0||!Array.isArray(v.selected)||!plain(v.first)||v.selected.some(n=>!Number.isInteger(n)||!worshipUnits[idx][4][n]))throw Error('data');
 }
 for(const [idx,v] of Object.entries(data.life||{})){
 if(!eras[idx]||!Array.isArray(v.matched)||!plain(v.first)||v.matched.some((n,i)=>n!==i||!eras[idx][2][n]))throw Error('data');
 }
 if(data.report&&(!Array.isArray(data.report.a)||!Array.isArray(data.report.studied)||data.report.a.length!==levelBank.length))throw Error('data');
 return data;
}
function showLessonRow(i,t){
 const target=root.querySelector('button[onclick="openLesson('+state.course+','+i+')"]');
 if(t!==2&&target){target.scrollIntoView({block:'center'});target.focus({preventScroll:true})}
}
function returnToList(){
 const i=course().lessons.indexOf(lesson);home(tab);showLessonRow(i,tab);
}
function afterLesson(){
 const list=course().lessons,i=list.indexOf(lesson);
 let j=list.findIndex((v,k)=>k>i&&!done(v));
 if(j<0)j=i;
 if(state.course===0)section=list[j].group;
 home(0);showLessonRow(j,0);
}
function reviewStep(){
 const input=root.querySelector('#entry');
 if(input?.disabled)input.value=eduText(answerData(pages(lesson)[pos]).answers[0]);
 const h=root.querySelector('.panel h2');
 if(h){h.tabIndex=-1;h.focus({preventScroll:true})}
}


function draw(){releaseMedia();
 const l=lesson,steps=pages(l),v=steps[pos],q=typeof v==='object',passed=state.answers[l.id+'-'+pos],last=pos===steps.length-1;
 state.steps[l.id]=pos;save();educationTop();
 let content=v;
 if(q){
 const {options,answers}=answerData(v);
 const feedback=passed?'Doğru! '+answers[0]+(v.explanation?' · '+v.explanation:''):'';
 content='<h3>'+v.prompt+'</h3>'+(v.display?arab(v.display):'')+'<form class="answers" onsubmit="check(event)">'+(options.length?options.map(x=>'<button value="'+x+'" '+(passed?'disabled':'')+' class="'+(passed&&answers.includes(x)?'yes':'')+'">'+x+'</button>').join(''):'<input id="entry" aria-label="Cevabın" required placeholder="Cevabını yaz" '+(passed?'disabled':'')+'><button>Kontrol et</button>')+'</form><p id="message" role="status">'+feedback+'</p>';
 }
 root.innerHTML=`<button class="back" onclick="returnToList()">← ${['Öğrenme Yolu','Çalışmalarım','Gelişimim'][tab]}</button><section class="panel"><small>${course().kicker} · ${pos+1} / ${steps.length}</small><h2>${l.title}</h2>${content}<div id="media"></div></section>${pos?'<button class="back" onclick="pos--;draw()">← Önceki adım</button>':''}${q&&!passed?'':'<button class="dark" onclick="advance()">'+(last?(done(l)?'Tekrarı bitir':'Dersi tamamla'):'Sonraki adım ›')+'</button>'}${reveal('Kaynak',l.source+(state.course===0?'<p><a href="https://kuran.diyanet.gov.tr/elifba/" target="_blank" rel="noopener">Diyanet · Elif-Bâ</a></p>':''))}`;
 document.querySelectorAll('.answers button').forEach(b=>{if(/[ء-ي]/.test(b.textContent))b.lang='ar'});
 if(document.querySelector('.plate .ar')?.textContent.length>7)document.querySelector('.plate').classList.add('long');
 if(!state.course&&l.group===0&&!q&&root.querySelector(".plate"))workshop(root.querySelector(".plate .ar").textContent);
 mountWriting();mountMarks();mountReading();mountMemory();mountTaj();if(v.taj)root.querySelector(".panel").classList.add("tajQuiz");mountLessonMedia(l,pos);mountLife();mountPrinciples();mountW();reviewStep();
}
function advance(){
 if(pos<pages(lesson).length-1){pos++;draw();return}
 if(state.course===2&&!state.lifeRead?.[life.indexOf(lesson)]){state.steps[lesson.id]=0;state.last=null;home(0);return}goalEvent("lessons");if(!done(lesson))state.done.push(lesson.id);collectAwards();
 state.steps[lesson.id]=0;state.last=null;if(levelCompleted())return;afterLesson();
 
}
