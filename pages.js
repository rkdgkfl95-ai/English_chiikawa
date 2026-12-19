// Each main destination has its own document URL. Only transient tasks use a dialog.
function titleAndContent(){
 const title={
   history:T('Conversations','대화 기록'),
   rewards:T('Gifts','선물'),
   schedule:T('Call schedule','통화 예약'),
   rank:T('Weekly rank','주간 랭킹')
 }[currentPage];
 const counts=data.history.length;
 const metric=(id,caption,figure,extra='')=>`<div class="metric">
   <span class="pageIcon">${icon(id)}</span>
   <span>${caption}</span><strong>${figure}</strong>${extra}</div>`;
 let body='';
 switch(currentPage){
   case 'history':{
     const list=data.history.map((item,i)=>btn('review-'+i,'<span>'+topicName(item.id)+'<small>'+stamp(item.date)+'</small></span>'+icon('more'),'entry')).join('');
     body=`<div class="split">
       <div class="column">${metric('chat',T('Completed sessions','완료한 대화'),counts.toLocaleString())}
       ${practice?btn('resume',T('Resume · ','이어서 연습하기 · ')+topicName(practice.id)):''}${btn('talk',T('Start a conversation','대화 시작하기'),practice?'plain':'primary')}</div>
       <div class="column"><h3>${T('Recent conversations','최근 대화')}</h3>
       ${list?'<div class="sessionList">'+list+'</div>':'<p class="copy">'+T('No conversations yet. Finish three questions to see your answers here.','아직 대화 기록이 없어요. 한 주제의 질문 세 개에 답하면 여기서 다시 볼 수 있어요.')+'</p>'}</div></div>`;
     break;
   }
   case 'schedule':{
     body=`<div class="split"><div class="column">
       ${metric('phone',T('Next call · KST','다음 통화 · KST'),$('#next').textContent)}
       <p class="copy">${T('Keep this page open for a reminder at your chosen time.','페이지를 열어 두면 예약 시간에 알림이 떠요.')}</p>
       </div><form class="column" id="scheduleForm">
       <label>${T('Daily practice time (Seoul, KST)','매일 통화할 시간 (한국 시간)')}<input type="time" required name="time" value="${data.time}"></label>
       <button class="primary">${T('Save time','시간 저장')}</button></form></div>`;
     break;
   }
   case 'rewards':{
     const received=data.lastGift===dayKey();
     body=`<div class="split"><div class="column">
       ${metric('coins',T('Coin balance','보유 코인'),coinCount())}
       <button class="primary" data-action="claim" ${received?'disabled':''}>${received?T('Daily gift collected','오늘의 선물을 받았어요'):T('Collect 20 coins','20코인 받기')}</button>
       </div><div class="column">
       <div class="giftLine"><span>${T('Daily gift','출석 선물')}<small>${T('Collect once a day.','하루에 한 번 받을 수 있어요.')}</small></span><b>+20</b></div>
       <div class="giftLine"><span>${T('Speaking practice','말하기 연습')}<small>${T('Answer all three questions.','세 질문에 모두 답하면 받아요.')}</small></span><b>+10</b></div>
       ${btn('talk',T('Practice now','지금 연습하기'),'plain')}</div></div>`;
     break;
   }
   case 'rank':{
     const start=new Date();start.setHours(0,0,0,0);start.setDate(start.getDate()-(start.getDay()+6)%7);
     const week=data.history.filter(x=>x.date>=start);
     const calendar=T(['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],['월','화','수','목','금','토','일']).map((day,i)=>{
       const n=week.filter(x=>(new Date(x.date).getDay()+6)%7===i).length;
       return '<div><span class="'+(n?'done':'')+'">'+n+'</span>'+day+'</div>';
     }).join('');
     body=`<div class="split"><div class="column">
       ${metric('award',T('Top 15% of 80 learners','80명 중 상위 15%'),'#12')}
       <small>${T('Sample ranking','예시 랭킹')}</small></div>
       <div class="column"><h3>${T('My practice this week','이번 주 나의 연습 기록')}</h3>
       <div class="week">${calendar}</div>
       ${btn('progress',T('View my progress','나의 학습 현황 보기'),'plain')}</div></div>`;
     break;
   }
 }
 return {title,body};
}
function refreshPage(){
 activeNav(currentPage);
 if(onHome)return;
 document.body.classList.add('subpage');
 $('#homeScreen').hidden=true;
 pageScreen.hidden=false;
 const {title,body}=titleAndContent();
 document.title=title+' · jamjam.';
 pageScreen.innerHTML=`<div class="pageTitle"><h2>${title}</h2>
 <a class="jamHome" href="./" aria-label="${T('Jam · Back home','잼잼이 · 홈으로')}">${pals.svg(data.character,0,true)}</a></div>${body}`;
}
refreshPage();
if(!onHome){
 landscape();
 setInterval(()=>{
   if(currentPage==='schedule')$('.metric strong').textContent=$('#next').textContent;
   if(currentPage==='rewards'&&$('[data-action="claim"]').disabled&&data.lastGift!==dayKey())refreshPage();
 },12000);
}
