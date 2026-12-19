const $=q=>document.querySelector(q);
const dialog=$('dialog'), panel=$('#panel'),notice=$('#notice');
const icon=id=>id==='coins'?'<svg class="coinArt" aria-hidden="true"><use href="#coin-'+data.character+'"/></svg>':'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
const escapeText=str=>String(str).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const topics=[
 ['Daily life',[
 ['What do you usually do in the morning?','아침에 보통 무엇을 하나요?','I usually start my day with…'],
 ['What’s your favorite part of the day? Why?','하루 중 언제가 가장 좋아요? 왜 그런가요?','My favorite part of the day is… because…'],
 ['Tell me about a day when your routine changed.','평소와 다르게 하루를 보낸 경험을 들려주세요.','Last week, I had to… so I…']]],
 ['Hobbies',[
 ['What do you like to do in your free time?','여가 시간에 무엇을 하는 걸 좋아하나요?','In my free time, I like to…'],
 ['How did you first get interested in it?','처음에 어떻게 관심을 갖게 됐나요?','I first tried it when…'],
 ['Tell me about the last time you did this.','가장 최근에 했던 경험을 이야기해 주세요.','A few days ago, I…']]],
 ['Cafés',[
 ['Describe a café you like to visit.','즐겨 가는 카페를 묘사해 주세요.','There’s a small café near…'],
 ['What do you usually order there?','그곳에서 주로 무엇을 주문하나요?','I often order… because…'],
 ['Tell me about a memorable visit to a café.','기억에 남는 카페 방문 경험을 들려주세요.','One time, I went there with…']]],
 ['Travel',[
 ['Where do you like to go on vacation?','휴가 때 어디에 가는 걸 좋아하나요?','I love going to…'],
 ['How do you get ready for a trip?','여행을 어떻게 준비하나요?','First, I… After that, I…'],
 ['Tell me about a problem you had on a trip. How did you solve it?','여행 중에 겪은 문제와 해결 방법을 알려주세요.','On my last trip, I… Luckily,…']]],
 ['Movies',[
 ['What kind of movies do you enjoy?','어떤 영화를 즐겨 보나요?','I’m a big fan of…'],
 ['Where do you usually watch movies, and who do you watch them with?','주로 어디서 누구와 영화를 보나요?','I usually watch movies at… with…'],
 ['Tell me about a scene you remember. How did it make you feel?','기억에 남는 장면과 그때의 감정을 이야기해 주세요.','I still remember the scene where… It made me feel…']]],
 ['Work & study',[
 ['What do you do? Tell me about your work or studies.','어떤 일을 하거나 무엇을 공부하고 있나요?','I’m currently studying…'],
 ['What do you enjoy most about it?','어떤 점이 가장 재미있나요?','What I enjoy most is…'],
 ['Tell me about a project you worked on with other people.','다른 사람과 함께 진행했던 프로젝트를 이야기해 주세요.','Last semester, my team and I…']]]
];
const pageKey=new URL(location.href).searchParams.get('page');
const currentPage=['schedule','history','rank','rewards'].includes(pageKey)?pageKey:'home';
const pageScreen=$('#sectionPage');
const onHome=currentPage==='home';
function visit(page){
 if(page===currentPage){closePanel();window.scrollTo(0,0);return}
 location.assign(page==='home'?'./':'?page='+page);
}
let data={character:'mouse',time:'21:00',name:'',rate:.9,history:[],lang:'en',coins:1240,lastGift:''};
try{Object.assign(data,JSON.parse(localStorage.getItem('jam-v1')||'{}'))}catch{}
const T=(en,ko)=>data.lang==='ko'?ko:en;
const topicName=i=>T(topics[i][0],['일상','취미','카페','여행','영화','일과 공부'][i]);
const coinCount=()=>data.coins.toLocaleString('en-US');
const dayKey=()=>new Date().toDateString();
function renderWallet(){
 $('.wallet use').setAttribute('href','#coin-'+data.character);
 const amount=coinCount();
 $('.wallet span').textContent=amount;
 $('.wallet').setAttribute('aria-label',T(amount+' coins', '보유 코인 '+amount+'개'));
}
function drawHome(){
 document.documentElement.lang=data.lang;
 document.title=T('jamjam. · English practice','jamjam. · 영어 연습');
 document.querySelectorAll('.languages button').forEach(el=>el.setAttribute('aria-pressed',String(el.lang===data.lang)));
 const labels=[
 ['.languages','Language','언어 선택'],['.profile','Open profile','프로필 열기'],['.jam','Change Jam’s pose','잼잼이 포즈 바꾸기'],
 ['.cards','Practice overview','학습 요약'],['nav','Main','주 메뉴'],
 ['nav [data-action="history"]','Conversations','대화 기록'],['nav [data-action="schedule"]','Call schedule','통화 예약'],
 ['nav [data-action="home"]','Home','홈'],['nav [data-action="rewards"]','Gifts','선물'],['nav [data-action="rank"]','Rankings','랭킹']
 ];
 labels.forEach(([q,a,b])=>$(q).setAttribute('aria-label',T(a,b)));
 $('#talk').textContent=T('Let’s talk!','대화 시작하기');
 vocabulary.card();
 $('.rank .details span').textContent=T('Weekly rank','주간 랭킹');
 $('.rank .row span').textContent=T('Top 15%','상위 15%');
 $('.schedule .details span').textContent=T('Next call · KST','다음 통화 · KST');
 $('#poseTitle').textContent='';notice.textContent='';
 renderWallet();clock();
}
function activeNav(type){
 const active=({progress:'rank',rank:'rank',schedule:'schedule',history:'history',review:'history',rewards:'rewards'})[type]||'home';
 document.querySelectorAll('nav a').forEach(el=>{
   if(el.dataset.action===active)el.setAttribute('aria-current','page');else el.removeAttribute('aria-current')
 });
}
function claim(){
 if(data.lastGift===dayKey())return;
 data.lastGift=dayKey();data.coins+=20;renderWallet();refreshPage();
 if(!save())toast(T('Coins will reset on reload.','새로고침하면 코인 수가 초기화돼요.'));
}
let timer,rec,practice=null,view='',spoken;
try{practice=JSON.parse(sessionStorage.getItem('jam-session')||'null')}catch{}
function keepDraft(){
 try{if(practice)sessionStorage.setItem('jam-session',JSON.stringify(practice));else sessionStorage.removeItem('jam-session')}catch{}
}
window.addEventListener('pagehide',keepDraft);
const thumb=()=>'<span class="thumb">'+pals.svg(data.character,0,true)+'</span>';
const btn=(action,label,style='primary')=>`<button type="button" class="${style}" data-action="${action}">${label}</button>`;
function toast(text){
 clearTimeout(timer);
 const el=dialog.open?$('#status'):notice;
 el.textContent=text;
 timer=setTimeout(()=>{el.textContent=''},3800);
}
function save(){
 try{localStorage.setItem('jam-v1',JSON.stringify(data));return true}catch{return false}
}
let playback;
function endListen(){
 if(view==='question'&&$('[data-action="listen"]'))$('[data-action="listen"]').innerHTML=icon('speaker')+T(' Listen',' 듣기');
}
function stopVoice(){
 if(playback){playback.pause();playback=null}
 endListen();
 if(rec){const r=rec;rec=null;r.abort()}
 if(spoken){spoken=null;window.speechSynthesis?.cancel()}
}
function openPanel(title,body,type){
 stopVoice();view=type;activeNav(currentPage);notice.textContent='';
 panel.innerHTML=`<div class="panelHead"><h2 tabindex="-1" id="heading">${title}</h2><button class="round" data-action="close" aria-label="${T('Close','닫기')}">${icon('x')}</button></div>${body}<div role="status" id="status"></div>`;
 if(!dialog.open)dialog.showModal();
 $('#heading').focus({preventScroll:true});dialog.scrollTop=0;
}
function closePanel(){stopVoice();dialog.close();view='';activeNav(currentPage)}
const seoulTime=new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Seoul",hourCycle:"h23",hour:"2-digit",minute:"2-digit"});
function clock(now=new Date()){
 const [hours,minutes]=data.time.split(':').map(Number);
 const [h,m]=seoulTime.format(now).split(':').map(Number);
 const remaining=hours*60+minutes-h*60-m;
 const day=remaining<0?'Tomorrow':'Today';
 const next=$('#next');
 const time=(hours%12||12)+':'+String(minutes).padStart(2,'0');
 next.textContent=T(day+' '+time+(hours<12?' AM':' PM'),(day==='Today'?'오늘':'내일')+(hours<12?' 오전 ':' 오후 ')+time);
 next.classList.toggle('wide',day==='Tomorrow');
 return remaining===0;
}
drawHome();let ringing=clock();
setInterval(()=>{
 const due=clock();
 if(due&&!ringing&&!dialog.open)openPanel(T('Time to talk!','통화 시간이에요!'),`${thumb()}<p class="center">${T('Your daily English practice is ready.','오늘의 영어 말하기 연습을 시작해 보세요.')}</p>${btn('talk',T('Let’s talk!','대화 시작하기'))}${btn('close',T('Maybe later','다음에 할게요'),'plain')}`,'reminder');
 ringing=due;
},10000);
function characterPicker(){
 const choices=Object.entries(pals.names).map(([key,name])=>
   '<label class="choice"><input type="radio" name="character" aria-label="'+T(...name)+'" value="'+key+'" '+(data.character===key?'checked':'')+'>'+
   '<span class="choiceCard">'+pals.portrait(key)+'</span></label>').join('');
 return '<fieldset class="picker"><legend>'+T('My character','나의 캐릭터')+'</legend><div>'+choices+'</div></fieldset>';
}
function profile(){
 const options=(list,current)=>list.map(([v,label])=>`<option value="${v}" ${current==v?'selected':''}>${label}</option>`).join('');
 openPanel(T('Profile','프로필'),`<form id="profileForm">${characterPicker()}<label>${T('Nickname','닉네임')}<input type="text" name="nickname" value="${escapeText(data.name)}" placeholder="${T('Your name','이름 입력')}" maxlength="24" autocomplete="nickname"></label>
 <label>${T('Question speed','질문 재생 속도')}<select name="rate">${options([[.72,T('Slow','느리게')],[.9,T('Natural','보통')],[1.08,T('Fast','빠르게')]],data.rate)}</select></label>
 <p class="note">${T('Settings and practice history stay in this browser.','설정과 연습 기록은 이 브라우저에 저장돼요.')}</p><button class="primary">${T('Save changes','변경 사항 저장')}</button></form>`,'profile');
}
document.addEventListener('submit',e=>{
 if(!['scheduleForm','profileForm'].includes(e.target.id))return;
 e.preventDefault();const form=new FormData(e.target);let msg;
 if(e.target.id==='scheduleForm'){data.time=form.get('time');ringing=false;clock();msg=T('Saved in Seoul time (KST)','한국 시간으로 저장했어요.')}
 else{data.character=form.get('character');pals.update();renderWallet();data.name=form.get('nickname').trim();data.rate=Number(form.get('rate'));msg=T('Profile saved','프로필을 저장했어요.')}
 closePanel();if(!onHome)refreshPage();toast(save()?msg:T('Storage is unavailable. Changes last until you reload.','브라우저 저장 공간을 사용할 수 없어 새로고침하면 변경 사항이 사라져요.'));
});
function choose(){
 openPanel(T('Let’s talk!','대화 시작하기'),`<div class="banner">${thumb()}<p>${data.name?T('Hi, '+escapeText(data.name)+'! ',escapeText(data.name)+'님, 안녕하세요! '):''}${T('Choose a topic for three short questions.','주제를 선택하면 세 가지 질문을 드릴게요.')}</p></div>${practice?btn('resume',T('Resume · ','이어서 연습하기 · ')+topicName(practice.id)+' · '+(practice.answers.length+1)+'/3'):''}
 <div class="topics">${topics.map(([name],i)=>btn('topic-'+i,topicName(i),'option')).join('')}</div>
 <p class="note">${T('Speak or type in English. Tap “Hint” for a Korean translation and a sentence starter.','영어로 말하거나 입력해 보세요. 힌트를 누르면 한국어 해석과 문장 시작 예시가 나와요.')}</p>`,'choose');
}
const prompt=()=>topics[practice.id][1][practice.answers.length];
function question(){
 let n=practice.answers.length;
 let [q,ko,start]=prompt();
 openPanel(topicName(practice.id),`<div class="steps" aria-label="${T('Question '+(n+1)+' of 3','총 3개 중 '+(n+1)+'번째 질문')}">${[0,1,2].map(i=>'<i class="'+(i<=n?'done':'')+'"></i>').join('')}</div>
 <div class="prompter">${thumb()}<div><small>${T('Jam','잼잼')} · ${n+1} / 3</small><h3 lang="en">${q}</h3></div></div>
 <div class="help">${btn('listen',icon('speaker')+T(' Listen',' 듣기'),'plain')} ${btn('hint',T('Hint','힌트'),'plain')}</div>
 <div id="hint" hidden><div lang="ko">${ko}</div><strong>${start}</strong></div>
 <label class="answer">${T('Your answer','내 답변')}<textarea rows="4" maxlength="1800" placeholder="${T('Tap the mic or type here…','마이크를 누르거나 영어로 입력하세요…')}">${escapeText(practice.draft)}</textarea></label>
 <div class="actions">${btn('mic',icon('mic')+'<span>'+T('Speak','말하기')+'</span>','plain mic')}${btn('next',n===2?T('Finish','연습 마치기'):T('Next question','다음 질문'))}</div>`,'question');
 const area=$('textarea');area.oninput=()=>{practice.draft=area.value};
}
function listen(){
 if(rec)resetMic();
 if(spoken||playback){stopVoice();return}
 $('[data-action="listen"]').innerHTML=icon('speaker')+T(' Stop',' 정지');
 const playFile=()=>{
   spoken=null;
   const a=playback=new Audio('audio/'+practice.id+'-'+practice.answers.length+'.mp3');
   a.playbackRate=data.rate;
   a.onended=()=>{if(playback===a){playback=null;endListen()}};
   a.play().catch(()=>{if(playback===a){playback=null;endListen();toast(T('Audio is unavailable. Read the question above.','음성을 재생할 수 없어요. 위 질문을 읽어 주세요.'))}});
 };
 const voice=window.speechSynthesis?.getVoices().find(v=>v.lang.replace('_','-')==='en-US'&&v.localService);
 if(!voice){playFile();return}
 const msg=spoken=new SpeechSynthesisUtterance(prompt()[0]);
 msg.lang='en-US';msg.rate=data.rate;msg.voice=voice;
 msg.onend=()=>{if(spoken===msg){spoken=null;endListen()}};
 msg.onerror=()=>{if(spoken===msg)playFile()};
 try{speechSynthesis.speak(msg)}catch{playFile()}
}
function resetMic(){
 stopVoice();
 const mic=$('.mic');if(!mic)return;
 mic.classList.remove('live');$('.mic span').textContent=T('Speak','말하기');$('textarea').readOnly=false;
}
function microphone(){
 if(rec){rec.stop();return}
 stopVoice();
 const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!Recognition){toast(T('Voice input is unavailable in this browser. Type your answer instead.','이 브라우저에서는 음성 입력을 지원하지 않아요. 답변을 직접 입력해 주세요.'));return}
 const r=rec=new Recognition(),area=$('textarea'),before=area.value.trim();
 r.lang='en-US';r.continuous=false;r.interimResults=true;
 $('.mic').classList.add('live');$('.mic span').textContent=T('Stop','정지');area.readOnly=true;
 r.onresult=e=>{
   if(rec!==r)return;
   let text=Array.from(e.results,result=>result[0].transcript).join(' ');
   practice.draft=area.value=[before,text].filter(Boolean).join(' ').slice(0,1800);
 };
 r.onerror=e=>{if(rec===r){resetMic();toast(e.error==='not-allowed'?T('Allow microphone access or type your answer.','마이크를 허용하거나 직접 답변을 입력해 주세요.'):T('Couldn’t hear you. Try again or type your answer.','음성을 인식하지 못했어요. 다시 말하거나 직접 입력해 주세요.'))}};
 r.onend=()=>{if(rec===r){rec=null;resetMic()}};
 try{r.start()}catch{resetMic();toast(T('Microphone unavailable. Please type your answer.','마이크를 사용할 수 없어요. 직접 입력해 주세요.'))}
}
const words=arr=>arr.join(' ').match(/[a-zA-Z]+(?:['’\-][a-zA-Z]+)*/g)?.length||0;
function submitAnswer(){
 const answer=$('textarea').value.trim();
 if(!answer){toast(T('Speak or type an answer first.','먼저 영어로 답변을 말하거나 입력해 주세요.'));$('textarea').focus();return}
 stopVoice();practice.answers.push(answer);practice.draft='';
 if(practice.answers.length<3){question();return}
 const item={id:practice.id,answers:practice.answers,date:Date.now()};
 data.history.unshift(item);practice=null;keepDraft();data.coins+=10;renderWallet();if(!onHome)refreshPage();
 const saved=save(),total=words(item.answers);
 const tip=total<24?T('Try adding one detail to each answer, like when or where it happened.','각 답변에 언제, 어디서 있었던 일인지 한 가지씩 덧붙여 보세요.'):!item.answers.some(a=>/\bbecause\b/i.test(a))?T('Next time, use “because” to give a reason for one of your answers.','다음에는 “because”를 사용해 이유를 덧붙여 보세요.'):T('Try adding a short story that starts with “For example, last week…”','“For example, last week…”로 시작하는 짧은 경험담을 덧붙여 보세요.');
 openPanel(T('Great work!','수고했어요!'),`${thumb()}<h3 class="center">${T('3 answers · '+total+' English words','답변 3개 · 영어 단어 '+total+'개')}</h3><div class="gain">${icon('coins')} ${T('+10 coins','+10코인')}</div><p class="tip">${tip}</p>${btn('review-0',T('Review answers','답변 다시 보기'))}${btn('home',T('Back home','홈으로'),'plain')}`,'finished');
 if(!saved)toast(T('Storage is full. This session will be lost on reload.','저장 공간이 부족해 새로고침하면 이번 연습 기록이 사라져요.'));
}
const stamp=t=>new Date(t).toLocaleString(T('en-US','ko-KR'),{month:'short',day:'numeric',year:'numeric',hour:'numeric',minute:'2-digit'});
function review(i){
 const item=data.history[i];
 openPanel(topicName(item.id),`<p class="note">${stamp(item.date)}</p>${item.answers.map((answer,j)=>`<div class="response"><b>${topics[item.id][1][j][0]}</b><p>${escapeText(answer)}</p></div>`).join('')}${btn('topic-'+item.id,T('Practice again','다시 연습하기'))}${btn('history',T('All conversations','전체 대화 기록'),'plain')}`,'review');
}
function progress(){
 const start=new Date();start.setHours(0,0,0,0);start.setDate(start.getDate()-(start.getDay()+6)%7);
 const sessions=data.history.filter(x=>x.date>=start);
 const week=T(['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],['월','화','수','목','금','토','일']).map((day,i)=>{
   const count=sessions.filter(x=>(new Date(x.date).getDay()+6)%7===i).length;
   return '<div><span class="'+(count?'done':'')+'">'+count+'</span>'+day+'</div>'
 }).join('');
 openPanel(T('My progress','나의 학습 현황'),`<h3>${T('This week','이번 주')}</h3><div class="week">${week}</div>
 <div class="summary"><strong>${sessions.length}</strong> ${T(sessions.length===1?'practice session':'practice sessions','회 연습')}<br><strong>${sessions.length*3}</strong> ${T('answers','개 답변')}<br><strong>${words(sessions.flatMap(x=>x.answers))}</strong> ${T('English words','개 영어 단어')}</div>
 ${btn('history',T('Review conversations','대화 기록 보기'),'plain')}${btn('talk',T('Practice now','지금 연습하기'))}`,'progress');
}
function go(action){
 const [type,num]=action.split('-');
 switch(type){
 case 'lang':{const pending=$('#scheduleForm input')?.value;data.lang=num;drawHome();save();refreshPage();if(pending)$('#scheduleForm input').value=pending;break}
 case 'history':case 'rank':case 'rewards':case 'schedule':case 'home':visit(type);break;
 case 'claim':claim();break;
 case 'close':closePanel();break;
 case 'profile':profile();break;

 case 'progress':progress();break;

 case 'review':review(Number(num));break;
 case 'talk':choose();break;
 case 'topic':practice={id:Number(num),answers:[],draft:''};if(currentPage==='history')refreshPage();question();break;
 case 'resume':question();break;
 case 'hint':$('#hint').hidden=!$('#hint').hidden;$('[data-action="hint"]').textContent=$('#hint').hidden?T('Hint','힌트'):T('Hide hint','힌트 닫기');break;
 case 'listen':listen();break;
 case 'mic':microphone();break;
 case 'next':submitAnswer();break;
 case 'vocab':vocabulary.open();break;

 }
}
document.addEventListener('click',e=>{
 const button=e.target.closest('button[data-action]');
 if(button)go(button.dataset.action);
 if(e.target===dialog)closePanel();
});
dialog.addEventListener('cancel',()=>{stopVoice();view='';activeNav(currentPage)});
window.addEventListener('pagehide',stopVoice);
window.addEventListener('pageshow',event=>{
 if(!event.persisted)return;
 try{Object.assign(data,JSON.parse(localStorage.getItem('jam-v1')||'{}'));practice=JSON.parse(sessionStorage.getItem('jam-session')||'null')}catch{}
 closePanel();drawHome();pals.update();refreshPage();
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&view==='question')resetMic()});
