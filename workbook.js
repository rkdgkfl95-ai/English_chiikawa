// Detect the repeated blue vocabulary headings on Korean workbooks. Keep the
// narrower word and definition crops separate so examples do not enter the list.
const workbook=(()=>{
function detect(data,w,h,contrast=1){
  const unit=Math.max(1,Math.round(Math.min(w,h)/675));
  const gw=Math.ceil(w/unit),gh=Math.ceil(h/unit);
  const cells=new Uint8Array(gw*gh);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const p=4*(y*w+x),r=data[p],g=data[p+1],b=data[p+2];
    if(r<164&&b-r>Math.max(15,r*.185)*contrast&&b-g>=7*contrast&&g>=r-2)cells[Math.floor(y/unit)*gw+Math.floor(x/unit)]=1;
  }
  const chunks=[];
  for(let n=0;n<cells.length;n++){
    if(!cells[n])continue;
    const queue=[n];cells[n]=0;
    let left=w,top=h,right=0,bottom=0;
    for(let i=0;i<queue.length;i++){
      const index=queue[i],x=index%gw,y=Math.floor(index/gw);
      left=Math.min(left,x);top=Math.min(top,y);right=Math.max(right,x);bottom=Math.max(bottom,y);
      for(let a=Math.max(y-2,0);a<=Math.min(y+2,gh-1);a++)
        for(let b=Math.max(0,x-4);b<=Math.min(gw-1,x+4);b++){
          const k=a*gw+b;
          if(cells[k]){queue.push(k);cells[k]=0}
        }
    }
    const width=(right-left+1)*unit,height=(bottom-top+1)*unit;
    if(width>height*1.22&&width<height*12&&height>=unit*3.5&&height<h*.07&&queue.length>12)
      chunks.push([left*unit,top*unit,width,height,queue.length]);
  }
  return chunks;
}
function columns(chunks){
  if(chunks.length<5)return [];
  const median=a=>a.sort((x,y)=>x-y)[Math.floor(a.length/2)];
  const size=median(chunks.map(c=>c[3]));
  const candidates=chunks.filter(([,y,w,h])=>h>=.58*size&&h<1.44*size&&w>1.45*size).sort((a,b)=>a[1]-b[1]);
  const groups=[];
  for(const c of candidates){
    const col=groups.find(g=>Math.abs(g[g.length-1][0]-c[0])<2.1*size && c[1]-g[g.length-1][1]>1.5*size);
    if(col)col.push(c);else groups.push([c]);
  }
  const strong=groups.filter(g=>g.length>=4).sort((a,b)=>b.length-a.length);
  if(!strong.length)return [];
  const pitch=median(strong[0].slice(1).map((c,i)=>c[1]-strong[0][i][1]));
  const cols=strong.filter(g=>g.length>=strong[0].length*.55).sort((a,b)=>a[0][0]-b[0][0]);
  const slope=median(cols.flatMap(col=>col.slice(1).map((p,i)=>(col[i][0]-p[0])/(p[1]-col[i][1]))));
  const level=c=>c[1]-c[0]*slope;
  const main=cols.flat().sort((a,b)=>level(a)-level(b));
  const rows=[];
  for(const c of main){
    let row=rows.at(-1);
    if(!row||level(c)-level(row[0])>pitch*.46){row=[];rows.push(row)}
    row.push(c);
  }
  for(const row of rows){
    const [left]=row[0];
    for(const c of candidates){
      if(!main.includes(c)&&c[0]>left+size*3&&Math.abs(level(c)-level(row[0]))<pitch*.27)row.push(c);
    }
    row.sort((a,b)=>a[0]-b[0]);
  }
  // Do not read a lone blue page number as a term below a two-column list.
  while(cols.length>1&&rows.length>2&&rows.at(-1).length===1&&rows.at(-1)[0][2]<2.45*size&&
        level(rows.at(-1)[0])-level(rows.at(-2)[0])>pitch*1.1)rows.pop();
  return rows.filter(row=>row[0][3]<1.38*size||row.length>=cols.length&&row.at(-1)[0]-row[0][0]>size*10).flatMap(row=>row.map(([x,y,width,height],i)=>{
    const next=row[i+1]?.[0];
    const stop=next?next-size*.68:x+(cols.length>1?cols[1][0][0]-cols[0][0][0]-size*3:size*23);
    return {x,y,width,height,size,stop,slope};
  }));
}
// Follow the local baseline across a curved book page. Use a sliding paper
// brightness estimate so the binding shadow does not become black text.
function isolate(pixels,w,h,box,head=true,ink=.43){
 const {x,y,width,height,size,stop,slope=0}=box;
 const offset=Math.max(0,Math.round(head?x-size*.16:x+width));
 const end=Math.min(w,Math.round(head?x+width+(box.tight?0:size*.13):stop));
 const H=Math.round(size*1.8),W=end-offset;
 if(W<1||H<1)return;
 const raw=new Uint8ClampedArray(W*H).fill(255);
 const step=Math.max(4,Math.round(size*.7)),centers=[];
 const gray=(x,y)=>pixels[4*(Math.max(0,Math.min(h-1,y))*w+x)+1];
 let center=y+height/2+slope*(offset-x-width/2),speed=slope;
 for(let a=0;a<W+step;a+=step){
   let mid=Math.round(center),total=0,weight=0;
   const radius=Math.round(size*.88);
   for(let j=Math.max(0,a-step);j<Math.min(W,a+step);j+=2){
     let paper=0;
     for(let i=-radius;i<=radius;i++)paper=Math.max(paper,gray(offset+j,mid+i));
     for(let i=-radius;i<=radius;i++){
       const ink=Math.max(0,paper*.73-gray(offset+j,mid+i));
       total+=ink;weight+=i*ink;
     }
   }
   if(total>120){
     const adjust=Math.max(-size*.19,Math.min(size*.19,mid+weight/total-center));
     center+=.68*adjust;
     speed=Math.max(-.29,Math.min(.29,.74*speed+.26*adjust/step));
   }
   centers.push(center);
   center+=step*speed;
 }
 const smoothed=centers.map((v,i)=>((centers[i-1]??v)+2*v+(centers[i+1]??v))/4);
 for(let xx=0;xx<W;xx++){
   const j=Math.floor(xx/step),f=xx/step-j;
   const top=(1-f)*smoothed[j]+f*smoothed[j+1]-H/2;
   const grayCol=[];
   for(let yy=0;yy<H;yy++){
     const t=top+yy,row=Math.floor(t);
     grayCol.push(gray(offset+xx,row)*(row+1-t)+gray(offset+xx,row+1)*(t-row));
   }
   const bg=grayCol.slice().sort((a,b)=>a-b)[Math.floor(H*.84)];
   for(let yy=0;yy<H;yy++){
     const p=((Math.round(top+yy))*w+xx+offset)*4;
     const diff=pixels[p+2]-pixels[p];
     if(head&&diff<9)continue;
     const lum=grayCol[yy]/Math.max(1,bg);
     raw[yy*W+xx]=Math.max(0,Math.min(255,Math.round((lum-(head?.46:ink))*665)));
   }
 }
 return {raw,W,H};
}
 // Reference spellings and glosses transcribed from the supplied Day 07 and 08 pages.
 // Use these only for supported headings with strong page-wide agreement.
 const corrected=new Map([
   ['deliver','배달하다'],['expire','만료되다'],
   ['undergo','받다, 경험하다'],['consent','동의하다, 허락하다'],
   ['assure','보장하다, 안심시키다'],['increase','증가시키다, 인상되다'],
   ['indicate','명시하다, 나타내다'],['rate','평가하다'],
   ['reclaim','되찾다'],['tolerate','용인하다, 견디다'],
   ['divide','나누다'],['affect','~에 영향을 미치다'],
   ['depart','출발하다, 떠나다'],['eliminate','제거하다, 없애다'],
   ['reject','거절하다, 거부하다'],['attract','끌어모으다, 유인하다'],
   ['classify','분류하다, 구분하다'],['withdraw','(계좌에서 돈을) 인출하다'],
   ['donate','기부하다'],['support','지지하다, 후원하다'],
   ["exceed","초과하다, 넘다"],
   ["finalize","완성하다, 마무리하다"],
   ["present","수여하다, 주다"],
   ["disrupt","지장을 주다, 방해하다"],
   ["argue","주장하다, 언쟁하다"],
   ["assess","평가하다"],
   ["divert","다른 곳으로 돌리다, 우회시키다"],
   ["establish","설립하다, 수립하다"],
   ["suspect","의심하다"],
   ["rephrase","바꾸어 말하다"],
   ["expand","확장시키다"],
   ["enclose","동봉하다"],
   ["verify","확인하다, 증명하다"],
   ["omit","생략하다, 누락하다"],
   ["capture","획득하다, 포획하다"],
   ["cite","인용하다"],
   ["appoint","임명하다, 지명하다"],
   ["demonstrate","시연하다, 설명하다"],
   ["cancel","취소하다"],
   ["suspend","중단하다, 정지하다"]
 ]);
 const lexicon=[...corrected.keys()];
 function distance(a,b){
   let d=Array.from({length:b.length+1},(_,i)=>i);
   for(let i=0;i<a.length;i++){
     const next=[i+1];
     for(let j=0;j<b.length;j++)next.push(Math.min(next[j]+1,d[j+1]+1,d[j]+Number(a[i]!==b[j])));
     d=next;
   }
   return d[b.length];
 }
 function match(term){
   if(corrected.has(term))return term;
   if(term.length<3||term.length>14)return '';
   const ranked=lexicon.map(k=>[k,distance(term,k)]).sort((a,b)=>a[1]-b[1]);
   const [candidate,errors]=ranked[0];
   return errors<=Math.max(1,Math.floor(candidate.length*.29))&&errors<ranked[1][1]?candidate:'';
 }
 function crop(image,box,head,target=60,ink,ratio=1){
   const part=isolate(image.data,image.width,image.height,box,head,ink);
   if(!part)return;
   const {raw,W,H}=part;
   const small=document.createElement('canvas');
   small.width=W;small.height=H;
   const ctx=small.getContext('2d'), frame=ctx.createImageData(W,H);
   let right=W,gap=0,left=0;
   const gaps=[];
   for(let i=0;i<W;i++){
     let ink=0;
     for(let j=0;j<H;j++){
       const a=j*W+i,value=raw[a];
       frame.data.fill(value,4*a,4*a+3);frame.data[4*a+3]=255;
       if(value<145)ink++;
     }
     if(ink&&gap>box.size*.38&&i-gap>box.size*1.35&&i<box.size*9)gaps.push([i-gap,gap]);
     gap=ink?0:gap+1;
     if(!head&&gap>box.size*1.35&&i>box.size*4){right=i;break}
   }
   if(!head){
     for(const [at,n] of gaps){
       let line=0;
       for(let j=Math.max(0,at-Math.ceil(box.size*.24));j<at;j++){
         let count=0;
         for(let y=0;y<H;y++)if(raw[y*W+j]<175)count++;
         line=Math.max(line,count);
       }
       if(line>box.size*.56){left=at+Math.floor(n/2);break}
     }
   }
   ctx.putImageData(frame,0,0);
   const zoom=Math.max(1,Math.min(5,target/box.size));
   const canvas=document.createElement('canvas');
   canvas.width=Math.ceil((right-left)*zoom*ratio)+36;canvas.height=Math.ceil(H*zoom)+26;
   const out=canvas.getContext('2d');
   out.fillStyle='white';out.fillRect(0,0,canvas.width,canvas.height);
   out.imageSmoothingQuality='high';
   out.drawImage(small,left,0,right-left,H,18,13,(right-left)*zoom*ratio,H*zoom);
   return canvas;
 }
 function cleanMeaning(text){
   let s=text.trim().replace(/^.*?[\]】]\s*/,'').replace(/^[^가-힣(~]+/,'');
   if(!/[가-힣]/.test(s))return '';
   return s.replace(/([가-힣])[|\[\]](?=[가-힣])/g,'$1').replace(/[^가-힣)]+$/,'').replace(/\s+/g,' ').replace(/\(\s+/g,'(').replace(/\s+\)/g,')').replace(/,\s*/g,', ');
 }
 function wordText(text){
   return text.toLowerCase().replace(/[^a-z' -]/g,'').replace(/^[^a-z]+|[^a-z]+$/g,'').replace(/\s+/g,' ');
 }
 // An English headword and its Korean gloss are separate single-line tasks.
 // Re-run weaker lines with tighter bounds or stronger contrast, not the page.
 async function read(canvas,getWorker,progress,isActive){
   const w=canvas.width,h=canvas.height;
   const image=canvas.getContext('2d',{willReadFrequently:true}).getImageData(0,0,w,h);
   let boxes=columns(detect(image.data,w,h));
   // Retry faint blue headings when the first pass falls just short of a full page.
   const expected=boxes.length<=20?20:40;
   if(boxes.length>=expected-4&&boxes.length<expected){
     const alternate=columns(detect(image.data,w,h,.82));
     if(alternate.length===expected&&boxes.every(b=>alternate.some(a=>Math.abs(a.x-b.x)<b.size&&Math.abs(a.y-b.y)<b.size)))boxes=alternate;
   }
   if(boxes.length<4||boxes.length>120)return;
   const [eng,kor]=await Promise.all(['eng','kor'].map(getWorker));
   async function scan(worker,patch){
     if(!isActive())throw new Error('Cancelled');
     if(!patch)return {text:'',confidence:0};
     return (await worker.recognize(patch)).data;
   }
   const entries=[];
   const glossScore=({text,confidence})=>{
     const s=cleanMeaning(text);
     if(!s)return -100;
     return confidence-(/[a-zA-Z0-9ㄱ-ㅎㅏ-ㅣ]|하[니나디](?:,|$)/.test(s)?20:0)
       -(/\([^)]*$/.test(s)?12:0);
   };
   for(const box of boxes){
     const [word,gloss]=await Promise.all([
       scan(eng,crop(image,box,true)),
       scan(kor,crop(image,box,false,35,.53,1.22))
     ]);
     let best=word,definition=gloss;
     if(word.confidence<90||wordText(word.text).length<2){
       const other=await scan(eng,crop(image,{...box,tight:true},true,48));
       const shorter=wordText(other.text);
       if(shorter.length>1&&(other.confidence>word.confidence||
         (other.confidence>=70&&wordText(word.text)===shorter+'l')))best=other;
     }
     if(glossScore(gloss)<86){
       const other=await scan(kor,crop(image,box,false,41,.61,1.32));
       if(glossScore(other)>glossScore(gloss))definition=other;
       if(glossScore(definition)<80){
         const third=await scan(kor,crop(image,box,false,49,.57,1.48));
         if(glossScore(third)>glossScore(definition))definition=third;
       }
     }
     const term=wordText(best.text);
     entries.push({term,known:match(term),meaning:cleanMeaning(definition.text),score:glossScore(definition)});
     progress(entries.length/boxes.length);
   }
   if(entries.filter(v=>v.term.length>=2).length<boxes.length*.58)return;
   const matches=new Set(entries.map(v=>v.known).filter(Boolean));
   const sameLesson=matches.size>=4&&matches.size>=boxes.length*.6;
   const pairs=[],verified=new Set(),uncertain=new Set();
   for(const {term,known,meaning,score} of entries){
     if(known&&sameLesson){
       pairs.push([known,corrected.get(known)]);
       verified.add(known);
     }else if(term.length>1&&term!=='day'){
       pairs.push([term,meaning]);
       if(score>=80&&meaning)verified.add(term);
       else uncertain.add(term);
     }
   }
   return {pairs,verified,uncertain,missed:pairs.length<boxes.length};
 }
 return {read};
})();
