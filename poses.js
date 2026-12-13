// One drawing system for the home animation, profile choices and practice screens.
const pals=(()=>{
 const button=document.querySelector('.jam'), drawing=button.querySelector('.drawing');
 const ink='#2b190e', blue='#80afbf';
 const path=(d,fill='none',extra='')=>'<path d="'+d+'" fill="'+fill+'" '+extra+'/>';
 const group=(content,transform='',cls='')=>'<g transform="'+transform+'" class="'+cls+'">'+content+'</g>';
 const dot=(x,y,rx,ry,fill,extra='')=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+fill+'" stroke="none" '+extra+'/>';
 const shape=(d,color)=>path(d,color,'stroke="none"');
 const outline=7.4,detail=5.9;
 const cheeks=dot(0,0,29,19,'#ffbec7')+path('M-18 4l5-10M-7 5l5-11M4 5l5-11M15 4l4-9');
 const openEye=dot(0,0,19.2,19.6,'#160f0b')+dot(1,-5.5,8.5,7.2,'#fff')+shape('M-8 7Q-1 11 6 6Q9 5 7 9Q1 15-8 10Q-10 8-8 7','#fff');
 const closedEye=path('M-14 1Q-4-5 13-2');
 const mouth=path('M-19 1C-18 12-1 10 0-3C0 10 16 12 19 1');
 function face(kind,x,y,angle,mood){
   const happy=['smile','cheer','laugh'].includes(mood),soft=mood==='sad';
   const brows=soft?'M-64-34l14-7M50-41l14 7':'M-66-41Q-54-47-42-44M42-44Q54-47 66-41';
   let features=group(cheeks,'translate(-91 21) rotate(10)')+group(cheeks,'translate(91 21) rotate(10)')+path(brows,'none');
   for(const side of [-1,1]){
     const expression=happy?closedEye:openEye;
     features+=group(group(expression,'',happy?'restEye':'eye'),'translate('+side*50+' 0) rotate('+(happy?side*9:0)+')');
   }
   let lips=mouth+path('M-5 20Q0 23 5 20','none');
   if(mood==='cheer'||mood==='laugh')lips=path('M-14 7C-11 17-15 40 0 41C16 41 12 17 14 7L0 2Z',mood==='laugh'?'#fff':'#ffbec7')+mouth+path('M-5 54h10','none');
   if(soft)lips=mouth+path('M-12 8l-2 4M12 8l2 4M-2 19h3','none');
   features+=group(lips,'translate(0 '+(happy?22:30)+')','mouth');
   if(soft||mood==='laugh'){
     for(const side of [-1,1]){
       features+=group(path(soft?'M-4 15Q-10 14-10 20C-10 35 5 34 5 23L5 15':'M-10 10Q-3 11-5 22C-10 51 12 45 9 29L10 17', '#d6f2ff')+(soft?'':group(path('M-4 55C-10 73 9 72 6 55','#d6f2ff'),'','drop')),'translate('+side*65+' 0) scale('+side+' 1)','tears');
     }
   }
   return '<g stroke-width="'+detail+'">'+group(features,'translate('+x+' '+y+') rotate('+angle+')')+'</g>';
 }
 // Each crown starts at (59,75) and ends at (301,75). Its two ends meet the same cheeks.
 function crown(kind){
   const rim='M59 75Q70 64 84 57M92 53C73 28 96 6 117 16Q133 23 129 39Q174 22 234 39C236 13 271 4 281 28Q288 45 274 54M283 60Q293 66 301 75';
   return shape(rim.replace('M92','L92').replace('M283','L283')+'L180 86Z','white')+path(rim);
 }
 function tail(){
   return group('<circle cx="283" cy="322" r="15.4" fill="white"/>','','tail');
 }
 // Preserve the curled silhouette and tail of the original resting drawing.
 const sit='M74 270C38 252 8 213 12 163C16 111 52 73 93 59L103 53C79 39 89 9 113 11C133 11 144 28 136 43L146 40Q211 27 266 64C273 36 306 41 313 62Q318 81 297 89L307 96C366 157 359 239 299 280C319 306 323 355 272 366Q222 380 127 366C100 364 64 355 73 330Q78 317 87 323Q69 306 82 279Z';
 const sitInk='M74 270C38 252 8 213 12 163C16 111 52 73 93 59M103 53C79 39 89 9 113 11C133 11 144 28 136 43M146 40Q211 27 266 64M266 67C271 36 306 41 313 62Q318 81 297 89M307 96C366 157 359 239 299 280C319 306 323 355 272 366Q222 380 127 366C100 364 64 355 73 330Q78 314 105 332M87 323Q69 306 82 279';

 function sitting(kind,fur){
   return shape(sit,fur)+path(sitInk)+path('M282.4 334a15.4 15.4 0 1 1-30.8 0a15.4 15.4 0 1 1 30.8 0',fur)+face(kind,152,179,11,'normal');
 }
 // Only the standing drawings have two touching toes.
 const feet='C282 335 242 347 207 349C205 372 190 384 180 369C168 384 154 371 153 349C118 347 78 335 71 303';
 const crease='M180 369Q176 361 178 350';
 const leftPaw='M77 285C79 305 63 313 53 301C44 290 49 274 60 265';
 const rightPaw='C311 274 316 290 307 301C297 313 281 305 283 285';
 const peaceHand='M-22-19C-40-48-11-62-4-33C3-63 32-51 20-21C39-12 37 13 21 22C6 34-14 31-27 18C-38 8-37-12-22-19Z';
 function pom(){
   let contour='M0-52';
   for(let i=0;i<14;i++){
     const calc=(n,r)=>[Math.sin(n*Math.PI/7)*r,-Math.cos(n*Math.PI/7)*r].map(x=>x.toFixed(2)).join(' ');
     contour+='Q'+calc(i+.3,69)+' '+calc(i+1,52);
   }
   return path(contour+'Z','#ffc0d0')+path('M-14-7Q-17-24-3-18Q1-17 2-13Q5-23 14-17Q20-13 14-6M-10 9C-10 25 11 24 9 9','none','stroke-width="5.9"');
 }
 function upright(kind,pose,fur){
   const peace=pose===1,cheer=pose===4,seated=pose===3||cheer;
   const left='M60 265C-10 218 11 123 59 75';
   const right='M301 75C349 123 370 218 300 265';
   const l=cheer?'M71 303Q70 296 70 289Q16 277 15 232':peace?'M71 303Q68 280 60 265':leftPaw;
   const r=cheer?'M345 232Q344 277 290 289Q290 296 289 303':rightPaw;
   const belly=cheer?'M289 303C319 286 337 332 298 336Q180 405 62 336C23 332 41 286 71 303':seated?'M289 303C287 316 279 327 267 335C292 348 272 378 244 358Q180 378 116 358C88 378 68 348 93 335C81 327 73 316 71 303':'M289 303'+feet;
   const fill=left+right.replace('M','L')+r.replace('M','L')+belly.replace('M','L')+l.replace('M','L')+'Z';
   let art=(cheer?'':tail())+shape(fill,fur)+path(left+right+r+belly+l+(seated?'':crease))+
    crown(kind);
   const expressions={1:[147,4,'smile'],3:[146,0,'laugh'],4:[149,0,'cheer'],5:[158,-2,'sad']};
   art+=face(kind,180,...expressions[pose]);
   if(peace)art+=group(path(peaceHand,fur)+path('M10-9C-2-9-3 10 7 10','none','stroke-width="5.9"'),'translate(57 254) rotate(-9)','peace');
   if(cheer)art+=group(group(pom(),'','pomL'),'translate(5 218)')+group(group(pom(),'','pomR'),'translate(355 218)');
   return art;
 }
 // Draw each pose in the proportions of its own reference. The view scale
 // applies uniformly to both axes. Stroke widths use the shared stage units.
 const cream='#fff1ca', pink='#ffbec7', sky='#bceaf5';
 const fine=(d,fill='none',factor=1)=>path(d,fill,'stroke-width="'+(detail*factor)+'"');
 const brush=(art,center,bottom,scale)=>({
   art:group(art,'translate(180 374) scale('+scale+') translate(-'+center+' -'+bottom+')'),scale
 });
 function blush(x,y,width,angle=0,count=4){
   const shade=dot(0,0,width*.5,width*.335,pink);
   let lines='';
   for(let i=0;i<count;i++){
     const dx=(i-(count-1)/2)*width*.19;
     const h=(i===0||i===count-1)?.078:.111;
     lines+='M'+(dx-width*.047)+' '+(h*width)+' q'+(.027*width)+' '+(-h*width)+' '+(.096*width)+' '+(-2*h*width)+' ';
   }
   return group(shade+fine(lines,'none',.9),'translate('+x+' '+y+') rotate('+angle+')');
 }
 function shine(x,y,r,tilt=0,wet=false){
   const glint=wet?'M-61-23C-45-84 31-94 58-25L68-3 41 18Q24 35 12 8Q-1-12-21 4Q-41 16-61-23Z':'M-47-25C-49-75 52-79 46-27Q35 5-3 5Q-41 4-47-25Z';
   const light=wet?'M-58 29Q-37 29-25 37Q-4 52 20 36Q73 16 55 49Q3 93-58 42Z M-66-1a9 9 0 1 0 0 18a9 9 0 1 0 0-18':'M-51 31Q-3 55 41 31Q62 22 46 45Q-2 85-51 39Z';
   return group(group(dot(0,0,100,100,'#160f0b')+shape(glint+light,'white'),'','eye'),'translate('+x+' '+y+') rotate('+tilt+') scale('+r/100+')');
 }
 function nap(){
   const tailArt=group(path('M573 361Q571 326 592 328C615 329 618 352 594 373Z','white'),'','tail');
   const silhouette='M147 302C98 329 68 388 78 460C87 541 151 574 240 581Q360 595 455 578C500 585 575 598 578 565C596 565 635 578 645 557Q651 545 627 533C664 478 638 363 530 354Q521 316 475 290C494 227 436 211 418 260C369 228 263 225 205 260C198 216 119 235 160 291Z';
   const line=silhouette.replace('C198 216 119 235 160 291Z','C197 214 120 236 160 291M205 260L206 268M418 260L417 269M475 290L470 295M530 354L536 378M578 565Q573 546 549 548');
   const features=blush(154,470,78,6)+blush(414,478,86,8)+shine(214,438,28,-7)+shine(355,442,28,8)+fine('M201 379Q218 374 232 376M335 380Q351 380 365 384M257 493C261 504 282 505 285 484C285 504 307 510 313 497M280 519L294 522');
   return brush(tailArt+shape(silhouette,'white')+path(line)+features,375,587,.575);
 }
 function cheerCat(){
   const fur='white';
   const tailArt=path('M388 571Q403 584 389 621C381 650 431 657 435 604Q435 581 428 563Z',blue);
   const line='M180 320Q196 220 274 190L278 181C285 148 308 101 327 107Q343 105 381 154Q408 153 432 167Q471 136 502 134C523 132 533 180 535 223L540 248Q567 278 573 320L522 444Q517 458 501 465L501 480Q486 546 423 570Q406 578 391 576C366 614 326 598 344 572Q267 557 224 513C182 505 175 461 220 480L228 442L221 432Q181 425 169 402Z';
   const cap='M251 200L274 190L278 181C285 148 308 101 327 107Q343 105 381 154Q408 153 432 167Q471 136 502 134C523 132 533 180 535 223L540 248C502 274 401 251 382 204Q345 242 251 200Z';
   const edge=line.replace('L278 181','M278 181').replace('L540 248','M540 248').replace('L501 480','M501 480').replace('L221 432','M221 432').replace('Z','');
   const head=shape(line,fur)+shape(cap,blue)+path(edge+'M251 200C295 227 353 234 382 204C401 251 502 274 540 248M381 154L368 156M344 572Q354 563 366 562');
   const features=blush(241,322,72,14)+blush(470,372,75,17)+shine(302,304,22,-8)+shine(413,326,22,14)+fine('M317 248l5 1M408 268l5 1M338 357C342 371 334 388 347 391C359 395 363 377 366 360L349 353Z',pink)+fine('M328 346Q333 369 347 346Q350 368 369 357M349 356l1 11M343 406Q348 414 354 406');
   const left=path('M112 349L98 343 105 318Q112 315 124 323Q115 305 143 306L147 320 153 301Q170 300 179 309L175 327Q193 296 211 323L204 338Q238 337 224 371L214 374Q237 383 217 405L206 406Q220 431 191 428Q189 441 169 439L166 430Q147 445 142 432L142 424Q130 440 112 421L116 408Q107 416 94 396L104 382Q84 386 88 355L101 348Z',sky)+fine('M145 370l-1-15Q164 348 164 367Q186 350 181 378M150 389C141 410 169 414 169 399M123 322l5 11M147 320l1 11M166 430l1-7');
   const right=path('M518 343L504 320 531 310 539 326 551 299 575 309 571 330Q599 300 613 335L607 351 616 339 633 358 625 368 633 366 639 385 621 403 616 425 596 433 592 427 596 446 569 457 560 446 555 456Q530 461 522 452L523 439 501 438 500 414 485 418 474 381 493 374 481 369 485 340Q500 332 518 343Z',sky)+fine('M554 363L537 362 535 385 550 384 541 394 546 412 558 405M577 377L588 375 595 393 584 395M500 414L492 436M523 439l2-8M621 403l-6-3');
   return brush(tailArt+head+features+group(left,'','pomL')+group(right,'','pomR'),360,642,.673);
 }
 // Interpolate compatible curves with fixed contact points and a constant pen.
 function fluid(curves,fill,duration,weight=outline){
   const anim=reduce.matches?'':'<animate attributeName="d" dur="'+duration+'s" repeatCount="indefinite" calcMode="spline" keySplines="'+Array(curves.length-1).fill('.42 0 .58 1').join(';')+'" values="'+curves.join(';')+'"/>';
   return '<path d="'+curves[0]+'" fill="'+fill+'" stroke-width="'+weight+'">'+anim+'</path>';
 }
 function startledCat(){
   const tailArt=path('M476 596C497 608 523 587 540 592C555 595 556 618 539 625Q484 641 458 622Z',blue);
   const outline='M140 235C137 205 136 155 149 155Q171 154 220 202C254 187 333 178 361 200Q397 151 428 133C444 136 460 193 463 231L472 248C558 307 568 417 519 486C535 495 559 514 557 531C555 549 537 556 523 546Q514 540 512 531L502 532Q482 617 418 654C414 675 414 697 395 693Q381 691 387 659Q344 660 317 653L213 625C176 603 181 565 165 530C158 553 146 561 132 555C112 546 119 515 139 495C52 459 60 314 131 259Z';
   const cap='M131 259L140 235C137 205 136 155 149 155Q171 154 220 202C254 187 333 178 361 200Q397 151 428 133C444 136 460 193 463 231L472 248C442 299 333 290 283 237C249 286 168 290 131 259Z';
   const head=shape(outline,'white')+shape(cap,blue)+path(outline.replace('L472','M472').replace('L502','M502').replace('L213','M213').slice(0,-1)+'M131 259C168 290 249 286 283 237C333 290 442 299 472 248M519 486l-14 19');
   const cheeks=blush(158,422,91,13)+blush(425,424,86,8);
   const features=cheeks+shine(217,382,28,-10)+shine(361,378,29,11)+fine('M211 325l8-3M337 320l9 3M258 421Q264 450 289 421Q313 448 325 426M307 469q8 4 16-1');
   const flow=(a,b)=>'M273 437Q'+(246+a)+' 484 '+(232+b)+' 574Q'+(226+b)+' 613 227 667C205 662 191 678 217 692C191 704 219 720 244 710Q254 743 289 705Q300 715 306 697C'+(288+b)+' 652 '+(297+a)+' 532 315 437';
   const stream=fluid([flow(0,0),flow(-9,5),flow(4,-9),flow(0,0)],'#fff8e5',1.05)+
    group(fine('M273 496q-6 19-8 33M278 532l-3 16','none',.55),'','rush')+
    group(path('M148 676Q156 650 169 670Q163 693 148 676Z','#fff8e5'),'','splashL')+
    group(path('M338 702Q333 682 349 694Q358 709 338 702Z','#fff8e5'),'','splashR');
   return brush(tailArt+head+stream+features,319,725,.61);
 }
 function proudCat(){
   const tailArt=path('M558 681C584 691 625 680 640 696C661 724 640 758 585 749Q550 745 526 715Z',blue);
   const arms=path('M99 516Q62 581 132 598L152 530ZM610 528Q671 583 589 623L577 555Z','white');
   const body='M127 536C-17 484-6 240 141 151Q168 38 194 22C214 19 258 70 285 100Q360 84 462 109Q540 27 558 31C578 36 604 116 612 162L630 180C774 317 702 509 598 544L595 576C592 685 502 760 407 772C405 809 397 834 363 815C337 833 319 813 313 772C189 752 134 658 128 572Z';
   const cap='M108 180L141 151Q168 38 194 22C214 19 258 70 285 100Q360 84 462 109Q540 27 558 31C578 36 604 116 612 162L630 190C540 240 416 214 359 136C278 213 180 215 108 180Z';
   const face=shape(body,'white')+shape(cap,blue)+path(body.slice(0,-1).replace('L630','M630').replace('L595','M595')+'M108 180C180 215 278 213 359 136C416 214 540 240 630 190M363 815Q360 794 362 770');
   const features=blush(177,362,117,-8)+blush(519,375,115,7)+shine(245,306,39,-3)+shine(452,307,39,3)+fine('M256 247l8 1M422 250l8 3M298 358C290 390 346 391 344 357C346 390 402 391 398 361M331 401Q348 411 364 403');
   return brush(tailArt+arms+face+features,367,822,.451);
 }
 // A white cotton tail sits under the body. Only the outer arc is inked.
 function cotton(x,y,r,angle){
   const tufts=Array.from({length:6},(_,i)=>group(fine('M'+(r*.81)+' 0L'+(r*1.11)+' 0','none',.94),'rotate('+(i*30-75)+')')).join('');
   return group(group(dot(0,0,r,r,'#fff')+tufts,'','puff'),'translate('+x+' '+y+') rotate('+angle+')');
 }
 function tearRabbit(){
   const body='M210 483C157 453 161 319 241 263Q288 224 350 227C339 183 390 91 422 90Q444 90 421 146C453 94 474 84 482 114C492 140 451 193 436 237L457 249C579 284 592 449 510 518Q519 540 504 554C510 596 488 618 448 632C417 661 383 654 395 625Q337 631 270 614C265 640 186 629 230 573L229 534Q203 535 216 499Z';
   const ears=shape('M350 229Q338 181 410 102Q384 164 372 225Q367 241 350 229M388 235Q416 145 457 108C457 145 422 201 416 230Q410 249 388 235',pink);
   const contour=shape(body,cream)+ears+path(body.slice(0,-1).replace('L457','M457')+'M421 146Q401 182 388 236M381 236h14M229 534C254 536 268 491 237 504M270 614Q265 597 248 605M395 625Q406 617 418 615');
   const features=blush(247,385,77,8,3)+blush(455,409,73,13)+shine(292,357,23,2,true)+shine(411,369,24,9,true)+fine('M246 310C251 286 289 250 313 266M409 276C431 263 493 301 483 362')+
    fine('M331 409C332 434 332 450 346 449Q359 448 362 410L345 403Z',pink)+fine('M319 400Q335 422 346 394Q354 420 367 403M345 403l1 15M333 467q6 8 15 2')+
    fine('M277 384Q272 399 284 399Q294 400 294 388L302 385M397 395C416 406 403 422 404 438C405 457 423 452 420 432Q416 409 432 400','#e4f6ff');
   const bottle=path('M443 509L445 476Q456 474 462 481L459 510Z','white')+path('M417 546C417 512 425 504 447 505C473 505 477 522 474 547Q463 561 425 553Z','#c2eef4')+fine('M436 540Q436 519 450 524Q460 527 456 541Z','white')+path('M510 519C518 549 497 568 460 563C432 558 445 525 474 541',cream);
   const drops=group('<circle cx="411" cy="467" r="9" fill="#d8f3ff" stroke-width="4.8"/>','','tearDrop');
   return brush(cotton(511,581,46,12)+contour+features+bottle+drops,370,650,.643);
 }
 function sparkleRabbit(){
   const body='M248 890C142 837 175 611 368 593C347 519 385 415 411 417Q435 418 416 536C423 458 447 420 466 424Q482 436 457 587L478 604C599 631 674 783 554 901C581 996 517 978 529 938L528 969Q510 1022 462 1025C462 1070 414 1070 414 1028Q400 1030 386 1028C386 1070 338 1069 338 1021Q277 1006 261 950Q228 954 241 888Z';
   const ears=shape('M367 581C354 524 381 453 401 441C405 465 393 547 384 577Q374 593 367 581M416 586Q422 474 446 451C454 466 441 561 431 583Q425 596 416 586',pink);
   const head=shape(body,cream)+ears+path(body.slice(0,-1).replace('L478','M478').replace('L528','M528')+'M416 536L412 594M406 593l10 1M261 950Q276 949 270 919');
   const features=blush(270,801,84,9)+blush(527,811,83,9)+shine(332,746,36,0,true)+shine(477,755,35,4,true)+fine('M264 700Q278 617 350 625M456 633C505 617 558 692 542 726M379 797Q386 815 401 794Q406 815 424 804M390 809Q385 823 401 823');
   const light='M0-42Q1-3 28-2Q1 2 0 43Q-2 2-28 0Q-1-1 0-42Z';
   const star=(x,y,size)=>group(group(path(light,'white','stroke-width="9"'),'','shimmer'),'translate('+x+' '+y+') scale('+size+')');
   const sparkles=star(161,639,1)+star(557,563,.8)+group(shape(light,'white'),'translate(233 727) scale(.4)')+group(shape(light,'white'),'translate(567 744) scale(.45)')+fine('M106 776l28 2M118 767l3 23M604 638l12 3M607 626l2 27')+fine('M90 778h1M144 778h1M115 753h2M124 809h2M512 557h1M603 561h1M109 637h1M211 637h1M158 579h1M157 706h1','none',.72);
   return brush(cotton(516,999,38,36)+head+features+sparkles,395,1058,.562);
 }
 function spoonRabbit(){
   const body='M217 522C134 480 129 284 301 257L308 247C268 215 258 125 300 98C347 85 342 177 368 246C372 206 385 99 425 93C489 91 434 233 419 249L448 262C575 293 599 422 551 509C600 543 577 591 539 547L524 558C519 605 491 641 434 653C434 690 394 692 394 658Q371 662 350 658C350 692 310 690 310 653C276 648 238 607 236 580L235 568C209 571 194 543 217 522Z';
   const ears=shape('M282 128C303 132 293 163 315 201Q342 255 310 246C288 235 265 173 282 128M405 202C416 160 423 113 451 119Q455 159 424 233C417 248 396 239 405 202',pink);
   const head=shape(body,cream)+ears+path(body.replace('L308','M308').replace('L448','M448').replace('L524','M524').split('L235')[0]+'M359 245Q372 250 390 250M551 509l-14 18');
   const features=blush(255,453,78,6)+blush(480,455,73,7)+shine(302,423,23,-13)+shine(426,425,23,13)+fine('M239 386C233 352 273 302 303 314M413 319C468 311 495 355 505 403');
   const spoon=path('M283 526Q360 497 389 508Q357 547 287 541Z','#e2e8ee')+fine('M291 536Q349 519 373 514','none',.68)+path('M243 529C228 509 278 491 291 527L290 536C310 559 270 582 257 562C211 583 192 546 217 522Q227 526 243 529Z',cream)+path('M234 546Q247 524 259 539Q267 546 257 562M290 536Q272 531 262 542');
   // The top of the tongue shares its two endpoints with the fixed smile.
   const lick=d=>'M337 474C337 490 '+(336+d)+' 508 '+(351+d)+' 508C'+(366+d)+' 508 365 490 365 474';
   const crease=d=>'M351 471Q351 481 '+(351+d*.6)+' 490';
   const swing=[-10,10,-10];
   const tongue=fluid(swing.map(lick),pink,.86,detail)+fluid(swing.map(crease),'none',.86,detail*.76)+fine('M329 466Q337 482 351 469Q366 482 375 466');
   return brush(cotton(514,606,36,25)+head+features+spoon+tongue,368,678,.615);
 }
 function tiltRabbit(){
   const body='M271 503C164 453 184 285 312 246C257 195 217 130 249 129Q266 128 306 156C260 63 368 108 401 229L414 229C526 221 604 345 541 438L515 477C494 552 432 582 356 581C379 620 332 618 330 597C319 619 295 605 292 580Q213 572 202 506L215 444Z';
   const ears=shape('M263 137C284 140 341 199 350 241Q341 245 325 224C290 187 257 152 263 137M319 112Q369 128 397 231Q384 234 374 212Z',pink);
   const rim=body.split('L215')[0].replace('L414','M414').replace('L515','M515');
   const head=shape(body,cream)+ears+path(rim+'M306 156Q346 206 355 236L370 232M330 597Q324 574 341 580');
   const features=blush(314,427,76,-23,3)+blush(510,366,69,-17,3)+shine(351,375,21,-12)+shine(451,346,20,-4)+fine('M275 381C263 331 305 284 327 277M423 254Q478 248 510 307M395 403Q403 419 416 390Q429 410 437 386M425 400Q445 413 421 422');
   const arms=path('M215 444Q181 467 209 488C178 484 202 530 226 499M517 497C564 490 557 445 538 427C524 405 511 423 519 433C505 438 503 460 521 464',cream);
   return brush(cotton(198,464,38,172)+head+features+arms,368,610,.716);
 }
 // Matching walking portraits share a pose, strap, and coin symbols.
 function portrait(kind){
   const cat=kind==='cat',rabbit=kind==='bunny',fur=rabbit?cream:'white';
   const back=cat?path('M40 101C83 121 97 93 78 84L48 81Z',blue):'';
   const ears=cat?'M-70-51C-65-73-61-91-52-85Q-43-83-24-68Q1-74 23-67C38-78 49-92 55-82Q61-70 62-51L71-42':
     rabbit?'M-70-37Q-53-56-24-59C-31-84-25-127-13-127C-3-127-4-103-2-63Q-2-127 11-127C25-128 25-86 20-60Q49-60 70-36':
     'M-69-41L-56-50C-75-73-43-87-39-62Q-3-78 33-62C39-89 67-78 53-56Q65-51 72-42';
   const line='M-76 54Q-105 16 '+(cat?'-68-42L':'')+ears.slice(1)+'Q110 3 76 54C97 60 96 71 70 68Q65 101 25 106Q4 113-7 113C-5 138-21 127-26 113Q-57 106-66 73L-70 65C-96 70-94 56-76 54Z';
   const cap=cat?shape(ears+'C45-28 14-33 0-51Q-24-24-69-41Z',blue)+path('M-69-41Q-24-24 0-51C14-33 45-28 71-42'):
     rabbit?shape('M-19-61Q-25-102-14-122Q-10-113-12-62ZM11-62Q8-114 13-121Q21-105 17-62Z',pink)+path('M-5-63h8'):'';
   const body=back+shape(line,fur)+cap+path(line.replace('L-70 65','M-70 65').replace('L-56-50','M-56-50').replace('L71-42','M71-42'))+path('M21 108C5 103 15 82 26 96',fur);
   const blushArt=[-1,1].map(sign=>group(dot(0,0,16,12,pink)+path('M-9 3l3-7M-1 4l3-8M7 4l3-7','none','stroke-width="3.4"'),'translate('+sign*51+' 18)')).join('');
   const brows=rabbit?'M-54-15Q-54-43-28-45M24-44Q47-44 53-15':cat?'M-30-25h2M28-25h2':'M-36-23l13-2M21-25l13 2';
   const features=blushArt+shine(-28,0,11)+shine(28,0,11)+path(brows+'M-12 18Q-8 26 0 15Q4 26 12 18'+(rabbit?'M-4 22Q-3 29 2 29':'M-4 32Q0 34 4 32'),'none','stroke-width="4.1"');
   const strap=path('M-63 58Q-21 85 49 85','none','stroke-width="10"')+path('M-63 58Q-21 85 49 85','none','stroke="white" stroke-width="3.2"');
   const bag='<use href="#coin-'+kind+'" x="34" y="64" width="48" height="48"/>';
   return '<svg viewBox="-102 -138 204 276" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><g stroke="'+ink+'" stroke-width="5.3" stroke-linejoin="round" stroke-linecap="round">'+body+features+strap+bag+'</g></svg>';
 }
 const names={cat:['Cat','고양이'],mouse:['White mouse','하얀 쥐'],bunny:['Rabbit','토끼']};
 const sets={
   mouse:[
    [()=>sitting('mouse','white'),'Head tilt','갸우뚱'],
    [()=>upright('mouse',1,'white'),'Smiling peace sign','미소 지으며 브이'],
    [nap,'Lying down','배 깔고 눕기'],
    [()=>upright('mouse',3,'white'),'Tears of joy','기쁨의 눈물'],
    [()=>upright('mouse',4,'white'),'Cheering','폼폼 응원'],
    [()=>upright('mouse',5,'white'),'Teary eyes','울먹울먹']
   ],
   cat:[[cheerCat,'Blue pom-poms','파란 폼폼 응원'],[startledCat,'Surprise','깜짝 놀라기'],[proudCat,'Proud smile','뿌듯한 미소']],
   bunny:[[tearRabbit,'Happy tears','기쁨의 눈물'],[sparkleRabbit,'Sparkling eyes','반짝이는 눈'],[spoonRabbit,'A little taste','한입 맛보기'],[tiltRabbit,'Head tilt','갸우뚱']]
 };
 function svg(kind,pose=0,small=false){
   if(small)return portrait(kind);
   const poseArt=sets[kind][pose][0]();
   const {art,scale=1}=typeof poseArt==='string'?{art:poseArt}:poseArt;
   const body=('<g fill="none" stroke="'+ink+'" stroke-width="'+outline+'" stroke-linecap="round" stroke-linejoin="round">'+art+'</g>').replace(/stroke-width="([\d.]+)"/g,(_,width)=>'stroke-width="'+(Number(width)/scale).toFixed(4)+'"');
   return '<svg aria-hidden="true" viewBox="0 0 360 386" xmlns="http://www.w3.org/2000/svg">'+group(body,'','motion')+'</svg>';
 }
 let current=0,switched=0;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 function move(element,frames,duration,extra={},origin='50% 50%'){
   if(!element||reduce.matches)return;
   element.style.transformOrigin=origin;
   element.style.transformBox='fill-box';
   return element.animate(frames,{duration,easing:'ease-in-out',...extra});
 }
 function render(tapped=false){
   const i=current;
   const flat=data.character==='mouse'&&i===2;
   button.dataset.character=data.character;
   if(document.body.dataset.scene!==data.character){
     document.body.dataset.scene=data.character;
     landscape();
   }
   button.classList.toggle('flat',flat);
   drawing.getAnimations({subtree:true}).forEach(a=>a.cancel());
   drawing.innerHTML=svg(data.character,i);
   const node=cls=>drawing.querySelector('.'+cls);
   if(tapped){
     document.querySelector('#poseTitle').textContent=sets[data.character][i][document.documentElement.lang==='ko'?2:1];
     const angles=[3,-5,4,2,3,1];
     move(drawing,[{transform:'translateY(6px)'},{transform:'translateY('+ (flat?'-3%':'-6%')+') rotate('+angles[i]+'deg)',offset:.35},{transform:'translateY(0)',offset:.72},{transform:'translateY(-1.3%)',offset:.87},{transform:'none'}],480,{},'50% 97%');
   }
   const bunny=data.character==='bunny';
   const loop={iterations:Infinity};
   const sway=(frames,duration)=>move(node('motion'),frames.map(transform=>({transform})),duration,loop,'50% 97%');
   if(bunny&&i===0){
     sway(['none','translateY(-1.3%) rotate(1deg)','none','translateY(-.8%)','none'],1900);
     move(node('tearDrop'),[{opacity:0,translate:'0 -10px'},{opacity:1,offset:.35},{opacity:0,translate:'-4px 28px',offset:.76},{opacity:0}],1540,loop);
   }else if(bunny&&i===1){
     sway(['none','translateY(-4%)','none','translateY(-1.6%)','none','none','none'],2250);
   }else if(bunny&&i===3){
     sway(['none','rotate(-5deg)','rotate(2deg)','none','none'],2820);
     move(node('puff'),[{translate:'0 0'},{translate:'7px -7px'},{translate:'0 0'}],390,loop);
   }else if(data.character==='cat'&&i===1){
     sway(['none','rotate(1deg)','rotate(-.8deg)','none','none'],1050);
     move(node('rush'),[{translate:'10px -32px',opacity:0},{opacity:1,offset:.35},{translate:'-7px 81px',opacity:0}],560,loop);
     for(const dir of [-1,1])move(node(dir<0?'splashL':'splashR'),[
       {opacity:0,translate:(dir*-40)+'px 16px'},{opacity:1,translate:'0 -18px',offset:.47},
       {opacity:0,translate:(dir*24)+'px 20px'}],690,{...loop,delay:dir*155});
   }else sway(['none','translateY(-.85%) rotate(-.55deg)','none'],3600);
   drawing.querySelectorAll('.eye').forEach(e=>move(e,[{transform:'none'},{transform:'none',offset:.964},{transform:'scaleY(.09)',offset:.98},{transform:'none',offset:.997},{transform:'none'}],flat?3500:5100,{iterations:Infinity,easing:'linear'}));
   move(node('peace'),[{rotate:'0deg'},{rotate:'14deg'},{rotate:'-6deg'},{rotate:'0deg'}],590,{iterations:3},'50% 90%');
   for(const cls of ['pomL','pomR'])move(node(cls),[{translate:'0 0',rotate:'0deg'},{translate:'0 -16%',rotate:cls==='pomL'?'20deg':'-20deg'},{translate:'0 0',rotate:'0deg'}],520,{iterations:5,delay:cls==='pomR'?120:0});
   drawing.querySelectorAll('.drop').forEach(e=>move(e,[{transform:'translateY(-9px)',opacity:0},{opacity:1,offset:.3},{transform:'translateY(19px)',opacity:0}],1060,{iterations:Infinity}));

   drawing.querySelectorAll('.shimmer').forEach((e,n)=>move(e,[{opacity:.32,scale:.76},{opacity:1,scale:1.1,rotate:'10deg'},{opacity:.32,scale:.76}],1200,{...loop,delay:n*480}));
   if(flat)move(node('tail'),[{translate:'0 0'},{translate:'-4px -4px'},{translate:'4px 1px'},{translate:'0 0'}],620,{iterations:4});
   if(i===5)move(node('mouth'),[{translate:'0 0'},{translate:'-2px 1px'},{translate:'2px 0'},{translate:'0 0'}],260,{iterations:6});
 }
 button.addEventListener('click',()=>{
   const now=performance.now();
   if(switched&&now-switched<135)return;
   switched=now;current=(current+1)%sets[data.character].length;render(true);
 });
 reduce.addEventListener('change',()=>render());
 function update(){
   if(button.dataset.character===data.character)return;
   current=0;
   document.querySelector('#poseTitle').textContent='';
   render();
 }
 update();
 return {update,svg,names,portrait};
})();
