// The horizon follows Jam's feet. The plants keep their proportions at any width.
const meadow=document.querySelector('#meadow');
function landscape(){
 const W=meadow.clientWidth,H=meadow.clientHeight,ref=document.querySelector('.jam').getBoundingClientRect();
 const scene=document.body.dataset.scene;
 if(scene==='mouse'||scene==='cat'){
   const sub=document.body.classList.contains('subpage');
   meadow.innerHTML=(scene==='mouse'?readingRoom:caveRoom)(W,H,ref,sub);
   return;
 }
 const Y=Math.round(document.body.classList.contains('subpage')?H*.79:ref.top+ref.height*.644-meadow.getBoundingClientRect().top);
 const small=W<760||W/H<.8, s=small?Math.min(W/790,H/1490):Math.min(1.38,Math.max(.68,H/920),W/1130);
 const w=W/s,h=(H-Y)/s,sky=Y/s;
 let seed=2847;
 const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 const defs=`<defs>
 <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#fdfefe"/><stop offset=".24" stop-color="#ebf8ff"/><stop offset=".56" stop-color="#c9ebff"/><stop offset=".8" stop-color="#d3efff"/><stop offset="1" stop-color="#f5fff6"/></linearGradient>
 <linearGradient id="lawn" x2=".05" y2="1"><stop stop-color="#f1fbac"/><stop offset=".23" stop-color="#e5f6a3"/><stop offset=".65" stop-color="#e4f7d5"/><stop offset=".86" stop-color="#eaf8ed"/><stop offset="1" stop-color="#e0f6d5"/></linearGradient>
 <linearGradient id="cloud" x2="0" y2="1"><stop stop-color="white"/><stop offset=".45" stop-color="#fff"/><stop offset="1" stop-color="#ffffff66"/></linearGradient>
 <linearGradient id="tree" x2="0" y2="1"><stop stop-color="#f3fc98"/><stop offset=".45" stop-color="#e5f986"/><stop offset="1" stop-color="#9fd469"/></linearGradient>
 <linearGradient id="brush" x2="0" y2="1"><stop stop-color="#dafbaa"/><stop offset=".7" stop-color="#a3e087"/><stop offset="1" stop-color="#8ec97e"/></linearGradient>
 <linearGradient id="field" x2="0" y2="1"><stop stop-color="#c7e878"/><stop offset="1" stop-color="#b4e36e"/></linearGradient>
 <radialGradient id="sun"><stop stop-color="#ffffd5" stop-opacity=".25"/><stop offset="1" stop-color="#ffffef" stop-opacity="0"/></radialGradient>
 <filter id="haze" x="-15%" y="-20%" width="130%" height="150%"><feGaussianBlur stdDeviation="2.8"/></filter>
 <filter id="soft" x="-15%" y="-20%" width="130%" height="150%"><feGaussianBlur stdDeviation="1.15"/></filter>
 <path id="puff" d="M-145 0C-149-17-129-30-108-28C-107-47-89-57-69-52C-53-101 28-108 48-57C72-67 99-55 103-32C134-33 151-15 144 1C136 21-134 30-145 0Z" fill="url(#cloud)"/>
 <g id="tuft" fill="#9bcc5b"><ellipse rx="4" ry="10" transform="translate(-15 -7) rotate(-43)"/><ellipse rx="4" ry="11" transform="translate(1 -14) rotate(4)"/><ellipse rx="4" ry="10" transform="translate(15 -8) rotate(37)"/></g>
 <g id="bush"><path d="M-105 45Q-129 14-108-9Q-116-42-80-46C-80-73-55-90-32-82C-12-116 35-108 42-78C76-85 96-62 93-36Q123-24 111 7Q129 42 97 55L-91 62Z"/>
 <path fill="#68b773" opacity=".32" d="M-109-10Q-91-19-77-9Q-71-28-48-19Q-35-21-27-6Q-6-14 8 2Q23-17 42-10Q62-34 83-18Q89-35 97-33Q121-24 110 7Q129 42 97 55L-91 62Q-130 20-109-10Z"/></g>
 <g id="oak">
 <path fill="#89c979" d="M-120-121Q-140-80-92-71Q-83-48-51-63Q-29-42 5-60Q36-38 58-61Q93-44 109-81Q150-92 121-140L0-167Z"/>
 <path stroke="#ac9961" stroke-width="13" fill="none" stroke-linecap="round" d="M8 35Q10-50-12-99M5-26L-48-67M0-57L36-98M6-9L65-58"/><path stroke="#a59859" stroke-width="7" fill="none" stroke-linecap="round" d="M-30-52L-35-83M-41-62L-69-71M14-73L14-98M46-43L49-69"/>
 <path fill="url(#tree)" stroke="#98c957" stroke-width="5" d="M-129-107Q-152-129-128-156Q-138-191-104-196Q-104-235-68-232C-46-275 19-274 33-238Q74-256 85-217Q125-225 123-178Q158-159 137-136Q149-103 122-94Q100-69 75-86Q56-76 37-91Q21-73-5-82Q-33-68-56-90Q-91-69-105-97Q-122-92-129-107Z"/>
 <path fill="#acdc64" d="M-135-117Q-130-146-107-131Q-91-161-63-136Q-36-139-33-116Q-11-128 2-112Q27-113 34-133Q30-153 62-155Q72-176 93-162Q101-187 121-177Q152-166 136-134Q149-102 121-93Q100-69 75-86Q56-76 37-91Q21-73-5-82Q-33-68-56-90Q-91-69-105-97Q-125-93-135-117Z"/>
 <g fill="#eafa86"><circle cx="22" cy="-125" r="12"/><circle cx="7" cy="-119" r="8"/><circle cx="44" cy="-155" r="9"/><circle cx="-83" cy="-145" r="9"/></g>
 </g>
 <g id="flower">
 <path d="M0 3Q-2-9 0-34" fill="none" stroke="#92c34f" stroke-width="4.5" stroke-linecap="round"/>
 <path fill="#a4ce59" d="M-1 1Q-21-2-17-15Q-7-17-1 1M0 1Q4-17 17-17Q20-4 0 1"/>
 <g transform="translate(0 -34)" fill="currentColor">${Array.from({length:5},(_,i)=>`<ellipse rx="7.8" ry="8.8" cy="-8.2" transform="rotate(${i*72})"/>`).join('')}<ellipse fill="#ffe366" rx="6" ry="4.7"/></g></g>
 </defs>`;
 const at=(what,x,y,z=1,attrs='',zy=z)=>`<use href="#${what}" transform="translate(${x} ${y}) scale(${z} ${zy})" ${attrs}/>`;
 let out=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${defs}<rect width="100%" height="${Y+5}" fill="url(#sky)"/><g transform="translate(0 ${Y}) scale(${s})">
 <ellipse cx="${w*.5}" cy="-60" rx="${w*.48}" ry="170" fill="url(#sun)"/><g filter="url(#soft)">`;
 if(small) out+=at("puff",35,-sky*.54,1.03)+at("puff",w+86,-sky*.41,.9);
 else out+=at('puff',w*.142,-sky*.51,1.08)+at('puff',w*.807,-sky*.55,.82,'opacity=".95"')+at("puff",w*.34,-sky*.67,.52,'opacity=".8"')+at('puff',w*.99,-sky*.42,.66);
 out+='</g><g filter="url(#haze)">';
 out+=`<g transform="scale(1 ${small?1:.80})">`;for(let n=0;n<2;n++){
   for(let x=-45;x<w+145;x+=100+rand()*74){
     const d=Math.abs(x-w/2)/w;
     out+=at('bush',x,-35-130*d+rand()*46,1.5,`fill="${n?['#a1daba','#a0d7bc','#94d5ba'][Math.floor(rand()*3)]:['#acdce0','#a6d6dc','#97cfd5'][Math.floor(rand()*3)]}" opacity=".89"`,(n?.48:.95)+rand()*.56);
   }
 }
 out+='</g></g><g filter="url(#soft)">';
 for(let i=0;i<2;i++){
   out+=`<g transform="translate(${i*w} 0) scale(${i?-1:1} ${small?1:Math.min(.84,sky*.00226)})">`;
   out+=at('bush',55,i?-124:-82,1.33,'fill="url(#brush)" stroke="#85c593" stroke-width="4"');
   out+=at('bush',small?126:262,i?-40:-59,1.08,'fill="url(#brush)" stroke="#8cca81" stroke-width="4"');
   out+=at('oak',small?24:128,25,small?(i?.89:-.71):(i?1.03:-.90),'',small?(i?.89:.71):(i?1.03:.94));
   if(!small)out+=at('oak',-44,47,1.12);
   out+=at('bush',13,31,.84,'fill="url(#tree)"')+at('bush',small?157:282,16,.66,'fill="url(#brush)"');
   out+='</g>';
 }
 for(let x=-64;x<w+70;x+=77+rand()*52)out+=at('bush',x,18+rand()*25,.82,`fill="${rand()>.5?'url(#brush)':'url(#tree)'}"`,.42+rand()*.33);
 out+=`</g><path d="M-10 37 Q${w*.48} -43 ${w+10} 33V${h+10}H-10Z" fill="url(#lawn)"/>`;
 const flower=(x,y,z,c="#fff",rot=0)=>`<g transform="translate(${x} ${y}) rotate(${rot})">${at('flower',0,0,z,`color="${c}"`)}</g>`;
 const bunch=(x,y,z)=>`<ellipse cx="${x}" cy="${y}" rx="${48*z}" ry="${7*z}" fill="#accd6a" opacity=".28" filter="url(#haze)"/>`+flower(x-5*z,y,.96*z,'white',-14)+flower(x+8*z,y,.83*z,'white',18);
 out+='<g filter="url(#soft)">';
 for(let i=0;i<36;i++){
   const x=rand()*w,y=rand()*h*.73+40;
   if(Math.abs(x-w/2)<(small?233:316)||y>h-70)continue;
   out+=at('tuft',x,y,.47+rand()*.76,`opacity="${.38+rand()*.32}"`);
 }
 out+=bunch(w*.15,104,1)+bunch(w*.87,140,1.08)+bunch(w*.115,285,1.14)+at('tuft',w*.29,78,.83,'opacity=".55"')+at('tuft',w*.724,119,.97,'opacity=".7"');
 if(!small)out+=bunch(w*.275,161,.78)+bunch(w*.723,58,.7)+bunch(w*.953,230,1.2)+bunch(w*.045,188,1.24);
 out+='</g><g filter="url(#haze)">';
 const b=small?1.04:.79;
 for(let i=0;i<2;i++){
   out+=`<g transform="translate(${w*i} ${h}) scale(${i?-b:b} ${b})">`;
   out+=at('bush',-28,-152,1.48,'fill="#c6e887"')+at('bush',117,-57,1.49,'fill="url(#brush)"')+at('bush',272,-18,1.23,'fill="#cce986"');
   out+=at('bush',0,-48,1.47,'fill="url(#field)"')+at('bush',192,36,1.17,'fill="#c0e970"');
   out+=flower(137,-113,2.75,'#ffeb57',i?-17:-23)+flower(40,-73,1.58,'#fff',-10)+flower(108,8,3.25,i?'#ffec4f':'#ffbe54',-22)+flower(209,29,1.44,'white',16)+flower(278,-79,1.07,'#fff',-12)+flower(292,-76,.89,'#fff',15);
   out+='</g>';
 }
 for(let x=-60;x<w+85;x+=139)out+=at('bush',x,h+51,1.13,'fill="url(#field)"',.69+rand()*.3);
 out+=flower(w*.72,h+23,1.29,'white',-17)+flower(w*.69,h+26,.89,'white',7)+flower(w*.265,h+13,.96,'white',9);
 meadow.innerHTML=out+'</g></g></svg>';
}
new ResizeObserver(landscape).observe(meadow);
new ResizeObserver(landscape).observe(document.querySelector('.jam'));
landscape();
