function readingRoom(W,H,ref,sub){
 const x=W/2, mobile=W<760||W/H<.8;
 const base=sub?H*.76:ref.bottom-meadow.getBoundingClientRect().top;
 const k=Math.min(W/(mobile?770:1330),H/(mobile?1460:865),1.48);
 const edge=base-(sub?70:88)*k;
 const decor=(s,X,Y,scale=1,rotate=0)=>`<g transform="translate(${X} ${Y}) scale(${scale*k}) rotate(${rotate})">${s}</g>`;
 const sketch=`<path d="M-33 0h48m-33 7h55m-45 8h23" fill="none" stroke-width="2.3"/>`;
 const stack=[['#cda8d6',-3],['#f7b1b3',3],['#cae398',-5]].map(([color,r],i)=>`<g transform="translate(0 ${-i*26}) rotate(${r})">
   <path d="M-71-18L3-38 72-30 72-5 0 15-71 5Z" fill="#fffdf5"/>
   <path d="M-70-15Q-83 0-71 6L0 15 72-5M1-8L0 15" fill="none"/>
   <path d="M-71-18Q-59-30 5-39L73-32 73-27 1-7-71-13Z" fill="${color}"/>
   <path d="M12-2l49-14M-57-3l29 3M39-3l28-8" stroke-width="2.6"/>
   </g>`).join('');
 const book=`<ellipse cx="0" cy="13" rx="92" ry="10" fill="#c3afb1" stroke="none" opacity=".5"/>
   <path fill="#bd98d8" d="M-83-45Q-55-59-2-24Q44-55 84-46L78 6Q26-3 3 24Q-29-1-79 9Z"/>
   <path fill="#fffdf3" d="M-79-51Q-46-66-2-30Q35-65 80-52L74 0Q31-7 3 18Q-27-9-72 0Z"/>
   <path d="M-2-30L3 18M-62-36Q-44-40-21-27M-58-24Q-43-26-29-19M-56-13l15 1M17-25Q35-39 60-38M18-12Q27-21 49-24" fill="none" stroke-width="3.3"/>`;
 const desk=`<path fill="none" stroke-width="13" d="M-121-37l-5 47M120-36l7 45M-91-44l-4 34M95-40l3 31"/>
   <path d="M-121-37l-5 47M120-36l7 45M-91-44l-4 34M95-40l3 31" stroke="#f4bbaf" stroke-width="5"/>
   <path d="M-156-63V-52C-150-5 145-8 155-50V-62Z" fill="#dd979d"/>
   <path d="M-92-92C-183-81-180-42-77-36C156-21 232-90 62-98Q-15-102-62-96" fill="#ffcecf"/>`;
 const plush=`<g transform="scale(.46) translate(-158 -169)" stroke="#70443e" stroke-width="8.7">
   <ellipse cx="158" cy="164" rx="109" ry="11" fill="#a8585b" stroke="none" opacity=".23"/>
   <path fill="#c38460" d="M103 76Q95 52 120 64L129 82ZM205 49Q230 35 234 68L208 72ZM247 93Q294 116 249 126Z"/>
   <path fill="#efaf85" d="M67 122C46 125 42 106 65 103Q86 82 119 63C151 23 213 35 236 67C275 121 245 167 190 160C192 181 178 181 170 163Q146 169 123 165C103 187 88 186 100 158Q79 147 67 122Z"/>
   <g transform="rotate(33 178 82)">
    <ellipse cx="178" cy="82" rx="26" ry="20" fill="#fffdfa"/>
    <path fill="#70443e" stroke="none" d="M170 67C168 60 189 59 187 67C185 76 172 76 170 67Z"/>
   </g>
   <path d="M196 54l2 2M216 83l3 2" stroke-width="8"/>
 </g>`;
 const windowArt=`<rect x="-93" y="-85" width="186" height="170" rx="8" fill="#fffdf1"/>
   <rect x="-84" y="-77" width="168" height="153" rx="4" fill="url(#pane)" stroke="none"/>
   <path d="M-83 52Q-56 16-40 31Q-10 10 12 52Q29 33 48 45Q74 25 83 36V75H-83Z" fill="#fffdf4" stroke="none"/>
   <path d="M-91-2Q-3-4 90-1M-2-81L1 81" fill="none"/><path d="M-103 83L102 82 103 93-102 95Z" fill="#f3dcc9"/>`;
 const wall=`<path d="M-12 ${edge+37*k}Q${x*.34} ${edge-7*k} ${x} ${edge}Q${1.68*x} ${edge-7*k} ${W+12} ${edge+37*k}V${H+12}H-12Z" fill="url(#floor)" stroke="#a57d7d" stroke-width="${3.5*k}" stroke-dasharray="${195*k} ${10*k} ${5*k} ${13*k} ${307*k} ${9*k} ${3*k} ${8*k}"/>`;
 const winX=W*(mobile?.136:.226),winY=Math.max((mobile?.178:.237)*H,edge-(mobile?237:191)*k);
 const winScale=mobile?.74:.91;
 const light=`<path d="M${winX-84*k*winScale} ${winY+82*k*winScale}l${176*k*winScale} 0 ${155*k} ${238*k}h${-194*k}Z" fill="#ffedbd" opacity=".23" stroke="none"/>`;
 const deskX=W*(mobile?.865:.799);
 const sideY=base+(mobile?-5:3)*k;
 const floorLines=[[.03,.22],[.21,.43],[.72,.28],[.9,.54],[.06,.76],[.32,.91],[.62,.83],[.95,.95],[.12,.95],[.8,.08],[.052,.057],[.3,.15],[.91,.16],[.59,.64]];
 const pen=`<path d="M-42 27L28-20 47-23 37-7-35 39Z" fill="#ffcb76"/><path d="M28-20l9 13 10-16Z" fill="#fbe4ce"/><path d="M-42 27l8-6 8 12-9 6Z" fill="#f9a5a0"/>`;
 return `<svg width="100%" height="100%" viewBox="0 0 ${W} ${H}" fill="none" stroke-linecap="round" stroke-linejoin="round">
 <defs>
 <linearGradient id="wall" x2="0" y2="1"><stop stop-color="#fffdfa"/><stop offset="1" stop-color="#fff1e8"/></linearGradient>
 <linearGradient id="pane" x2="0" y2="1"><stop stop-color="#ffedae"/><stop offset="1" stop-color="#fffce0"/></linearGradient>
 <linearGradient id="floor" x2=".1" y2="1"><stop stop-color="#e8e1e0"/><stop offset="1" stop-color="#f5e8e4"/></linearGradient>
 </defs>
 <rect width="${W}" height="${H}" fill="url(#wall)"/>
 ${wall}${sub?'':light}
 <g stroke="#8c6666" stroke-width="5" opacity=".82">
 ${sub?'':decor(windowArt,winX,winY,winScale,-1.5)}
 ${decor('<path d="M0 0h35M-23 10h72M-48 21h61M-29 32h36M-54 44h44M-74 56h47M-78 66h16" stroke-width="3.7"/>',W*.95,edge-195*k,.92,6)}
 ${floorLines.map(([a,b],i)=>decor(sketch,W*a,edge+(H-edge)*b,(i%3+3)*.19,i%2?-3:1)).join('')}
 </g>
 <g stroke="#664449" stroke-width="5.2">
 ${sub?'':`<ellipse cx="${x}" cy="${base-11*k}" rx="${Math.min(W*.274,ref.width*.77)}" ry="${k*44}" fill="#f6c4cb" stroke="#d3979f" stroke-width="${2.5*k}"/><ellipse cx="${x}" cy="${base-11*k}" rx="${Math.min(W*.252,ref.width*.71)}" ry="${k*36}" stroke="#fff0db" stroke-width="${3*k}" stroke-dasharray="${9*k} ${7*k}"/>`}
 ${decor(desk,deskX,sideY,mobile?.64:1.02)}
 ${decor(plush,deskX+(mobile?43:66)*k,sideY-(mobile?38:58)*k,mobile?.64:1.02)}
 ${decor(book,deskX-(mobile?37:53)*k,sideY-(mobile?32:49)*k,mobile?.42:.71,-3)}
 ${decor(stack,W*(mobile?.107:.15),base-12*k,mobile?.81:1.19)}
 ${decor(book,W*(mobile?.119:.26),base+(mobile?54:43)*k,mobile?.68:1.01,6)}
 ${!mobile?decor(pen,W*.322,base+62*k,.66,10):''}
 </g></svg>`;
}

function caveRoom(W,H,ref,sub){
 const mobile=W<760||W/H<.8;
 const base=sub?H*.76:ref.bottom-meadow.getBoundingClientRect().top;
 const k=Math.min(W/(mobile?770:1330),H/(mobile?1460:865),1.48);
 const edge=base-(sub?70:119)*k;
 const at=(art,x,y,size=1)=>`<g transform="translate(${x} ${y}) scale(${size*k})">${art}</g>`;
 const cabinet=`<ellipse cx="0" cy="0" rx="146" ry="12" fill="#34333c" opacity=".45" stroke="none"/>
  <path fill="#815e49" d="M-120-45L-117-2H-104V-41M62-42L65 4H79L78-37M119-55V-17H130V-62"/>
  <path fill="#936e56" d="M-130-143L-65-163 137-158 139-34 83-12-129-17Z"/>
  <path fill="#b68868" d="M-129-142L-62-163 136-158 81-138Z"/>
  <path fill="#76513f" d="M-129-142L82-138 83-12-128-17Z"/>
  <path fill="#986e55" d="M-119-130L69-126 70-82-120-85ZM-119-74L71-71 70-25-120-29Z"/>
  <path d="M-41-114l30 1M-42-58h30" stroke-width="7"/>
  ${['#857156','#5b7d73','#63768c','#87695c','#aa835d'].map((fill,i)=>`<g transform="translate(${-111+i*22} -146) rotate(${i===4?-16:0})"><path d="M0 0V-78L21-78V0Z" fill="${fill}"/><path d="M0-78L26-87H47L21-78Z" fill="#c1a791"/><path d="M21-78L47-87V-10L21 0Z" fill="${fill}"/><path d="M4-64H16M4-10H16" opacity=".65" stroke-width="3"/></g>`).join('')}
  <path d="M35-144L36-166 71-178 106-175V-152L73-141Z" fill="#875258"/>
  <path d="M36-166L75-164 106-175M75-164V-143" fill="none"/>
  <path d="M80-158l19-7v6l-19 7Z" fill="#e5c5ab" stroke="none"/>`;
 const desk=`<path fill="#3e3432" stroke="none" opacity=".37" d="M-149 2L60 12 178-68 22-84-112-54Z"/>
  <path fill="#dbc7b5" d="M-144-94L-54-163 153-157 154-72 52 1-142-4Z"/>
  <path fill="#f6e7cd" d="M-144-94L-54-163 153-157 51-89Z"/>
  <path d="M51-88L52 1M-29-96L51-157" fill="none"/>
  <path fill="#fff4d9" d="M-12-92L11-104 27-101 7-91 1-65-6-71-12-64-17-70-23-65Z" stroke-width="3.6"/>
  <g transform="translate(54 -128)">
   <path d="M-35 0Q-28 36-6 31Q23 37 35 0Z" fill="#a8c992"/>
   <ellipse rx="35" ry="9" fill="#e2e1b8"/>
   <path d="M-27 2Q0-6 27 2" stroke-width="6"/>
   <path d="M-10-6L28-21M-1-5L40-17" stroke-width="3"/>
  </g>
  <path fill="#e07662" d="M-43-160L-20-122-9-117-11-128-32-165Z" stroke-width="3.6"/>
  <path d="M-20-122l9-6" stroke-width="3.1"/>
  <g transform="translate(-85 -112)">
   <circle cy="-41" r="122" fill="url(#halo)" stroke="none"/>
   <ellipse cy="-1" rx="20" ry="6" fill="#ac8a59"/>
   <path d="M-17-15V-2Q0 3 17-2V-15Z" fill="#dbb86e"/>
   <path d="M-24-56Q-25-11-12-9Q0-5 13-10Q25-19 24-56Z" fill="#fffb99" stroke="#b49454"/>
   <ellipse cy="-57" rx="26" ry="7" fill="#f6d885" stroke="#87633a"/>
   <path d="M-14-60Q-15-81 0-81Q15-81 14-60M-5-59Q-5-68 0-68Q5-68 5-59" stroke="#735037" fill="none" stroke-width="4"/>
   <circle cy="-35" r="72" fill="url(#halo)" stroke="none" opacity=".64"/>
  </g>`;
 const marks=[[.023,.14],[.12,.31],[.3,.17],[.91,.41],[.775,.25],[.96,.05],[.02,.51],[.184,.66],[.832,.72],[.93,.88],[.282,.88],[.04,.92],[.73,.92],[.87,.52],[.62,.117],[.38,.084],[.075,.71],[.986,.64]];
 const horizon='M-4 411Q63 383 168 391L306 388Q450 396 513 369Q590 359 707 383Q812 396 943 391L1030 399Q1105 384 1152 392Q1278 397 1406 433';
 return `<svg width="100%" height="100%" viewBox="0 0 ${W} ${H}" fill="none" stroke-linecap="round" stroke-linejoin="round">
 <defs>
  <radialGradient id="rock" cx=".51" cy=".83" r=".64"><stop stop-color="#d3d6d9"/><stop offset=".58" stop-color="#a6acb6"/><stop offset=".92" stop-color="#616977"/><stop offset="1" stop-color="#535b68"/></radialGradient>
  <radialGradient id="ground" cx=".5" cy=".79" r=".8"><stop stop-color="#c5c9d0"/><stop offset=".7" stop-color="#b2b9c3"/><stop offset=".88" stop-color="#747d8a"/><stop offset="1" stop-color="#5d6674"/></radialGradient>
  <radialGradient id="halo"><stop stop-color="#ffffa7" stop-opacity=".98"/><stop offset=".41" stop-color="#fff59b" stop-opacity=".61"/><stop offset="1" stop-color="#ffec88" stop-opacity="0"/></radialGradient>
 </defs>
 <rect width="${W}" height="${H}" fill="url(#ground)"/>
 <g transform="scale(${W/1400} ${edge/390})" stroke="#3d343b" stroke-width="5.7">
  <path d="${horizon}V-5H-4Z" fill="url(#rock)" stroke="none"/>
  <path d="M-5 7L130 58 196 107 285-5H-5ZM410 195L492 259 616 165 650 160 590-3H498L462 45ZM981 46L1092 77 1163-6H889ZM1280 205L1373 92 1403 84V398Z" fill="#303040" opacity=".095" stroke="none"/>
  <g stroke-opacity=".78">
   <path d="M-5 309Q40 254 64 243L112 240M63 244L51 195 23 168M-5 203L22 168 29 143M-8 0L126 56 196 107Q222 72 283-6M194 106L213 161 232 183M396-6L464 45 531 24M334 251L409 194 493 258 514 335 503 373M410 194L453 96M491 259L614 166 651 160 696 184M650 160L591-5M647 157L630 87M892-5L944 58 1043 78M945 58L916 117 895 138M1165-7L1093 82M1091 107L1117 192Q1053 250 1028 294L966 315M1030 294Q1015 331 1031 397M1172 191Q1235 214 1281 201L1351 301 1346 351M1281 201L1296 163M1203-5L1312 47 1352 45M1357-4L1349 50 1371 90 1403 80M1372 90L1323 129M1149 391L1176 350 1194 341"/>
   <path d="${horizon}"/>
  </g>
  <g stroke-width="3.3" opacity=".82">
   ${[[94,141],[307,143],[327,226],[635,153],[785,78],[1006,163],[1076,79],[1186,322],[1375,114],[1359,327],[426,330],[213,323]].map(([x,y])=>`<path d="M${x} ${y}l-2-8m9 8-1-13m9 12-1-6"/>`).join('')}
  </g>
 </g>
 <g stroke="#39343c" stroke-width="3.8" opacity=".74">
 ${marks.map(([x,y],i)=>at(i%3?'<path d="M-15 2l16 1M9 7l14-1m-21 7H-6"/>':'<path d="M-38 1Q-23 4-13-4Q-3-12 8-4L17 0Q29-4 37 1"/>',W*x,edge+(H-edge)*y,.64+i%4*.09)).join('')}
 </g>
 <g stroke="#423237" stroke-width="5.5">
 ${at(cabinet,W*(mobile?.127:.154),base-(mobile?40:61)*k,mobile?.66:1.02)}
 ${at(desk,W*(mobile?.863:.813),base+(mobile?24:34)*k,mobile?.62:1.04)}
 </g></svg>`;
}
