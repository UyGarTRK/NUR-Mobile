const host=parent.SalatEducation;
const cloudKey='nurGuidedTrainingV1:salat-center-v1';
const owner=()=>parent.localStorage.getItem('nurAccountOwnerV2')||'guest';
const sessionOwner=owner(),deviceKey='salat.edu.local.v1:'+sessionOwner;
const readJSON=(key,fallback)=>JSON.parse(parent.localStorage.getItem(key)||'null')??fallback;
function initMobile(){
 const row=readJSON(cloudKey,{version:1,progress:{}});
 if(row.version!==1)throw Error('Desteklenmeyen eğitim sürümü');
 const progress=safeProgress(row.progress);
 const device=readJSON(deviceKey,{});
 state={...initialProgress(),...device,...progress,course:progress.resume?.course??device.course??0,last:progress.resume?.last??null};
 delete state.resume;
 if(device.plan||progress.plan)state.plan={on:false,time:'19:00',days:[1,2,3,4,5,6,0],kind:'lessons',target:1,...device.plan,...progress.plan};
 if(!courses[state.course])state.course=0;
 if(!device.migrated){
 const legacy=host.legacy();
 courses.slice(0,4).forEach((c,i)=>c.lessons.forEach(l=>{
 const original=i===0?old[l.group]:l;
 if(original&&legacy.includes(c.id+':'+original.id)&&!done(l))state.done.push(l.id);
 }));
 state.migrated=true;
 }
 collectAwards();
 section=course().lessons.find(l=>l.id===state.last)?.group??0;
}
function storeProgress(){
 if(sessionOwner!==owner())return;
 const data=packageProgress(state);
 const encoded=JSON.stringify({version:1,progress:safeProgress(data)});
 if(parent.localStorage.getItem(cloudKey)!==encoded)parent.localStorage.setItem(cloudKey,encoded);
 const {course,plan,trial,reminded,media,newBadges,fromReport,migrated}=state;
 parent.localStorage.setItem(deviceKey,JSON.stringify({course,plan,trial,reminded,media,newBadges,fromReport,migrated}));
 host.remind();
}
function cloudEntry(){
 if(tab!==2)return;
 root.insertAdjacentHTML('afterbegin','<button class="dayEntry" onclick="host.profile()">Profil ve eşitleme › <b>'+(sessionOwner==='guest'?'Misafir':'Hesabım')+'</b></button>');
}
function accountBack(){
 const modal=document.querySelector('dialog[open]');
 if(modal){modal.close();return true}
 if(lesson){returnToList();return true}
 const back=root.querySelector('button.back');
 if(back){back.click();return true}
 if(tab){home();return true}
 return false;
}
function mobileOpen(id,sub){
 if(id==='daily'){goalContinue();return}
 const ci=courses.findIndex(c=>c.id===id);
 if(ci<0){home();return}
 changeCourse(ci);
 if(!sub)return;
 const group=old.findIndex(l=>l.id===sub);
 const j=courses[ci].lessons.findIndex(l=>l.id===sub||ci===0&&group>=0&&l.group===group);
 if(j>=0)openLesson(ci,j);
}
function educationTop(){
 if(!host.visible())return;
 host.top();
}
function publish(){
 const list=courses.map(c=>({id:c.id,title:c.title,description:c.description,lessons:c.lessons.map(l=>({id:l.id,title:l.title,summary:l.summary||''}))}));
 host.ready({open:mobileOpen,back:accountBack,stop:()=>{stopMedia();clearClips()},list});
}
