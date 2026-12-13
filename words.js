// Word lists are saved separately from the speaking sessions. Photos stay in memory.
const vocabulary=(()=>{
 const key='jam-words-v1';
 const apiKeyStorage='jam-gemini-api-key-v1';
 let deck=[],draft=[],photoRows=new Set(),quiz,session,mode='meaning';
 const count=n=>T(n.toLocaleString()+(n===1?' word':' words'),n.toLocaleString()+'개');
 const normal=s=>s.trim().toLowerCase().replace(/[’‘]/g,"'").replace(/\s+/g,' ');
 const action=(id,label,style='plain')=>'<button type="button" class="'+style+'" data-word="'+id+'">'+label+'</button>';
 const present=(name,html)=>openPanel(name,'<div class="vocab">'+html+'</div>','vocab');
 const shuffled=items=>{
   const list=items.slice();
   for(let i=list.length-1;i>0;i--){
     const j=Math.floor(Math.random()*(i+1));
     [list[i],list[j]]=[list[j],list[i]];
   }
   return list;
 };
 // Only explicit edits confirmed by saving or starting a quiz are learned.
 // Key by both fields to keep different senses of the same word separate.
 const correctionKey='jam-word-corrections-v1',sources=new Map();
 const signature=([word,meaning])=>JSON.stringify([normal(word),normal(meaning).replace(/\s/g,'')]);
 let corrections=new Map(),pending=[];
 try{
   const saved=JSON.parse(localStorage.getItem(correctionKey)||'[]');
   corrections=new Map(saved.filter(([key,p])=>typeof key==='string'&&Array.isArray(p)&&p.length===2&&p.every(v=>typeof v==='string')));
 }catch{}
 function remember(){
   const updated=new Map(corrections);
   for(const [before,after] of pending){
     if(!after[0]||!after[1])continue;
     const k=signature(before);
     updated.delete(k);
     if(before[0]!==after[0]||before[1]!==after[1])updated.set(k,after);
   }
   corrections=new Map([...updated].slice(-1000));
   localStorage.setItem(correctionKey,JSON.stringify([...corrections]));
   pending=[];
 }
 function card(){
   try{
     const saved=JSON.parse(localStorage.getItem(key)||'[]');
     if(Array.isArray(saved))deck=saved.filter(p=>Array.isArray(p)&&p.length===2&&p.every(x=>typeof x==='string'));
   }catch{}
   $('.words .details span').textContent=T('Word quiz','단어 외우기');
   $('.words strong').textContent=deck.length?count(deck.length):T('Add photo','사진 추가');
 }
 const picture='<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="3" y="5" width="26" height="22" rx="5"/><circle cx="11" cy="12" r="2.4"/><path d="m4 23 7-6 5 4 6-7 7 7"/></svg>';
 function upload(label,large=false){
   return '<label class="photoPick '+(large?'large':'')+'"><input type="file" id="vocabPhoto" accept="image/*" multiple>'+picture+'<b>'+label+'</b></label>';
 }
 function open(){
   abort();
   draft=deck.map(p=>p.slice());photoRows.clear();sources.clear();pending=[];
   if(deck.length)return review();
   present(T('Word quiz','단어 외우기'),upload(T('Add a vocabulary photo','단어장 사진 추가'),true)+
    '<p class="note">'+T('Photograph a word list or a workbook page. Check your words before starting.','단어 목록이나 영어 교재 페이지를 찍어 주세요. 퀴즈 전에 단어와 뜻을 확인할 수 있어요.')+'</p>'+
    '<p class="note">'+T('Your list and API key stay in this browser.','단어 목록과 API 키는 이 브라우저에만 저장해요.')+'</p>'+
    action('manual',T('Type words instead','직접 입력하기')));
 }
 function getApiKey(){
   let saved=localStorage.getItem(apiKeyStorage)||'';
   if(!saved){
     saved=prompt(T('Enter your Gemini API key from Google AI Studio:','Google AI Studio에서 발급받은 Gemini API 키를 입력하세요:'))||'';
     saved=saved.trim();
     if(saved)localStorage.setItem(apiKeyStorage,saved);
   }
   return saved;
 }
 async function prepare(file){
   const url=URL.createObjectURL(file);
   try{
     const image=new Image();image.src=url;await image.decode();
     const canvas=document.createElement('canvas');
     const w=image.naturalWidth,h=image.naturalHeight;
     const scale=Math.min(1,2000/w,2400/h);
     canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
     const ctx=canvas.getContext('2d');
     ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);
     ctx.drawImage(image,0,0,canvas.width,canvas.height);
     return canvas.toDataURL('image/jpeg',0.85).split(',')[1];
   }finally{URL.revokeObjectURL(url)}
 }
 async function extractWithGemini(base64,apiKey,signal){
   const url='https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key='+encodeURIComponent(apiKey);
   const promptText=
     '이 사진은 영어 단어장 또는 교재 페이지입니다. 사진에서 핵심 영어 단어와 그에 해당하는 한국어 뜻만 모두 추출해 주세요. '+
     '발음기호([dilívər] 등), 예문, 예문 해석, 번호(01, 02 등), 옆 페이지의 문제, 종이 뒷면 비침은 모두 무시하세요. '+
     '한 줄에 두 단어가 묶여 있는 경우(예: 19-20 donate : support)도 각각 별도의 항목으로 분리해서 추출하세요.';
   const body={
     contents:[{
       parts:[
         {text:promptText},
         {inline_data:{mime_type:'image/jpeg',data:base64}}
       ]
     }],
     generationConfig:{
       responseMimeType:'application/json',
       responseSchema:{
         type:'ARRAY',
         items:{
           type:'OBJECT',
           properties:{
             word:{type:'STRING'},
             meaning:{type:'STRING'}
           },
           required:['word','meaning']
         }
       }
     }
   };
   const res=await fetch(url,{
     method:'POST',
     headers:{'Content-Type':'application/json'},
     body:JSON.stringify(body),
     signal
   });
   if(!res.ok){
     if(res.status===400||res.status===403)localStorage.removeItem(apiKeyStorage);
     throw new Error('API '+res.status);
   }
   const data=await res.json();
   const text=data.candidates?.[0]?.content?.parts?.[0]?.text||'[]';
   const list=JSON.parse(text);
   return Array.isArray(list)
     ?list.map(item=>[String(item.word||'').trim(),String(item.meaning||'').trim()]).filter(([w,m])=>w&&m)
     :[];
 }
 function abort(){
   const prev=session;session=null;
   if(prev){clearTimeout(prev.timer);prev.controller?.abort();prev.cancel?.(new Error('Stopped'))}
 }
 async function read(files){
   if(!files.length)return;
   const apiKey=getApiKey();
   if(!apiKey){toast(T('API key is required to read photos.','사진을 읽으려면 Gemini API 키가 필요해요.'));return}
   abort();
   const task=session={controller:new AbortController()};
   present(T('Reading your list','단어장을 읽고 있어요'),thumb()+
     '<p class="center" id="reading" role="status"></p><progress max="100" value="0"></progress>'+
     action('stop',T('Cancel','취소')));
   const report=p=>{
     if(session!==task)return;
     const pct=Math.round(p);
     $('#reading').textContent=T('Reading photo ','사진 인식 중 ')+(task.index+1)+' / '+files.length+' · '+pct+'%';
     $('.vocab progress').value=pct;
   };
   task.index=0;report(10);
   const found=[],verified=new Map();
   let failed=0;
   const cancel=new Promise((_,reject)=>{task.cancel=reject});
   const job=async()=>{
     for(let i=0;i<files.length&&task===session;i++){
       task.index=i;report(20);
       let base64;
       try{base64=await prepare(files[i])}catch{failed++;continue}
       if(session!==task)return;
       report(50);
       let extracted=[];
       try{extracted=await extractWithGemini(base64,apiKey,task.controller.signal)}
       catch(err){if(session!==task)return;failed++;continue}
       report(95);
       if(!extracted.length)failed++;
       for(const pair of extracted){
         const saved=corrections.get(signature(pair));
         const next=saved?saved.slice():pair;
         verified.set(normal(next[0]),next[1]);
         found.push(next);
         sources.set(normal(next[0]),pair);
       }
     }
   };
   let error=false;
   task.timer=setTimeout(()=>task.cancel(new Error('Timed out')),60000*files.length);
   try{await Promise.race([cancel,job()])}catch{error=true}
   if(session!==task)return;
   abort();
   let revised=false;
   for(const pair of draft){
     const meaning=verified.get(normal(pair[0]));
     if(meaning&&meaning!==pair[1]){pair[1]=meaning;revised=true}
   }
   const seen=new Set(draft.map(p=>normal(p[0])));
   const fresh=found.filter(([word])=>{const k=normal(word);if(!k||seen.has(k))return false;seen.add(k);return true});
   const imported=new Set(found.map(p=>normal(p[0])));
   if(imported.size){
     draft=[...fresh,...draft];
     photoRows=new Set(draft.filter(p=>imported.has(normal(p[0]))));
     const order=new Map(Array.from(imported,(key,i)=>[key,i]));
     draft.sort((a,b)=>(order.get(normal(a[0]))??imported.size)-(order.get(normal(b[0]))??imported.size));
   }
   const notice=error||failed?T('Some text couldn’t be read. Check your API key or try a clearer photo.','일부 내용을 읽지 못했어요. API 키를 확인하거나 더 선명한 사진을 넣어 주세요.'):
    revised?T('Some meanings were updated to match the workbook. Review before saving.','기존 단어의 뜻을 교재에 맞춰 수정했어요. 저장 전에 확인해 주세요.'):
    fresh.length?T(imported.size+' words read. Edits are remembered when you save.',imported.size+'개를 읽었어요. 수정한 내용은 저장하면 이 브라우저가 기억해요.'):T('These words are already in your list.','이미 등록한 단어예요.');
   review(notice);
 }
 function row(pair,idx=0){
   const [word='',meaning='']=pair;
   const num=String(idx+1).padStart(2,'0');
   return '<div class="pair" style="display:grid;grid-template-columns:28px 1fr 1fr auto;gap:8px;align-items:center;"'+(photoRows.has(pair)?' data-from-photo':'')+'>'+
     '<span class="pairNum" style="font-size:13px;font-weight:700;opacity:.6;text-align:center;">'+num+'</span>'+
     '<input aria-label="'+T('English word','영어 단어')+'" placeholder="'+T('Word','영어 단어')+'" autocomplete="off" autocapitalize="none" spellcheck="false" value="'+escapeText(word)+'">'+
     '<input aria-label="'+T('Meaning','뜻')+'" placeholder="'+T('Meaning','뜻')+'" value="'+escapeText(meaning)+'">'+
     '<button type="button" class="round" data-word="remove" aria-label="'+T('Remove word','단어 삭제')+'">'+icon('x')+'</button></div>';
 }
 function renumber(){
   panel.querySelectorAll('.pair .pairNum').forEach((el,i)=>{
     el.textContent=String(i+1).padStart(2,'0');
   });
 }
 function collect(){
   draft=[];photoRows.clear();
   for(const r of panel.querySelectorAll('.pair')){
     const inputs=Array.from(r.querySelectorAll('input'));
     const pair=inputs.map(i=>i.value.trim());
     if(!pair.some(Boolean))continue;
     draft.push(pair);
     if(r.hasAttribute('data-from-photo')){
       photoRows.add(pair);
       const original=sources.get(normal(inputs[0].defaultValue));
       if(original&&inputs.some(el=>el.value.trim()!==el.defaultValue)){
         pending.push([original,pair]);
         sources.set(normal(pair[0]),original);
       }
     }
   }
 }
 function review(message=''){
   present(T('My vocabulary','내 단어장'),
     upload(T('Add photo','사진 추가'))+
     '<p class="note">'+(message||T('Edit the list below. Words without meanings become spelling questions.','목록을 직접 수정할 수 있어요. 뜻이 없는 단어는 철자 문제로 나와요.'))+'</p>'+
     '<div class="pairLabels" style="display:grid;grid-template-columns:28px 1fr 1fr auto;gap:8px;align-items:center;"><b style="text-align:center;">No.</b><b>'+T('English','영어 단어')+'</b><b>'+T('Meaning','뜻')+'</b><span></span></div>'+
     '<div class="pairList">'+(draft.length?draft:[[]]).map((p,i)=>row(p,i)).join('')+'</div>'+
     '<div class="wordBar">'+action('add',T('+ Add word','+ 단어 추가'),'textAction')+action('save',T('Save list','목록 저장'),'textAction')+'</div>'+
     (photoRows.size&&photoRows.size<draft.length?'<label class="photoOnly"><input type="checkbox" id="onlyNew" checked>'+T('Quiz this upload only','이번에 올린 사진만 출제')+'</label>':'')+
     '<label class="modeLabel">'+T('Quiz type','퀴즈 유형')+'<select id="wordMode"><option value="meaning">'+T('Meaning','뜻 고르기')+'</option><option value="spelling">'+T('Spelling','철자 쓰기')+'</option></select></label>'+
     action('start',T('Start quiz','퀴즈 시작하기'),'primary'));
   $('#wordMode').value=mode;
 }
 function commit(start){
   collect();
   const invalid=Array.from(panel.querySelectorAll('.pair')).find(r=>{
     const inputs=r.querySelectorAll('input');
     return !inputs[0].value.trim()&&inputs[1].value.trim();
   });
   if(invalid){invalid.querySelector('input').focus();toast(T('Enter the missing English word.','비어 있는 영어 단어를 입력해 주세요.'));return}
   if(start&&!draft.length){toast(T('Add a word first.','영어 단어를 추가해 주세요.'));return}
   if(!draft.length&&deck.length){
     present(T('Clear your list?','단어장을 비울까요?'),'<p>'+T('This removes your saved words and corrections from this browser.','이 브라우저에 저장된 단어와 교정 기록이 모두 삭제돼요.')+'</p>'+action('clear',T('Clear list','모두 삭제'),'primary')+action('open',T('Cancel','취소')));return;
   }
   mode=$('#wordMode').value;
   const subset=$('#onlyNew')?.checked?[...photoRows]:draft;
   if(start&&!subset.length){toast(T('No words from this photo remain.','이번 사진에서 가져온 단어가 없어요.'));return}
   const saved=persist();
   if(!saved&&!start)return;
   if(start){begin(subset);if(!saved)toast(T('Playing without saving.','저장하지 않고 진행합니다.'))}
   else{closePanel();toast(T('Vocabulary saved','단어장을 저장했어요.'))}
 }
 function persist(){
   deck=draft.map(p=>p.slice());
   try{localStorage.setItem(key,JSON.stringify(deck));card();
     if(!deck.length){localStorage.removeItem(correctionKey);corrections.clear();pending=[]}
     else remember();
     return true}
   catch{toast(T('Not saved. Storage is unavailable.','저장 공간을 사용할 수 없어 저장하지 못했어요.'));return false}
 }
 function begin(items,pool=items){
   quiz={list:shuffled(items),pool,index:0,missed:[],checked:false};
   ask();
 }
 function ask(){
   const q=quiz;
   q.checked=false;
   const [word,meaning]=q.list[q.index];
   const other=[...new Set(q.pool.map(p=>p[1]).filter(m=>m&&m!==meaning))];
   const choice=mode==='meaning'&&meaning&&other.length;
   q.choices=choice?shuffled([meaning,...shuffled(other).slice(0,3)]):[];
   let clue=meaning;
   if(!clue){
     const chars=Array.from(word);
     const mix=shuffled(chars);
     if(mix.join('')===chars.join(''))mix.push(mix.shift());
     clue=mix.map(c=>c===' '?'␣':c).join(' · ');
   }
   const hint=choice?T('Choose the meaning','알맞은 뜻을 골라 주세요'):meaning?T('Write the English word','영어 단어를 써 주세요'):T('Unscramble the letters','글자를 조합해 단어를 써 주세요');
   const answers=choice?'<div class="answerGrid">'+q.choices.map((v,i)=>action('pick'+i,escapeText(v),'option')).join('')+'</div>':
     '<form id="spellForm"><input id="spelling" placeholder="'+T('Your answer','정답 입력')+'" aria-label="'+T('Your answer','정답 입력')+'" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false"><button class="primary">'+T('Check answer','정답 확인')+'</button></form>';
   present(T('Word quiz','단어 외우기'),'<div class="quizLine"><b>'+hint+'</b><span>'+(q.index+1)+' / '+q.list.length+'</span></div>'+
      '<progress value="'+q.index+'" max="'+q.list.length+'"></progress><h3 class="promptWord">'+escapeText(choice?word:clue)+'</h3>'+
      '<div id="answers">'+answers+action('skip',T('I don’t know','모르겠어요'),'textAction')+'</div><div id="verdict" aria-live="polite"></div>');
   if(!choice)$('#spelling').focus();
 }
 function check(value,skipped=false){
   const q=quiz;
   if(!q||q.checked)return;
   if(!value.trim()&&!skipped){toast(T('Enter an answer first.','정답을 입력해 주세요.'));return}
   q.checked=true;
   const [word,meaning]=q.list[q.index];
   const correct=!skipped&&(q.choices.length?normal(value)===normal(meaning):normal(value)===normal(word));
   if(!correct)q.missed.push([word,meaning]);
   $('.vocab progress').value=q.index+1;
   $('#answers').hidden=true;
   $('#verdict').innerHTML='<div class="feedback '+(correct?'yes':'no')+'"><b>'+ (correct?T('Correct!','정답이에요!'):T('Let’s review','다시 기억해 봐요'))+'</b><p>'+escapeText([word,meaning].filter(Boolean).join(' · '))+'</p>'+
    (correct||skipped?'':'<small>'+T('Your answer · ','내 답 · ')+escapeText(value)+'</small>')+'</div>'+
    action('next',q.index+1<q.list.length?T('Next word','다음 단어'):T('See results','결과 보기'),'primary');
   $('[data-word="next"]').focus();
 }
 function result(){
   const {missed,list}=quiz;
   present(T('Quiz results','퀴즈 결과'),thumb()+'<h3 class="promptWord">'+(list.length-missed.length)+' / '+list.length+'</h3>'+
    (missed.length?'<b>'+T('Words to review','틀린 단어')+'</b><div class="mistakes">'+missed.map(([w,m])=>'<p><b>'+escapeText(w)+'</b> '+escapeText(m)+'</p>').join('')+'</div>'+action('retry',T('Retry missed words','오답만 다시 풀기'),'primary'):'<p class="center">'+T('All correct!','전부 맞았어요!')+'</p>')+
    action('again',T('Quiz all words','전체 다시 풀기'),missed.length?'plain':'primary')+action('open',T('My vocabulary','내 단어장')));
 }
 document.addEventListener('change',e=>{
   if(e.target.id==='vocabPhoto'&&e.target.files.length){
     if($('.pairList')){collect();mode=$('#wordMode').value}
     read([...e.target.files]);
   }
 });
 document.addEventListener('submit',e=>{
   if(e.target.id==='spellForm'){e.preventDefault();check($('#spelling').value)}
 });
 document.addEventListener('click',e=>{
   const target=e.target.closest('button[data-word]');
   if(!target)return;
   const id=target.dataset.word;
   if(id.startsWith('pick'))return check(quiz.choices[Number(id.slice(4))]);
   switch(id){
     case 'open':open();break;
     case 'manual':review();$('.pair input').focus();break;
     case 'add':{
       const n=panel.querySelectorAll('.pair').length;
       $('.pairList').insertAdjacentHTML('beforeend',row([],n));
       $('.pair:last-child input').focus();
       break;
     }
     case 'remove':target.closest('.pair').remove();renumber();break;
     case 'save':commit(false);break;
     case 'clear':draft=[];if(persist())open();break;
     case 'stop':abort();review();break;
     case 'start':commit(true);break;
     case 'skip':check('',true);break;
     case 'next':if(++quiz.index===quiz.list.length)result();else ask();break;
     case 'retry':{const pool=quiz.pool;begin(quiz.missed,pool);break;}
     case 'again':begin(quiz.pool);break;
   }
 });
 document.querySelector('dialog').addEventListener('close',()=>{if(!dialog.open)abort()});
 window.addEventListener('pagehide',abort);
 return {open,card};
})();
