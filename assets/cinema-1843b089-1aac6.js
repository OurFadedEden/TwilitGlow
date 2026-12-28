
'use strict';
const screenLoader=document.getElementById('prelude'),booth=document.getElementById('cinema');
const stillMotion=matchMedia('(prefers-reduced-motion: reduce)');
let signalled=false,failedToOpen=false;
const curtainStart=performance.now();
function failScreen(err){
 if(failedToOpen||!screenLoader.isConnected)return;
 failedToOpen=true;console.error(err);
 screenLoader.classList.add('failed');
 screenLoader.querySelector('.preparing').textContent='영사기를 준비하지 못했어요.';
 const retry=document.getElementById('tryAgain');retry.hidden=false;retry.onclick=()=>location.reload()
}
function showWhenPainted(){
 if(signalled||failedToOpen)return;
 signalled=true;
 // The first real render has completed. Wait for it to reach the compositor.
 const minTime=stillMotion.matches?0:680;
 const clear=()=>{
  if(failedToOpen)return;
  booth.removeAttribute('aria-busy');booth.inert=false;
  const remove=()=>screenLoader.remove();
  if(stillMotion.matches){remove();return}
  screenLoader.addEventListener('transitionend',e=>{
   if(e.target===screenLoader&&e.propertyName==='opacity')remove()
  });
  screenLoader.classList.add('vanish');setTimeout(remove,500)
 };
 requestAnimationFrame(()=>requestAnimationFrame(()=>{
  const extra=minTime-(performance.now()-curtainStart);
  if(extra>0)setTimeout(clear,extra);else clear()
 }))
}
function lightProjector(){try{openCinema()}catch(e){failScreen(e)}}
// Paint a tiny, self-contained lead-in before decoding the profile and building the 3D mesh.
// Embedded live editing exposes its bridge synchronously to the outer editor.
if(false)lightProjector();
else requestAnimationFrame(()=>requestAnimationFrame(lightProjector));
function openCinema(){
const assetPath=x=>typeof x==='string'&&/^assets\/media-[a-f0-9]{8}-[a-f0-9]{1,8}\.(?:webp|png|jpeg|gif|avif)$/.test(x);
const modest=!!(navigator.connection?.saveData||navigator.hardwareConcurrency&&navigator.hardwareConcurrency<5||navigator.deviceMemory&&navigator.deviceMemory<5);
const mobileSize=()=>innerWidth<720||matchMedia('(pointer:coarse)').matches;


const q=s=>document.querySelector(s),make=t=>document.createElement(t),keys=['info','pair','ng','list','links'];
const Vault=(()=>{
 const type='twilit-gcm-v1',utf=new TextEncoder(),steps=600000;
 function available(){return !!globalThis.crypto?.subtle}
 function pack(bytes){
  const parts=[];for(let i=0;i<bytes.length;i+=24576)parts.push(btoa(String.fromCharCode(...bytes.subarray(i,i+24576))));
  return parts.join('')
 }
 function unpack(base){
  const s=atob(base),out=new Uint8Array(s.length);
  for(let i=0;i<s.length;i++)out[i]=s.charCodeAt(i);
  return out
 }
 async function derive(pass,salt){
  if(!available()||!pass.trim())throw Error('key');
  const bytes=salt===undefined?crypto.getRandomValues(new Uint8Array(16)):unpack(salt);
  if(bytes.length!==16)throw Error('salt');
  const raw=await crypto.subtle.importKey('raw',utf.encode(pass.normalize('NFC')),'PBKDF2',false,['deriveKey']);
  const key=await crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:bytes,iterations:steps},raw,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
  return {salt:pack(bytes),key}
 }
 function associated(note){
  return utf.encode(typeof note==='string'?type+'|entryNote|'+note:type)
 }
 async function seal(value,ticket,withNote=false){
  const entryNote=withNote && typeof value.entryNote==='string'?value.entryNote:undefined;
  const iv=crypto.getRandomValues(new Uint8Array(12));
  const buf=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:associated(entryNote)},ticket.key,utf.encode(JSON.stringify(value)));
  return {locked:type,...(entryNote===undefined?{}:{entryNote}),salt:ticket.salt,iv:pack(iv),box:pack(new Uint8Array(buf))}
 }
 async function open(payload,pass){
  if(payload.locked!==type||typeof payload.box!=='string'||payload.iv?.length!==16||payload.salt?.length!==24)throw Error('format');
  const ticket=await derive(pass,payload.salt);
  const bytes=await crypto.subtle.decrypt({name:'AES-GCM',iv:unpack(payload.iv),additionalData:associated(payload.entryNote)},ticket.key,unpack(payload.box));
  return {ticket,value:JSON.parse(new TextDecoder().decode(bytes))}
 }
 return {available,derive,seal,open}
})();

// An unopened section is an opaque envelope. Its title, text and link targets never
// enter the clear part of the published file, even if the main entrance is public.

// All three pictures are self-contained. The numbered covers are drawn only when needed.
const Pairs=(()=>{
 const emblems=[
  '<circle cx="12" cy="4.5" r="2.4"/><path d="M12 7v14M6 9h12M2 12l1 5 3-3M3 15q2 5 9 6 7-1 9-6m-3-1 3 3 1-5"/>',
  '<path d="M12 1 6 10l1 6 5 7 5-7 1-6Z M6 10l6 4 6-4M12 2v20"/><path d="M5 11C-5 17 10 17 18 13Q26 9 19 9"/>',
  '<path d="m4 22 2-19m0 1c6-4 9 4 16 0l-1 11c-6 4-10-4-16 0"/><path fill="currentColor" stroke="none" d="m6 4 4-1-.4 5-4 1zm7.5.6 4 .9-.5 5-4-.9zM9.6 8l3.4 1.6-.5 5-3.4-1zm7.4 2.5 4.5-1-.5 5-4.5 1z"/>'
 ].map(d=>'<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round">'+d+'</svg>');

 const labels=['쭌','영롱','롬준'];
 const text=v=>typeof v==='string'?v:'';
 const image=v=>assetPath(v)||typeof v==='string'&&/^data:image\/(?:jpeg|webp|png);base64,[a-z0-9+/]+=*$/i.test(v)?v:'';
 const tagsOf=raw=>Array.from(new Set(text(raw).split(/[\s,，、#＃]+/u).filter(Boolean)));
 const clean=rows=>labels.map((name,i)=>{
  const p=rows?.[i];
  return {name:typeof p?.name==='string'?p.name:name,credit:text(p?.credit),tags:text(p?.tags),body:text(p?.body),src:image(p?.src),crop:Cine.crop(p?.crop)}
 });
 const valid=rows=>Array.isArray(rows)&&rows.length===3&&labels.every((_,i)=>{
  const p=rows[i];return p&&(p.tags===undefined||typeof p.tags==='string')&&['name','credit','body','src'].every(k=>typeof p[k]==='string')&&p.src===image(p.src)
 });
 const name=(p,i)=>p.name.trim()||labels[i];
 const coverCache=[];
 function cover(i){
  const canvas=document.createElement('canvas');canvas.width=480;canvas.height=600;canvas.setAttribute('aria-hidden','true');
  const c=canvas.getContext('2d');
  if(coverCache[i]){c.drawImage(coverCache[i],0,0);return canvas}
  coverCache[i]=canvas;
  let seed=779+i*41;
  function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  function glow(x,y,r,m){
   const a=c.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,m);a.addColorStop(1,'#ffedd000');
   c.fillStyle=a;c.fillRect(x-r,y-r,r*2,r*2)
  }
  function line(x,y,x2,y2,col,w){
   c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.strokeStyle=col;c.lineWidth=w;c.stroke()
  }
  function path(d,col,stroke,w=2){
   const p=new Path2D(d);
   if(col){c.fillStyle=col;c.fill(p)}
   if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p)}
  }
  function loop(x,y,a,b,ang,stroke,width=1.5,from=0,to=Math.PI*2){
   c.beginPath();c.ellipse(x,y,a,b,ang,from,to);c.strokeStyle=stroke;c.lineWidth=width;c.stroke()
  }
  function sparkle(x,y,r,col='#fff6dc'){
   c.fillStyle=col;Cine.star(c,x,y,r);glow(x,y,r*2,'#fff4cc47')
  }
  const gradient=c.createLinearGradient(80,5,290,588);
  const palette=[['#0f2336','#744844','#ffb05d','#373133','#061a2a'],['#040d1b','#1d3452','#637984','#172d44','#071322'],['#030912','#08182b','#25486d','#162238','#080e18']][i];
  [0,.37,.63,.72,1].forEach((p,j)=>gradient.addColorStop(p,palette[j]));
  c.fillStyle=gradient;c.fillRect(0,0,480,600);
  c.save();c.globalCompositeOperation='lighter';
  for(let n=0;n<920;n++){
   const x=rnd()*480,y=rnd()*510;
   c.fillStyle=rnd()>.35?'#fff1c8':'#dcecff';c.globalAlpha=rnd()*.86;
   const r=.6+rnd()**4*2.45;c.fillRect(x,y,r,r)
  }
  c.globalAlpha=1;
  for(let n=0;n<1300;n++){
   const x=rnd()*480,y=340-x*.54+(rnd()+rnd()+rnd()-1.5)*132;
   if(n<65)glow(x,y,rnd()*99,i===1?'#9accff12':'#e7ad7b06');
   else{c.fillStyle=i===1?'#fffbeeb0':'#fff6d63c';c.fillRect(x,y,rnd()*2,rnd()*2)}
  }
  c.restore();
  if(i===0){
   glow(221,349,222,'#ffb44db5');
   c.fillStyle='#fff3c2';c.beginPath();c.arc(221,345,74,0,Math.PI*2);c.fill();
   c.fillStyle='#162a34';c.fillRect(0,367,480,233);
   path('M0 327L48 338L63 334L123 354L152 356L198 370L0 371M299 369L362 354L405 350L480 320V373Z','#533f40');
   for(let k=0;k<1200;k++){
    const y=rnd()**1.7*232,x=rnd()*480,l=2+rnd()*30;
    c.globalAlpha=(1-y/278)*rnd();const lit=Math.abs(221-x)<(73+y*.32)*rnd()+8;
    line(x-l*.5,368+y,x+l*.5,368+y,lit?'#ffdc8c':y<90?'#d5855b':'#75919d',.6+rnd()*3)
   }
   c.globalAlpha=1;loop(221,345,103,103,0,'#fff2c597',1.6,Math.PI*1.04,Math.PI*1.96);
   line(0,366,480,366,'#ffe3b9',2);
   for(const [x,y,a] of [[142,153,206],[313,210,135],[101,228,81]]){
    const g=c.createLinearGradient(x,y,x+a,y-a*.56);g.addColorStop(0,'#fff7db');g.addColorStop(1,'#ffedd200');
    line(x,y,x+a,y-a*.56,g,2.9);sparkle(x,y,7)
   }
   sparkle(221,241,21)
  }else if(i===1){
   glow(241,275,165,'#d2f3ff63');
   loop(240,294,194,67,-.31,'#f3e0b9a8',2);loop(240,294,127,127,0,'#e8ebfd63');
   c.save();c.translate(240,294);c.rotate(.19);
   for(const [d,col] of [['M0 -158L-78 -18L-50 64L0 155Z','#bfd7de'],['M0 -158L78 -18L50 64L0 155Z','#789bb9'],['M0 -158L-34 -37L-78 -18Z','#fff7de'],['M0 -158L32 -37L-34 -37Z','#e5e8da'],['M-34 -37L32 -37L0 45Z','#fffdf3'],['M32 -37L78 -18L50 64Z','#d5eaf6'],['M-34 -37L0 45L-50 64Z','#8093a2'],['M-50 64L0 45L0 155Z','#4d6886'],['M0 45L50 64L0 155Z','#c6deed'],['M0 45L32 -37L50 64Z','#9cb3cb']])path(d,col,'#fffbeabb',1.5);
   c.restore();
   loop(240,294,194,67,-.31,'#ffedc4',3.1,0,Math.PI);
   for(const [x,y,r] of [[60,358,16],[387,150,13],[302,456,24],[131,116,10],[191,294,29],[421,237,19],[72,461,8]])sparkle(x,y,r)
  }else{
   glow(364,322,178,'#78cafd65');
   path('M0 370L92 342L155 349L201 329L329 353L350 337L480 344V600H0Z','#0a1623');
   for(const [a,col,w] of [[4,'#c2efff',4],[61,'#496e97',11],[112,'#9bb5d5',3],[195,'#fbd095',6],[231,'#d37a4a',7],[341,'#fff5db',3]]){
    path('M381 347C365 387 346 369 '+(a+95)+' 432 Q'+(a-25)+' 461 '+a+' 620',null,col,w)
   }
   c.save();c.translate(121,161);c.rotate(-.20);
   line(0,-12,0,198,'#f4dab0',6);
   const pos=(x,y)=>[x*35,y*31-19*Math.sin(x*.82)+.9*x];
   for(let col=0;col<7;col++)for(let row=0;row<4;row++){
    const poly=[[col,row],[col+1,row],[col+1,row+1],[col,row+1]].map(([x,y])=>pos(x,y).join(' '));
    const color=(col+row)%2?'#0d1e33':['#ffe7b4','#fff8dd','#d1e2ec','#fff8dd','#d5e7f8','#a2bfd8','#e9f7f6'][col];
    path('M'+poly.join('L')+'Z',color,color,1.3)
   }
   c.restore();sparkle(381,347,23);sparkle(277,65,10);sparkle(128,275,11)
  }
  const shade=c.createLinearGradient(0,0,0,600);shade.addColorStop(0,'#020b1740');shade.addColorStop(.66,'#07132600');shade.addColorStop(1,'#02071391');c.fillStyle=shade;c.fillRect(0,0,480,600);
  for(let k=0;k<12500;k++){c.fillStyle=rnd()>.5?'#fff0db1b':'#00081821';c.fillRect(rnd()*480,rnd()*600,1.7,1.7)}
  return canvas
 }
 function picture(box,p,i){
  const src=p.src;
  if(box.pairSource!==src){
   box.pairSource=src;
   if(src&&image(src)){
    const img=document.createElement('img');img.draggable=false;img.alt='';img.decoding='async';
    img.onerror=()=>{if(img.parentElement===box)box.replaceChildren(cover(i))};
    img.src=src;box.replaceChildren(img)
   }else box.replaceChildren(cover(i))
  }
  const img=box.querySelector('img');if(img)placePoster(img,p.crop)
 }
 function grid(root,rows,index,select,edit=false){
  if(!root.childElementCount){
   labels.forEach((_,i)=>{
    const b=document.createElement('button');b.type='button';b.className='pcut';
    b.innerHTML='<span class="pstill"></span><span class="pmain">'+emblems[i]+'<span class="pname"></span></span>';
    b.onclick=()=>select(i);
    if(!edit)b.setAttribute('aria-controls','pairDetail');
    root.append(b)
   })
  }
  root.classList.toggle('hasPick',index>=0);
  rows.forEach((p,i)=>{
   const b=root.children[i],cap=name(p,i);
   b.classList.toggle('picked',index===i);
   b.setAttribute(edit?'aria-pressed':'aria-expanded',String(index===i));
   b.setAttribute('aria-label',cap+(edit?' 편집':index===i?' 소개 접기':' 소개 보기'));
   const label=b.querySelector('.pname');if(label.textContent!==cap)label.textContent=cap;
   b.querySelector('.pstill').dataset.no='0'+(i+1);
   picture(b.querySelector('.pstill'),p,i)
  })
 }
 return {labels,valid,clean,name,grid,tagsOf}
})();

const Chapters=(()=>{
 const names=['info','pair','ng','list','links'];
 const validValue=(k,v)=>k==='pair'?Pairs.valid(v):k==='links'?Array.isArray(v)&&v.every(l=>l&&typeof l.label==='string'&&typeof l.url==='string'):!!v&&typeof v.title==='string'&&typeof v.body==='string';
 function packet(p){
  return !!p&&p.locked==='twilit-gcm-v1'&&typeof p.entryNote==='string'&&typeof p.iv==='string'&&p.iv.length===16&&typeof p.salt==='string'&&p.salt.length===24&&typeof p.box==='string'&&p.box.length>20
 }
 function valid(m){
  return m===undefined||!!m&&typeof m==='object'&&!Array.isArray(m)&&Object.keys(m).every(k=>names.includes(k)&&packet(m[k]))
 }
 const empty=k=>k==='links'||k==='pair'?[]:{title:'',body:''};
 async function seal(k,value,entryNote,key){
  if(!names.includes(k)||!validValue(k,value)||typeof entryNote!=='string'||!key)throw Error('invalid chapter');
  return Vault.seal({section:k,content:value,entryNote},key,true)
 }
 async function open(k,p,pass){
  if(!names.includes(k)||!packet(p))throw Error('invalid chapter');
  const {value,ticket}=await Vault.open(p,pass);
  if(value.section!==k||value.entryNote!==p.entryNote||!validValue(k,value.content))throw Error('chapter mismatch');
  return {content:value.content,ticket}
 }
 return {names,valid,packet,seal,open,empty}
})();


function placePoster(img,frame){
 const v=Cine.crop(frame);
 const position=(v.x*100)+'% '+(v.y*100)+'%';
 img.style.objectFit=v.fit;img.style.objectPosition=position;
 img.style.transformOrigin=position;
 img.style.transform=v.fit==='cover'?'scale('+v.zoom+')':'none'
}

function webAddress(url,secure=false){
 if(typeof url!=='string'||!/^https?:\/\/[^\s\\]+$/i.test(url)||/[\u0000-\u001f\u007f]/.test(url))return false;
 try{const v=new URL(url);return !!v.hostname&&!v.username&&!v.password&&(!secure||v.protocol==='https:')}catch{return false}
}
function bannerSrc(x){
 if(assetPath(x))return true;
 return typeof x==='string'&&(/^data:image\/(?:jpeg|png|webp|gif|avif);base64,[a-z0-9+/]+=*$/i.test(x)||webAddress(x,true))
}
function bannersOf(items,publish=false){
 const list=[];
 if(Array.isArray(items))for(const item of items){
  if(!item||typeof item!=='object')continue;
  let {name='',image='',url=''}=item;
  if(![name,image,url].every(v=>typeof v==='string'))continue;
  if(publish){
   name=name.trim();url=url.trim();image=image.trim();
   if(!name||!webAddress(url)||!bannerSrc(image))continue
  }else if(/^data:/i.test(image)&&!bannerSrc(image))image='';
  list.push({name,image,url,crop:Cine.crop(item.crop)})
 }
 return list
}

const envelope=JSON.parse(q('#twilit-data').textContent),isPrivate=!!envelope.locked;
let locked=isPrivate,data=locked?{}:envelope,current='',on=false,showing=false,previewMode=false;
// A frame has one image and two independent crops for wide and tall screens.
const Cine = (()=>{
 const TAU=Math.PI*2;
 const limit=(n,lo,hi,init)=>Number.isFinite(n)?Math.max(lo,Math.min(hi,n)):init;
 const crop=c=>({x:limit(c?.x,0,1,.5),y:limit(c?.y,0,1,.5),zoom:limit(c?.zoom,1,4,1),fit:c?.fit==='contain'?'contain':'cover'});
 const shot=s=>({src:assetPath(s?.src)||typeof s?.src==='string'&&/^data:image\/(?:jpeg|png|webp);base64,[a-z0-9+/]+=*$/i.test(s.src)?s.src:'',caption:typeof s?.caption==='string'?[...s.caption].slice(0,36).join(''):'',wide:crop(s?.wide),tall:crop(s?.tall),together:typeof s?.together==='boolean'?s.together:JSON.stringify(crop(s?.wide))===JSON.stringify(crop(s?.tall))});
 const clean=v=>({seconds:limit(v?.seconds,.7,4,1.5),place:['center','left','right'].includes(v?.place)?v.place:'left',shots:[0,1,2].map(i=>shot(v?.shots?.[i]))});
 function rect(img,w,h,c){
  const iw=img.naturalWidth||img.width,ih=img.naturalHeight||img.height;
  const fit=c.fit==='contain',sc=fit?Math.min(w/iw,h/ih):Math.max(w/iw,h/ih)*c.zoom;
  const dw=sc*iw,dh=sc*ih;
  return {x:(w-dw)*c.x,y:(h-dh)*c.y,w:dw,h:dh}
 }
 function grad(g,colors){colors.forEach((k,i)=>g.addColorStop(i/(colors.length-1),k));return g}
 function line(c,x,y,u,v){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()}
 function star(c,x,y,r){
  c.beginPath();c.moveTo(x,y-r);
  for(const [dx,dy] of [[.76,0],[0,1],[-.76,0],[0,-1]])c.quadraticCurveTo(x,y,x+dx*r,y+dy*r);
  c.fill()
 }
 function halo(c,x,y,r,colors){
  c.fillStyle=grad(c.createRadialGradient(x,y,0,x,y,r),colors);c.fillRect(x-r,y-r,2*r,2*r)
 }
 function scene(c,w,h,i){
  let seed=24561+i*98;
  const rnd=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296};
  const m=Math.min(w,h),warm=i===0;
  c.fillStyle=grad(c.createLinearGradient(0,0,w*.18,h),[
   ['#172237','#473d4c','#9f5a4a','#e7a362','#412d30'],
   ['#070f22','#112843','#335575','#be8270','#4b3737'],
   ['#020914','#0b1929','#1b3346','#354f67','#101e2c']
  ][i]);c.fillRect(0,0,w,h);
  c.save();c.globalCompositeOperation='lighter';
  let horizon=[.73,.81,.86][i],gx=warm?.33:.76,gy=h*horizon;
  halo(c,gx*w,gy,m*.68,['#ffce8470','#ffb06121','#ffc28200']);
  for(let j=0;j<100;j++){
   let x=rnd()*w,y=(rnd()*.63+.15)*h;
   halo(c,x,y,rnd()*.3*m,['#b5c5e506','#a8c1ff00'])
  }
  let slope=i===1?.35:-.55;
  for(let j=0;j<3900;j++){
   let x=rnd()*w,y=h*(.41+slope*(x/w-.5)+(rnd()+rnd()+rnd()-1.5)*.2+Math.sin(8*x/w)*.025);
   if(j<350)halo(c,x,y,m*(.02+.115*rnd()),['#ffe6cd06','#c9daff00']);
   else {c.fillStyle='#fff2de';c.globalAlpha=rnd()*.91;let r=m*(.0006+.0017*rnd()**5);c.fillRect(x,y,r,r)}
  }
  c.globalAlpha=1;
  for(let j=0;j<660;j++){
   const x=rnd()*w,y=rnd()*gy,r=m*(.0008+.002*rnd()**4);
   c.globalAlpha=(.19+.78*rnd());c.fillStyle='#fff0cf';c.fillRect(x,y,r,r);
   if(j%36===0){star(c,x,y,r*5);halo(c,x,y,r*10,['#ffdc8c73','#ffe1ae00'])}
  }
  if(i<2){halo(c,gx*w,gy,m*.115,['#fff294bd','#ffaf442e','#ff971900']);
   c.fillStyle='#fff5cb';c.beginPath();c.arc(gx*w,gy,m*(i?.013:.019),0,TAU);c.fill()}
  c.restore();
  for(let j=0;j<4;j++){
   c.fillStyle=['#15172950','#0b132650','#07102180','#07101ac9'][j];c.beginPath();c.moveTo(0,h);
   for(let x=0;x<w+2;x+=1.5){const f=x/w;
    const u=.013*Math.sin(f*17+4*j)+.006*Math.sin(f*41+j)+.004*Math.sin(f*67+6*j)+rnd()*.002;
    c.lineTo(x,gy+h*(.031+j*.032-.11*Math.abs(f-gx)+u))}
   c.lineTo(w,h);c.fill()
  }
 }
 function backdrop(c,w,h,i,img,framing){
  const m=Math.min(w,h);
  c.save();c.fillStyle='#0d1922';c.fillRect(0,0,w,h);
  if(!img)scene(c,w,h,i);
  else {
   let box=rect(img,w,h,framing);
   if(framing.fit==='contain'){
    // Blur a small copy so portrait photos can retain their edges on wide displays.
    let u=document.createElement('canvas');u.width=90;u.height=Math.ceil(90*h/w);
    let d=u.getContext('2d'),z=rect(img,u.width,u.height,crop());
    d.drawImage(img,z.x,z.y,z.w,z.h);c.save();
    c.filter='blur('+Math.round(m*.049)+'px)';c.globalAlpha=.55;c.drawImage(u,-w*.16,-h*.16,w*1.32,h*1.32);c.restore()
   }
   c.imageSmoothingQuality='high';c.drawImage(img,box.x,box.y,box.w,box.h)
  }
  c.fillStyle=grad(c.createLinearGradient(0,0,0,h),['#040c19a0','#040b100d','#0b112000','#3015040d','#030914c4']);c.fillRect(0,0,w,h);
  let vignette=c.createRadialGradient(.5*w,.48*h,m*.29,w*.5,h*.5,Math.hypot(w,h)*.55);
  vignette.addColorStop(0,'#110c0c00');vignette.addColorStop(1,'#0e0b1a98');c.fillStyle=vignette;c.fillRect(0,0,w,h);
  c.restore()
 }
 function dial(c,x,y,r,n,p){
  const dia=TAU*(p-.25);
  c.save();c.translate(x,y);
  const circle=(rad,start=0,end=TAU)=>{c.beginPath();c.arc(0,0,rad,start,end);c.stroke()};
  halo(c,0,0,r*1.37,['#05112080','#07142948','#0a142000']);
  c.lineWidth=Math.max(.75,r*.005);c.strokeStyle='#ffefc1a3';circle(r);circle(.887*r);
  c.strokeStyle='#fff4cd42';
  for(let i=0;i<60;i++){
   let a=TAU*i/60,u=(i%5?.95:.907)*r;
   line(c,u*Math.cos(a),u*Math.sin(a),r*Math.cos(a),r*Math.sin(a))
  }
  c.lineWidth=r*.016;c.strokeStyle='#ffefc5';circle(r,-TAU/4,dia);
  c.lineWidth=Math.max(1,r*.005);c.strokeStyle='#fff0cc74';
  for(let k=0;k<4;k++){
   c.rotate(Math.PI/2);line(c,r*.8,0,r*1.16,0);
   c.fillStyle='#fff1c6';star(c,r*1.17,0,r*.064)
  }
  const dx=r*Math.cos(dia),dy=r*Math.sin(dia);
  halo(c,dx,dy,r*.21,['#ffebc698','#ffc49000']);c.fillStyle='#fff6d6';star(c,dx,dy,r*.092);
  c.font='normal '+(r*1.48)+'px Archive,Georgia,serif';c.textAlign='center';c.textBaseline='alphabetic';
  let metrics=c.measureText(n),base=(metrics.actualBoundingBoxAscent-metrics.actualBoundingBoxDescent)/2;
  c.fillStyle='#fff6dc';c.shadowColor='#070b13b0';c.shadowBlur=r*.074;
  c.fillText(n,0,isNaN(base)?r*.45:base);c.restore()
 }
 function frame(c,w,h,i,progress,placed,caption,still=false){
  const m=Math.min(w,h),p=Math.min(1,Math.max(0,progress)),j=Math.floor(p*28)+i*31;
  c.save();
  if(!still){
   c.fillStyle='#fff2ce99';
   for(let k=1;k<45;k++){
    const r=Math.sin(k*311+j*57)*67204,u=Math.sin(j*113+k*129)*12212;
    c.globalAlpha=.06+.5*(k%11)/11;
    c.fillRect(w*(r-Math.floor(r)),h*(u-Math.floor(u)),m*.0017,m*(k%5+1)*.00088)
   }
   if(j%11<=3){c.globalAlpha=.14;c.fillRect(((.07+i*.27+j*.014)%1)*w,0,m*.00085,h)}
   c.globalAlpha=1
  }
  // Illuminated film perforations, frame index and leader marks.
  const band=m*.036,lip=m*.058,gap=m*.051;
  for(let k of [0,1]){
   const l=k?w-band:0;
   c.fillStyle='#070e18bf';c.fillRect(l,0,band,h);
   c.fillStyle='#fff3cc8c';
   for(let y=(-1+(still?0:p*2%1))*gap;y<h;y+=gap){
    c.beginPath();c.roundRect(l+band*.23,y,band*.54,band*.39,m*.003);c.fill()
   }
  }
  c.lineWidth=Math.max(1,m*.0013);c.strokeStyle='#fff1c3a0';
  for(let x of [-1,1])for(let y of [-1,1]){
   let u=x<0?lip:w-lip,v=y<0?lip:h-lip;line(c,u,v,u+x*m*.028,v);line(c,u,v,u,v+y*m*.028)
  }
  const titleSize=m*.032;
  c.fillStyle='#ffefcf';c.textAlign='left';c.textBaseline='middle';c.shadowColor='#030914';c.shadowBlur=m*.01;
  c.font='italic '+titleSize*1.22+'px Archive,Georgia,serif';c.fillText('Twilit Glow',m*.09,lip);
  c.textAlign='right';c.font=titleSize*.73+'px Labels,monospace';c.fillText('35 MM   /   0'+(i+1),w-m*.09,lip);
  c.shadowBlur=0;
  let center=placed==='center',r=m*(center?.273:.132);
  dial(c,center?w*.5:placed==='left'?m*.232:w-m*.232,center?h*.49:h-m*(caption?.338:.247),r,String(3-i),p);
  if(caption){
   c.font='500 '+(m*.044)+'px "Noto Serif KR","Noto Serif CJK KR",Batang,serif';c.textAlign='center';c.textBaseline='middle';
   c.fillStyle='#fff3dd';c.shadowBlur=m*.013;c.shadowColor='#10131a';c.fillText(caption,w*.5,h-lip*1.61,w-m*.22)
  }
  if(!still){
   c.globalAlpha=.022+.011*Math.sin(j*3);
   c.fillStyle='#fff8df';c.fillRect(0,0,w,h);
   let u=Math.max(0,1-p*7)+Math.max(0,(p-.925)/.075);
   if(u){c.globalAlpha=.34*u;c.fillStyle=grad(c.createLinearGradient(0,0,w,h*.08),['#ffeed1','#ffd79a','#ff9c4130']);c.fillRect(0,0,w,h)}
  }
  c.restore()
 }
 return {clean,shot,crop,rect,backdrop,frame,scene,star}
})();
let verticalScale=0,verticalY=0;
let gateW,gateH,gateX,gateY,camX=0,camY=0,camScaleX=1,camScaleY=1,dolly=0,camera=0,rewind=false;
// Keep the cinema aperture for the opening. The reading mask moves independently.
let book=1,fromSpread=0,goal=0,spread=0,readTop=0,readHeight=0,dock=0,down=0,up=0,smallPose=null;
let lastPaper=-1,footerPadding=0,measureDirty=true;
function invalidateReading(){measureDirty=true;deadline=0;wakeScreen()}
if('ResizeObserver' in window){
 const changes=new ResizeObserver(invalidateReading);
 for(const item of ['#copy','#tabs','#panel footer'])changes.observe(q(item))
}
if(document.fonts)document.fonts.ready.then(invalidateReading);
function targetExtent(){
 if(!on||!portrait||!showing)return 0;
 if(current==='admission')return 0;
 if(current==='cameo')return allShown?1:0;
 if((current==='list'&&leaf.hidden)||readHeight<=H)return 1;
 // Count the actual typeset lines, line breaks, button rows and link paddings.
 // The copy box is not a flex item and is never constrained to the visible height.
 const main=q('main'),pad=getComputedStyle(main);
 const chrome=q('#panel').clientHeight-main.clientHeight+parseFloat(pad.paddingTop)+parseFloat(pad.paddingBottom);
 const content=chrome+q('#copy').offsetHeight+Math.min(24,Math.max(12,.023*vh));
 return clamp((Math.ceil(content)-H)/(readHeight-H))
}
function planReading(){
 const css=getComputedStyle(document.documentElement);
 const topSafe=parseFloat(css.getPropertyValue('--safe-t'))||0;
 footerPadding=parseFloat(css.getPropertyValue('--safe-b'))||0;
 dock=Math.round(Math.min(162,Math.max(83,vh*.15),vh*.225));
 readTop=Math.max(topSafe,Math.round(vh*.015));
 readHeight=vh-dock-readTop-footerPadding;
 if(readHeight<H||!portrait){readHeight=H;readTop=sy}
 up=sy-readTop;down=readTop+readHeight-sy-H;
 invalidateReading();
 space.style.setProperty('--natural-height',H+'px');
 lastPaper=-1
}
function openReading(dt){
 if(measureDirty){
  const next=targetExtent();measureDirty=false;
  if(next!==goal){fromSpread=spread;book=0;goal=next}
 }
 book=(!on||!portrait||reduced.matches||dt>=1)?1:clamp(book+dt/(.24+.27*Math.abs(goal-fromSpread)));
 spread=book===1?goal:mix(fromSpread,goal,smooth(book));
 if(lastPaper===spread)return;
 lastPaper=spread;
 space.style.setProperty('--top-shift',(-up*spread).toFixed(2)+'px');
 space.style.setProperty('--film-height',(H+(up+down)*spread).toFixed(2)+'px');
 space.classList.toggle('long',spread>0);
}
function readingPose(){
 const base=finalPose;
 if(!portrait||!spread||!smallPose)return base;
 return {
  S:mix(base.S,smallPose.S,spread),Y:mix(base.Y,smallPose.Y,spread),
  L:mix(base.L,smallPose.L,spread),yaw:mix(base.yaw,smallPose.yaw,spread),
  roll:base.roll,pitch:base.pitch,viewAngle:base.viewAngle
 }
}

function placeFilm(){
 // The opening and end titles use the same landscape aperture on a portrait phone.
 sx=0;W=vw;
 if(portrait){
  H=Math.round(W/1.5);
  const stand=Math.min(vw*.00184,vh*.00098,(vh-H)*.00231);
  const spread=Math.min(vw*.345,Math.max(22,(vh-H-stand*280)*.41));
  sy=Math.max(9,Math.round((vh-H-stand*280-spread)*.56));
  verticalScale=stand;verticalY=sy+H+spread+stand*147;
  gateW=vw*.937;gateH=gateW/1.5;gateX=(vw-gateW)*.5;gateY=sy+(H-gateH)*.5
 }else{
  H=Math.min(Math.round(vw*.594),Math.round(vh*.815),vh-86);
  H=Math.max(H,80);
  sy=Math.round((vh-H)*.5);
  gateW=Math.round(Math.min(vw*.649,vh*1.26));gateH=gateW*.60;
  gateX=(vw-gateW-vw*.291)*.5;gateY=(vh-gateH)*.47
 }
}
function cameraMove(dt){
 openReading(dt);
 if(!on){rewind=false;dolly=0}
 const open=on&&!pendingIntro&&!running&&!rewind&&travel>.87;
 dolly=reduced.matches?Number(open):clamp(dolly+(open?1.06:-1.6)*dt);
 camera=smooth(dolly);
 if(rewind&&dolly<=0){
  rewind=false;
  if(on&&!showing)armIntro()
 }
 let x=gateX+gateW*.5,y=gateY+gateH*.5;
 camX=mix(x,sx+W*.5,camera);camY=mix(y,sy+H*.5,camera);
 camScaleX=mix(gateW/W,1,camera);camScaleY=mix(gateH/H,1,camera);
 const dim=portrait?1-.29*camera+spread*.14:1-smooth(camera*2.38);
 lensSurface.style.opacity=String(dim);
 projector.style.opacity=String(portrait?1-camera*.36:dim);
 powerButton.style.visibility=(!portrait&&on&&camera>.28)?'hidden':'visible';
 document.body.style.setProperty('--film',String(camera));
 document.body.style.setProperty('--bottom-edge',(sy+H+down*spread)+'px');
}
const sky=q('#sky'),stars=q('#stars'),fx=q('#fx'),foreground=q('#foreground'),machine=q('#machine');
const tau=Math.PI*2,cos=Math.cos,sin=Math.sin,abs=Math.abs,min=Math.min,max=Math.max,exp=Math.exp,clamp=v=>min(1,max(0,v)),mix=(a,b,t)=>a+(b-a)*t;
let W,H,D,S,L,Y,sun,portrait,C,seed=76,lights=[],wave=[],trail=[],rays=[],flowers=[],t=0,power=0,rpm=0,theta=0;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
const noiseVals=Float32Array.from({length:65536},()=>rand());
function noise(x,y){
 const i=Math.floor(x),j=Math.floor(y),k=(i+257*j)&65535;
 x-=i;y-=j;x=x*x*(3-2*x);y=y*y*(3-2*y);
 return mix(mix(noiseVals[k],noiseVals[(k+1)&65535],x),mix(noiseVals[(k+257)&65535],noiseVals[(k+258)&65535],x),y)
}
function fog(x,y){
 let val=0,amp=.53;
 for(let i=0;i<5;i++){val+=amp*noise(x,y);let u=x;x=x*1.88+y*.76+32;y=y*1.88-u*.76+8;amp*=.5}
 return val
}
function initLayer(canvas,ratio=D){
 canvas.width=Math.round(W*ratio);canvas.height=Math.round(H*ratio);C=canvas.getContext('2d');C.scale(canvas.width/W,canvas.height/H)
}
function oval(x,y,w,h,fill,line,b=1,a=0){
 C.beginPath();C.ellipse(x,y,w,h,a,0,tau);finish(fill,line,b)
}
function finish(fill,line,b=1){if(fill){C.fillStyle=fill;C.fill()}if(line){C.strokeStyle=line;C.lineWidth=b;C.stroke()}}
function path(p,fill,line,b=1){
 let a=new Path2D(p);if(fill){C.fillStyle=fill;C.fill(a)}if(line){C.lineWidth=b;C.strokeStyle=line;C.stroke(a)}
}
function box(x,y,w,h,r,fill,line,b=1){C.beginPath();C.roundRect(x,y,w,h,r);finish(fill,line,b)}
function stops(g,a){a.forEach((v,i)=>g.addColorStop(i/(a.length-1),v));return g}
function linear(x,y,X,Z,...colors){return stops(C.createLinearGradient(x,y,X,Z),colors)}
function glow(x,y,r,...colors){
 let g=stops(C.createRadialGradient(x,y,0,x,y,r),colors);C.fillStyle=g;C.fillRect(x-r,y-r,r*2,r*2)
}
function diamond(x,y,r,col){
 C.save();C.translate(x,y);C.scale(r*.75,r);path('M0 -1 Q.06 -.06 1 0 Q.06 .06 0 1 Q-.06 .06 -1 0 Q-.06 -.06 0 -1',col);C.restore()
}
function background(){
 seed=2913;
 const a=min(D,(portrait?(modest?350:446):(modest?480:640))/max(W,H)),nw=Math.ceil(W*a),nh=Math.ceil(H*a),off=document.createElement('canvas');off.width=nw;off.height=nh;
 const ctx=off.getContext('2d'),field=ctx.createImageData(nw,nh),galaxy=ctx.createImageData(nw,nh);
 const colors=[[0,5,16,27],[.19,11,30,46],[.39,27,48,67],[.55,43,60,79],[.66,94,91,106],[.77,218,126,81],[.849,255,185,99],[1,90,65,56]];
 let zone=0;
 for(let j=0;j<nh;j++){
  const y=j/nh;while(colors[zone+1][0]<y)zone++;
  let lo=colors[zone],hi=colors[zone+1],f=(y-lo[0])/(hi[0]-lo[0]),rr=mix(lo[1],hi[1],f),gg=mix(lo[2],hi[2],f),bb=mix(lo[3],hi[3],f);
  for(let i=0;i<nw;i++){
   let x=i/nw,k=(i+j*nw)*4,u=(x-sun/W)*W/H,g=rand()-.5;
   let m=fog(u*3+50,y*6),red=0,dim=0;
   if(y>.37&&y<.82){
    let n=fog(u*5+18,y*29+m*2),cloud=clamp((n-.48)*6)*clamp((y-.4)*6)*clamp((.8-y)*15);
    dim=cloud*(.85+n*.3);red=clamp(1-abs(n-.51)*16)*clamp((y-.47)*6)*clamp((.8-y)*17);
   }
   let heat=exp(-3.3*abs(u)-8*abs(.81-y)),tint=(m-.5)*22+g*8-abs(x-.45)*10;
   field.data[k]=rr+tint+heat*100+red*30-dim*56;
   field.data[k+1]=gg+tint+heat*54+red*20-dim*32;
   field.data[k+2]=bb+tint+heat*11+red*9-dim*11;
   field.data[k+3]=255;
   if(y>.748)continue;
   let X=x*W/H,z=fog(X*6+19,y*6+57),d=((x-(portrait?.15:.18)-y*(portrait?.88:.83))*W/H+(m-.5)*.24);
   let b=fog(X*17+z*3,y*14+z*3),haze=exp(-abs(d)*7.3),line=exp(-abs(d+.02+(b-.5)*.13)*44);
   let light=haze*(.105+max(0,(b-.25)*1.15)**2*(.55+z*1.7))*(1-.82*line)+.085*z;
   light*=clamp((.74-y)*6*.62)*(.42+rand()*.76);
   galaxy.data[k]=light*(145+105*z);galaxy.data[k+1]=light*(145+50*z);galaxy.data[k+2]=light*(210-79*z);galaxy.data[k+3]=255
  }
 }
 initLayer(sky);ctx.putImageData(field,0,0);C.drawImage(off,0,0,W,H);
 const h=H*.798;
 glow(sun,h,H*.19,'#ffeabaee','#ff9b3e6e','#ff7b2900');
 oval(sun,h,H*.014,H*.014,'#fff5bd');glow(sun,h,H*.054,'#fffcc8db','#ffa32a00');
 for(let i=0;i<4;i++){
  C.beginPath();C.moveTo(0,H);
  for(let x=0;x<=W+2;x+=1.25){
   let v=x/H,base=.825+i*.018,up=(noise(v*7,78+i*14)-.5)*.046+(.5-noise(v*19,22+i*7))*.009+(.5-noise(v*99,89+i))*.004;
   let y=H*(base+up-.049*abs(x/W-.42)+.033*exp(-abs(x-sun)/(.087*H)));
   C.lineTo(x,y)
  }
  C.lineTo(W,H);finish(['#643f40','#4e393e','#352e36','#21232b'][i])
 }
 glow(sun,h,H*.1,'#ffb14983','#e6783600');oval(sun,h,.014*H,.014*H,'#fff4c2');
 let shore=H*.885;
 C.fillStyle=linear(0,shore,0,H,'#664642','#343440','#111c26','#081015');C.fillRect(0,shore,W,H-shore);
 C.save();C.beginPath();C.rect(0,shore,W,H-shore);C.clip();
 C.translate(sun,shore);C.scale(.34,1);glow(0,0,.28*H,'#ffb44fa6','#e3763470','#c25f1800');C.restore();
 for(let i=0;i<4300;i++){
  const x=rand()*W,v=rand(),y=shore+v*H*.2;C.fillStyle=rand()>.5?'#140f212b':'#ffd9a41a';C.fillRect(x,y,rand()*(2+v*10),rand()*.9+.2)
 }
 wave=Array.from({length:410},()=>{let p=rand();return [(rand()+rand()+rand()-1.5)*H*(.027+p*.09),shore+p*.2*H,(rand()*6+1)*(1+p),rand()*7,p]});
 initLayer(stars);ctx.putImageData(galaxy,0,0);C.drawImage(off,0,0,W,H);
 lights=[];
 let n=~~min(31000,3000+W*H*.014);
 for(let i=0;i<n;i++){
  let v=rand()*.73,x=(rand()<.58?(portrait?.15:.18)+v*(portrait?.88:.83)+(rand()+rand()+rand()-1.5)*.36*H/W:rand())*W,r=rand()**5*1.03+.25;
  if(x<0||x>W)continue;
  C.globalAlpha=(.18+rand()*.77)*clamp((.74-v)*7);
  if(i%96===0)lights.push([x,v*H,rand()*2+.35,rand()*9]);
  let tone=['#ffe1b7','#d9ecff','#fdfbff'][i%3];C.fillStyle=tone;C.fillRect(x,v*H,r,r);
  if(i%263===0)glow(x,v*H,3,'#fff5dba6','#ffe4c400')
 }
 C.globalAlpha=1;
 rays=Array.from({length:96},()=>[rand(),rand(),rand(),rand()]);
}
const space=q('#space'),charms=[...document.querySelectorAll('#map a canvas')];
let px=0,py=0,ax=0,ay=0,spin=0,spinTo=0,nod=0,nodTo=0,contact=null,blockTap=false,heatAt=-5;
let screenX=0,screenY=0,distance=0,zoomScene=1;
const stream=(()=>{
let w,h,cy,yaw=0,pitch=0,clock=0,watch=true,entered=true;
const layer=foreground,dust=layer.getContext('2d');
let zoom=1,mode=0,weights=[1,0,0],pointer=null,shock=null;
let size,scaleD;
const gasCanvas=document.createElement('canvas'),gas=gasCanvas.getContext('2d');
const dots=document.createElement('canvas'),pixels=dots.getContext('2d');
let starsBuffer,rgba;
const tint=[[255,246,220],[219,234,255],[255,242,207],[173,201,234],[255,248,236]];
const pressed=new Map();
const maxN=15400,field=new Float32Array(maxN*7);
function gauss(){return (rand()+rand()+rand()+rand()-2)*1.73}
for(let i=0;i<maxN;i++){
 const a=i*7,band=rand(),d=band<.45?.25:band<.76?.64:1.48;
 field[a]=rand();field[a+1]=gauss()*d;field[a+2]=gauss()*d;
 field[a+3]=rand();field[a+4]=rand();field[a+5]=Math.floor(rand()*5);
 field[a+6]=.72+.55*rand()
}
const inks=['255,233,190','192,214,244','243,239,223','139,161,187','10,13,19'];
// Soft luminous point brushes, generated from gradients at runtime.
const lights=inks.map((ink,i)=>{
 const s=document.createElement('canvas');s.width=s.height=96;
 const c=s.getContext('2d'),p=c.createRadialGradient(48,48,0,48,48,47);
 for(const [stop,a] of [[0,1],[.19,.81],[.44,.4],[.72,.09],[1,0]])
 p.addColorStop(stop,'rgba('+ink+','+a+')');
 c.fillStyle=p;c.fillRect(0,0,96,96);return s
});
function resizeRiver(){
 size=Math.hypot(w,h)*.54;scaleD=Math.min(devicePixelRatio||1,modest?1:1.15,(modest?880:1100)/Math.max(w,h));
 layer.width=Math.round(w*scaleD);layer.height=Math.round(h*scaleD);
 dust.setTransform(scaleD,0,0,scaleD,0,0);
 const gd=Math.min(.35,360/Math.max(w,h));
 gasCanvas.width=Math.ceil(w*gd);gasCanvas.height=Math.ceil(h*gd);gas.setTransform(gd,0,0,gd,0,0);
 dots.width=layer.width;dots.height=layer.height;starsBuffer=pixels.createImageData(dots.width,dots.height);rgba=starsBuffer.data;
}
const samples=512,stride=7,curve=new Float32Array((samples+1)*stride);
function makePath(t){
 let [a,b,c]=weights;
 for(let i=0;i<=samples;i++){
  const u=i/samples*2-1,r=abs(u),slot=i*stride;
  const X=u*1.62,angle=4.7*r+.28*t*.2,ring=u*Math.PI+.045*t+yaw;
  const f=sin(7*X+t*.34),f2=cos(11*X-t*.26),swirl=sin(X*3.8+.28*t);
  const y=.128*swirl+.042*f-.023*f2+.029*sin(.34*t);
  const side=.54+.24*sin(X*11+t*.3)+.14*cos(X*21-t*.26);
  const radius=.64+.014*sin(3*ring+.24*t);
  curve[slot]=a*X+b*1.23*u*cos(angle)+c*radius*cos(ring);
  curve[slot+1]=a*y+b*1.23*u*sin(angle)+c*radius*sin(ring)*(.35+.24*pitch);
  curve[slot+2]=a*(.38*X+.12*f2)+b*.17*sin(6*u+t*.19)+c*.055*sin(ring);
  curve[slot+3]=a*(.045+.072*side)+b*(.025+.125*r)+c*(.017+.012*side);
  curve[slot+4]=a*f+b*cos(4*angle)+c*cos(ring*3);
  curve[slot+5]=a*f2+b*sin(4*angle)+c*sin(ring*3);
  curve[slot+6]=a*Math.min(1,6*(1-r))+b*Math.min(1,5*(1-r),r*5)+c;
 }
}
function river(t){
 const a=weights[0],b=weights[1],c=weights[2];
 const portrait=w<h, sz=zoom*(size*(a+b*(portrait?.56:.79))+c*Math.min(.65*w,1.23*h));
 const roll=(1-c)*(-(portrait?.77:.39)+yaw*.76+sin(.16*t)*.07+px*.035);
 const turn=(1-c)*(.12+yaw*.24+.1*sin(t*.13)),tilt=(1-c)*(.35+pitch*1.45+py*.1+.12*sin(.19*t));
 const ca=cos(roll),sa=sin(roll),ct=cos(turn),st=sin(turn),cf=cos(tilt),sf=sin(tilt);
 const ox=w*.5+(1-c)*px*w*.034,oy=(1-c)*(h*(.69-.17*(b+c))+py*h*.04)+c*(entered?cy:h*.5);
 let d=gas;gas.clearRect(0,0,w+16,h+16);dust.clearRect(0,0,w+2,h+2);makePath(t);
 rgba.fill(0);const rw=dots.width,rh=dots.height;
 let amount=w<600?(saving?3300:4900):(saving?6850:10800);
 const fog=w<600?(saving?160:224):(saving?288:410),shadow=fog+Math.floor(fog*.26),big=shadow+95;
 const dotScale=Math.min(1.42,Math.max(.75,Math.sqrt(size/740)))*zoom**.5;
 const p=pointer, ripple=shock?clock-shock.t:10;
 let colors=['#fff6dc','#dbeaff','#fff2cf','#adc9ea','#fff8ec'];
 d.globalCompositeOperation='lighter';
 for(let i=0;i<amount;i++){
  if(i===fog)d.globalCompositeOperation='source-over';
  if(i===shadow){d=dust;d.drawImage(gasCanvas,0,0,w,h);d.globalCompositeOperation='lighter'}
  const k=i*7,frac=(field[k]+t*.006*field[k+6])%1,q=frac*samples,idx=(q|0)*stride,m=q-(q|0);
  let dx=field[k+1],dy=field[k+2],l=field[k+3],col=field[k+5],v=field[k+4];
  const hidden=i>=fog&&i<shadow;
  let thick=curve[idx+3],wave=curve[idx+4],wisp=curve[idx+5];
  const braid=col===0?.49:col===1?-.63:col===3?-1:col===4?.85:.03;
  let tx=curve[idx]+m*(curve[idx+stride]-curve[idx])+b*dy*thick+c*dx*thick;
  let ty=curve[idx+1]+m*(curve[idx+stride+1]-curve[idx+1])+thick*(dx+(hidden?-.31:braid)*wave+.27*wisp);
  let tz=curve[idx+2]+m*(curve[idx+stride+2]-curve[idx+2])+thick*(dy*1.38+braid*wisp);
  let xx=tx*ct+tz*st,zz=tz*ct-tx*st,yy=ty*cf-zz*sf,z=zz*cf+ty*sf;
  const depth=2.95/(2.95-z),s=sz*depth;
  let x=ox+s*(xx*ca-yy*sa),y=oy+s*(xx*sa+yy*ca);
  if(x< -190||x>w+190||y< -190||y>h+190)continue;
  if(p){
   const ax=x-p.x,ay=y-p.y,dd=ax*ax+ay*ay;
   if(dd<32000){const strength=.54*(1-dd/32000)**3*depth;x+=(-ay-ax*.36)*strength;y+=(ax-ay*.36)*strength}
  }
  if(ripple<1.65){
   const ax=x-shock.x,ay=y-shock.y,dist=Math.hypot(ax,ay)+1;
   const force=Math.max(0,1-abs(dist-ripple*245)/75)*(1-ripple/1.65)*42/dist;
   x+=ax*force;y+=ay*force
  }
  const gap=Math.min(1,((x-w*.5)/(w*(entered?.20:.315)))**2+((y-h*.5)/(h*(entered?.25:.315)))**2);
  const density=(watch?1:(.13+.87*gap))*curve[idx+6];
  if(i<shadow){
   const r=sz*depth*(hidden?.042+.08*l:.033+.148*l);
   d.globalAlpha=Math.min(1,density*(hidden?.34:.034+.022*v)*(w<600?(saving?1.58:1.38):(saving?1.29:1.12)));
   d.drawImage(lights[hidden?4:col===4?2:col],x-r,y-r,2*r,2*r);continue
  }
  if(x<0||x>w||y<0||y>h)continue;
  let twinkle=.76+.24*sin(t*(1.05+v)+l*50);
  if(i<big){
   let r=(5+v*19)*dotScale*depth*(w<550?.75:1);
   d.globalAlpha=density*twinkle*.56;d.drawImage(lights[col%3],x-r,y-r,r*2,r*2);
   d.globalAlpha=density*twinkle;d.fillStyle=colors[col];d.beginPath();
   let e=r*.49;d.moveTo(x,y-e);d.quadraticCurveTo(x,y,x+e*.72,y);d.quadraticCurveTo(x,y,x,y+e);d.quadraticCurveTo(x,y,x-e*.72,y);d.quadraticCurveTo(x,y,x,y-e);d.fill();
   continue
  }
  const r=dotScale*depth*(.42+1.35*v**6);
  const sx=x*scaleD,sy=y*scaleD,ix=sx|0,iy=sy|0;if(ix>=rw-1||iy>=rh-1)continue;
  const alpha=(.24+l*.75)*density*twinkle*(saving?305:278)*Math.min(3.2,r*r*scaleD*scaleD);
  const fx=sx-ix,fy=sy-iy,j=(iy*rw+ix)*4,clr=tint[col];
  for(let n=0;n<4;n++){
   const at=j+(n&1)*4+(n>>1)*rw*4;
   rgba[at]=clr[0];rgba[at+1]=clr[1];rgba[at+2]=clr[2];rgba[at+3]+=alpha*(n&1?fx:1-fx)*(n>1?fy:1-fy);
  }
 }
 pixels.putImageData(starsBuffer,0,0);d.globalAlpha=1;d.drawImage(dots,0,0,w,h);d.globalCompositeOperation='source-over';}
return {resize(){w=W;h=H;cy=H*.53;resizeRiver()},frame(){
 clock=t;yaw=spin;pitch=nod;
 let turn=clamp(Math.abs(spin)*.74),shift=clamp(Math.abs(nod)*1.68);
 weights=[(1-turn)*(1-shift),turn*(1-shift),shift];
 river(t)
},wake(x,y){shock={x,y,t:clock}}}
})();
// Small, paired foil motifs. The same light travels across all five.
function token(g,x,y,r,id,time,depth=0){
 const a=time,phi=sin(a*.63+id),light=sin(a*.79+.5*id);
 g.save();g.translate(x,y+phi*r*.028);g.scale(r/30,r/30);
 g.lineCap='round';g.lineJoin='round';
 let foil=g.createLinearGradient(-24+light*9,-23,25+light*10,24);
 for(let [p,c] of [[0,'#f2c68d'],[.22,'#fff7d9'],[.49,'#ffdfac'],[.64,'#ffefc4'],[1,'#e3a169']])foil.addColorStop(p,c);
 let ivory=g.createLinearGradient(-18,-24,10,22);
 ivory.addColorStop(0,'#fcf9e7');ivory.addColorStop(.56,'#f0f7fb');ivory.addColorStop(1,'#a0c9e7');
 function draw(s,f,d,w=1){
  const p=typeof s==='string'?new Path2D(s):s;
  if(d){g.strokeStyle=d;g.lineWidth=w;g.stroke(p)}
  if(f){g.fillStyle=f;g.fill(p)}
 }
 function loop(X,Y,rx,ry,rot,w,c,start=0,end=2*Math.PI){
   let p=new Path2D();p.ellipse(X,Y,rx,ry,rot,start,end);draw(p,null,c,w)
 }
 function star(X,Y,R,col='#fff5d6'){
   g.save();g.translate(X,Y);g.scale(R*.81,R);
   draw('M0 -1 Q.1 -.1 1 0 Q.1 .1 0 1 Q-.1 .1 -1 0 Q-.1 -.1 0 -1',col);g.restore()
 }
 function glint(X,Y,R){
  const m=g.createRadialGradient(X,Y,0,X,Y,2*R);
  m.addColorStop(0,'#fff7d6a0');m.addColorStop(1,'#ffeab500');
  g.fillStyle=m;g.fillRect(X-2*R,Y-2*R,4*R,4*R);star(X,Y,R,'#fffdf4')
 }
 if(id===0){
  // Brass anchor with a little quartz inlaid into the stock.
  g.rotate(-.105+phi*.066);g.scale(.982-.034*light,1);
  loop(0,-22,6.2,6.2,0,4.5,foil);
  draw('M-2 -16 L2 -16 L3.2 20 Q14 17 19 8 L13 8 L25 -3 L28 14 L23 11 Q18 24 5 26 L0 30 L-5 26 Q-18 24 -23 11 L-28 14 L-25 -3 L-13 8 L-19 8 Q-14 17 -3.2 20Z',foil);
  draw('M-16 -9 Q0 -11 16 -9 L16 -6 Q0 -5 -16 -6Z',foil);
  draw('M-24 2Q-22 18 -2 24 M24 2Q22 18 2 24 M0 -13V18',null,'#fff8dd',1.4);
  star(0,-7.5,9,ivory);glint(-.4,-7.5,5+light*1.3);
  star(23,-19,4.5+phi,'#d8edff')
 }else if(id===1){
  // Cut, rotating milky quartz with a single warm orbit.
  g.rotate(-.25+phi*.14);let angle=a*.57;
  loop(0,0,31,9,0,1.7,'#f6d498aa',Math.PI,Math.PI*2);
  g.save();g.rotate(.22);
  const vertex=(n,h,d)=>{
    let A=n*Math.PI/3+angle,z=d*sin(A),k=105/(105-z);
    return [k*d*cos(A),k*(h+z*(.08+.18*depth)),z]
  };
  const top=[0,-30,0],foot=[0,30,0],faces=[];
  for(let n=0;n<6;n++){
   let u=vertex(n,-6,12.2),v=vertex(n+1,-6,12.2),w=vertex(n+.42,7,11),e=vertex(n+1.42,7,11);
   faces.push([u,v,top],[u,v,w],[w,e,v],[w,e,foot])
  }
  const z=f=>f[0][2]+f[1][2]+f[2][2];
  for(let f of faces.sort((l,r)=>z(l)-z(r))){
   const [b,c,d]=f,p=new Path2D();
   p.moveTo(b[0],b[1]);p.lineTo(c[0],c[1]);p.lineTo(d[0],d[1]);p.closePath();
   let l=.5+.47*sin(z(f)*.17+angle+f[0][0]*.05);
   const sheen=g.createLinearGradient(b[0],b[1],d[0],d[1]);
   sheen.addColorStop(0,l<.34?'#7197b7':'#fff7e0');
   sheen.addColorStop(1,l>.72?'#f6f5e4':l>.39?'#abcde2':'#536787');
   draw(p,sheen,'#fbf9e5',1.12)
  }
  g.restore();
  loop(0,0,31,9,0,2.1,foil,0,Math.PI);
  glint(30*cos(a),9*sin(a),5);star(0,-4,7)
 }else if(id===2){
  // The star of evening over a disc of late sunlight reflected on the sea.
  let grad=g.createLinearGradient(0,-17,0,7);grad.addColorStop(0,'#fff5c9');grad.addColorStop(.67,'#f9c780');grad.addColorStop(1,'#f59f6d');
  draw('M-18 5 A18 18 0 0 1 18 5Z',grad,'#ffe4b5',1.3);
  loop(0,5,25,25,0,1.8,foil,Math.PI+.19,Math.PI*2-.19);
  for(let sign of [-1,1]){
   draw('M'+sign*20+' -15 l'+sign*4+' -4 M'+sign*27+' -5 l'+sign*4+' -2',null,foil,2.4)
  }
  draw('M-30 6 H30',null,ivory,3.4);
  for(let i=0;i<3;i++){
   const dx=sin(i*2.4+a*.88)*2.6,rr=20-6*i+2*cos(i+a);
   draw('M'+(dx-rr)+' '+(13+6*i)+'h'+(2*rr),null,i===1?ivory:foil,i?2.9:3.1)
  }
  glint(0,-21,9.6+phi*1.2)
 }else if(id===4){
  // Small finish flag, its fabric catching cool silver and warm light.
  g.rotate(.16+.044*phi);
  draw('M-18 -23V28',null,foil,3.7);
  const nodes=[];
  for(let k=0;k<=6;k++){
   const x=-17+k*7.05;
   const wave=k===0?0:3.9*sin(k*.85-.63+a*1.34)+k*.22;
   nodes.push([x,-19+wave]);
  }
  for(let k=0;k<6;k++){
   const [x,y]=nodes[k],[X,Y]=nodes[k+1];
   for(let j=0;j<4;j++){
    const p=new Path2D(),top=y+j*7.5,end=Y+j*7.5;
    p.moveTo(x,top);p.lineTo(X,end);p.lineTo(X,end+7.5);p.lineTo(x,top+7.5);p.closePath();
    const tone=(k+j)%2?'#223b51':k%3?ivory:foil;
    draw(p,tone,tone,.6)
   }
  }
  const hem=new Path2D();hem.moveTo(...nodes[0]);for(let k=1;k<=6;k++)hem.lineTo(...nodes[k]);
  for(let k=6;k>=0;k--)hem.lineTo(nodes[k][0],nodes[k][1]+30);
  hem.closePath();draw(hem,null,foil,1.6);
  glint(-18,-23,8.3+phi);star(12,21,6.8,foil);star(25,-24,3.5,ivory)

 }else{
  // Matched gold and platinum bands, one passing under the other.
  g.rotate(-.32+.12*phi);const m=17.3,n=19.4-.8*light;
  loop(-11,1,m,n,-.23,5.4,foil);loop(11,1,m,n,.23,5.4,ivory);
  loop(-11,1,m,n,-.23,5.4,foil,.65,1.7);
  loop(-11,1,m+1.4,n+1,-.23,1.35,'#fff4c8',2.2,5.3);
  loop(11,1,m+1.5,n+1,.23,1.4,'#fcfbef',-.9,1.8);
  glint(11,-19,8+light*1.2);star(-16,20,5,foil)
 }
 g.restore()
}
function touchPoint(e){
 const b=screen.getBoundingClientRect();
 return [(e.clientX-b.left)*W/b.width,(e.clientY-b.top)*H/b.height]
}
q('#screen').addEventListener('pointerdown',e=>{
 if(showing||!on||running||pendingIntro||reduced.matches)return;
 const [x,y]=touchPoint(e);
 contact=[e.clientX,e.clientY,spin,nod];blockTap=false;heatAt=t;stream.wake(x,y)
});
addEventListener('pointermove',e=>{
 if(!on||showing||running||pendingIntro||reduced.matches)return;
 ax=clamp((e.clientX-sx)/W)*2-1;ay=clamp((e.clientY-sy)/H)*2-1;
 if(contact){
  let dx=e.clientX-contact[0],dy=e.clientY-contact[1];if(dx*dx+dy*dy>50)blockTap=true;
  spinTo=contact[2]+dx/W*3;nodTo=Math.max(-.8,Math.min(.8,contact[3]+dy/H*1.65))
 }
});
addEventListener('pointerup',()=>{contact=null;heatAt=t;setTimeout(()=>blockTap=false,300)});
addEventListener('pointercancel',()=>{contact=null;blockTap=false});
q('#screen').addEventListener('click',e=>{if(blockTap){e.stopImmediatePropagation();e.preventDefault()}},true);
function view(dt){
 if(!on&&travel===0&&dolly===0&&!measureDirty)return;
 cameraMove(dt);
 const slow=1-exp(-dt*4.6),v=reduced.matches?0:1;
 if(!contact&&t-heatAt>1.4){spinTo*=exp(-dt*.85);nodTo*=exp(-dt*.96)}
 spin=mix(spin,spinTo,slow);nod=mix(nod,nodTo,slow);
 px=mix(px,showing||!on?0:ax,slow);py=mix(py,showing||!on?0:ay,slow);
 const u=showing?0:(1-camera)*.62*v;
 screenY=(-(portrait?.035:.16)+(portrait?.016:.038)*sin(t*.54)*v+(portrait?.029:.075)*px)*u;
 screenX=((portrait?.088:.024)+.023*cos(t*.59)*v-(portrait?.038:.09)*py)*u;
 distance=Math.max(W,H)*1.95;
 const k=1+.065*sin(Math.PI*clamp((travel-.78)*4.8));
 space.style.transform='translate3d('+(camX-sx-W*.5)+'px,'+(camY-sy-H*.5)+'px,0) perspective('+distance+'px) rotateX('+screenX+'rad) rotateY('+screenY+'rad) scale('+(k*camScaleX)+','+(k*camScaleY)+')';
 if(!on||showing||pendingIntro||running)return;
 space.style.setProperty('--x',(px*W*.009+sin(t*.54)*W*.002*v)+'px');
 space.style.setProperty('--y',(py*H*.011+cos(t*.61)*H*.003*v)+'px');
}
function boundary(x,y){
 x=(x-W/2)*camScaleX;y=(y-H/2)*camScaleY;
 const xx=x*cos(screenY),yy=y*cos(screenX)+x*sin(screenY)*sin(screenX),z=y*sin(screenX)-x*sin(screenY)*cos(screenX),f=distance/(distance-z);
 return [camX+xx*f,camY+yy*f]
}
let riverTime=-1,fxTime=-1;
function paintFilm(){
 if(!W||!H)return;
 makeScenery();
 if(riverTime<0||(!showing&&t-riverTime>(contact?(saving?.047:.031):(saving?.091:.063)))){stream.frame();riverTime=t}
 if(fxTime>=0&&t-fxTime<(showing?.12:saving?.04:.031)&&!contact&&!reduced.matches)return;
 fxTime=t
 C=fx.getContext('2d');C.clearRect(0,0,W,H);
 C.globalCompositeOperation='lighter';
 for(let i=0;i<lights.length;i++){
  let [x,y,r,a]=lights[i],z=.4+.39*sin(a+t*.11),d=1.8/(1.8-z*.36);
  x=((x-W*.5)*d+W*.5+((px+sin(spin)*2)*32+sin(t*.3+a)*8)*z+2*W)%W;
  y=((y-H*.31)*d+H*.31+((py+nod*4)*38+cos(t*.3+a)*12)*z+H)%H;
  if(y>H*.78)continue;
  C.globalAlpha=(.58+.4*sin(t*(.81+r*.21)+a))*clamp((.78-y/H)*7);
  if(r>2.02)diamond(x,y,r*(.96+z*1.6),'#ffe9c4');else oval(x,y,r*.6,r*.6,'#fff1ce');
 }
 C.globalAlpha=1;
 if(!showing)for(let i=0;i<2;i++){
   let k=((t+5.5*i+1.6)%11)/1.45;
   if(k<1){
    C.save();C.translate(W*(i?.82:.37)-k*W*.24,H*(i?.12:.32)+k*H*.11);C.rotate(-.49);
    C.globalAlpha=sin(Math.PI*k);C.fillStyle=linear(0,0,105,0,'#fffdd9','#fffcde00');C.fillRect(0,0,103,1);glow(0,0,6,'#fff9de','#ffeacf00');C.restore()
   }
 }
 if(!showing){
  // A small glint on each ripple, aligned with the moving sunset.
  const source=sun-(px*W*.009+sin(t*.54)*W*.002)*.77+(sun-W*.5)*.048;
  const unit=Math.max(.45,H/680);
  C.fillStyle='#ffd598';
  for(let i=0;i<wave.length;i++){
   let [u,v,len,phase,j]=wave[i];
   if(j>.48)continue;
   const flicker=.5+.5*cos(phase+2.05*t+j*20);
   C.globalAlpha=(.17+.41*flicker)*Math.max(0,1-j*2.08)*(.52+.48*cos(phase*.65+t));
   C.fillRect(source+u+sin(phase+t*.8)*unit*4,v+H*.017+unit*sin(phase+t)*.8,unit*(.42+len*flicker),.55*unit+.44)
  }
  C.globalAlpha=1
 }
 C.globalCompositeOperation='source-over';
 C=machine.getContext('2d');C.clearRect(0,0,W,H);
 if(!showing){
  for(let [i,can] of charms.entries()){
   let g=can.getContext('2d');g.setTransform(2.5,0,0,2.5,0,0);g.clearRect(0,0,96,96);
   let a=t*.97+i*3.92+spin*2.8+px*.51;token(g,48,48,28.5,[0,4,1,2,3][i],a*.80,nod+.16*sin(t+i))
  }
  for(let i=trail.length-1;i>=0;i--){
   let a=trail[i],life=(performance.now()-a.time)*.001;
   if(life>1){trail.splice(i,1);continue}
   C.globalAlpha=(1-life)*.92;diamond(a.x+life*a.dx,a.y-life*20,a.r*(1-life),'#ffe4af')
  }
 }
 C.globalAlpha=1
}
function satellites(){
 if(travel>.91)return;
 C.save();C.globalAlpha=(1-travel)*.78;C.translate(L,Y);C.scale(S,S);C.rotate(-.39);
 for(let i=0;i<2;i++){
  C.beginPath();C.ellipse(0,0,i?170:166,i?76:73,0,0,tau);C.setLineDash(i?[.6,3]:[]);C.lineWidth=i?.44:.32;C.strokeStyle=i?'#fff3c688':'#ffdca2c7';C.stroke()
 }
 for(let i=0;i<9;i++){
  const a=i*tau/9+t*.147,x=166*cos(a),y=73*sin(a);
  let r=1.5+i%3*1.8;
  glow(x,y,r*3,'#ffdf9caf','#faaf3900');diamond(x,y,r,'#ffefc5');
  if(i===0||i===3||i===6){
   C.save();C.translate(x,y);C.rotate(.39);C.setLineDash([]);
   token(C,0,0,i===0?10.1:i===3?9.6:8.4,i===0?1:i===3?4:2,t*.72,.18);C.restore()
  }
 }
 C.restore()
}
// Local coordinates: Y is vertical, +Z faces the camera. The lens points along -X.
const add3=(a,b)=>a.map((x,i)=>x+b[i]),mul3=(a,k)=>a.map(x=>x*k),sub3=(a,b)=>add3(a,mul3(b,-1));
function cross3([a,b,c],[x,y,z]){return [b*z-c*y,c*x-a*z,a*y-b*x]}
function unit3(v){return mul3(v,1/(Math.hypot(...v)||1))}
const EX=[1,0,0],EY=[0,1,0],EZ=[0,0,1],O=[0,0,0];
const rotateY=(a,[x,y,z])=>[cos(a)*x+sin(a)*z,y,-sin(a)*x+cos(a)*z];
const rotateX=(a,[x,y,z])=>[x,cos(a)*y-sin(a)*z,sin(a)*y+cos(a)*z];
const rotateZ=(a,[x,y,z])=>[cos(a)*x-sin(a)*y,sin(a)*x+cos(a)*y,z];
const black=[.087,.094,.104,.41],ebony=[.041,.041,.053,.18],film=[.135,.093,.067,.25],brass=[.62,.352,.148,.88],oldGold=[.379,.212,.112,.76],edge=[.85,.58,.26,.96],bronze=[.23,.136,.086,.65],glass=[.038,.09,.125,.93],lamp=[1,.48,.125,-1],steel=[.33,.31,.27,.83];
const spoolCenters=[[-44,95,0],[54,87,0]],hinge=[0,-42,0],lens=[-136,14,0],meshes=[[],[],[],[]];
let piece=0;
function vertex(p,n,c){meshes[piece].push(...p,...n,...c)}
function quad(a,b,c,d,n,col,nb=n,nc=n,nd=n){
 vertex(a,n,col);vertex(b,nb,col);vertex(c,nc,col);vertex(a,n,col);vertex(c,nc,col);vertex(d,nd,col)
}
function shape(c,axes,dim,material,bevel=0){
 let vecs=axes.map((u,i)=>mul3(u,dim[i]*.5)),short=axes.map((u,i)=>mul3(u,dim[i]*.5-bevel));
 const point=(i,s,j,e,k,f)=>add3(add3(add3(c,mul3(vecs[i],s)),mul3(short[j],e)),mul3(short[k],f));
 for(let i=0;i<3;i++){
  let j=(i+1)%3,k=(i+2)%3;
  for(let a of [-1,1]){
   const p=(b,d)=>point(i,a,j,b,k,d),norm=mul3(axes[i],a);
   quad(p(-1,-1),p(1,-1),p(1,1),p(-1,1),norm,material);
   if(!bevel)continue;
   for(let b of [-1,1]){
    let n=mul3(axes[j],b);
    quad(p(b,1),p(b,-1),point(j,b,i,a,k,-1),point(j,b,i,a,k,1),unit3(add3(norm,n)),material)
   }
  }
 }
 if(bevel)for(let a of [-1,1])for(let b of [-1,1])for(let d of [-1,1]){
  let n=unit3(add3(add3(mul3(axes[0],a),mul3(axes[1],b)),mul3(axes[2],d)));
  for(let p of [point(0,a,1,b,2,d),point(1,b,0,a,2,d),point(2,d,0,a,1,b)])vertex(p,n,material)
 }
}
const block=(x,y,z,w,h,d,m,b=0)=>shape([x,y,z],[EX,EY,EZ],[w,h,d],m,b);
function strut(a,b,w,d,m,bevel=0){
 let dx=sub3(b,a),u=unit3(dx),v=unit3(cross3(EZ,u));
 shape(mul3(add3(a,b),.5),[u,v,EZ],[Math.hypot(...dx),w,d],m,bevel)
}
function turn(c,axis,profile,material,N=40){
 let i=axis===EX?EY:EX,j=cross3(axis,i);
 const radial=a=>add3(mul3(i,cos(a)),mul3(j,sin(a)));
 const P=(r,[z,w])=>add3(add3(c,mul3(axis,z)),mul3(r,w));
 for(let k=0;k<profile.length-1;k++){
  const A=profile[k],B=profile[k+1],dz=B[0]-A[0],dr=B[1]-A[1];
  let n=r=>unit3(sub3(mul3(r,dz),mul3(axis,dr)));
  let r=radial(0);
  for(let l=1;l<=N;l++){
   let s=radial(tau*l/N);
   quad(P(r,A),P(s,A),P(s,B),P(r,B),n(r),material,n(s),n(s),n(r));r=s
  }
 }
}
function cylinder(c,axis,r,h,m,b=.3,N=32){
 let z=h*.5;b=min(b,z*.95);
 turn(c,axis,[[-z,0],[-z,r-b],[-z+b,r],[z-b,r],[z,r-b],[z,0]],m,N)
}
function ring(x,y,z,r,d,w,m,n=48){
 let b=min(.65,w*.32,d*.26),e=d*.5;
 turn([x,y,z],EZ,[[-e,r-w],[-e,r-b],[-e+b,r],[e-b,r],[e,r-b],[e,r-w+b],[e-b,r-w],[-e,r-w]],m,n)
}
const cream=[.97,.897,.737,.16],honey=[1,.733,.36,.49],night=[.105,.196,.289,.31],blue=[.308,.58,.728,.27],mist=[.738,.88,.91,.21],white=[1,.976,.835,.16],dawn=[.984,.488,.28,.33],ink=[.054,.091,.155,.16];
function puff(c,axis,r,h,m){
 let arc=[];for(let j=0;j<=12;j++){let a=Math.PI*(j/12-.5);arc.push([h*sin(a),r*cos(a)])}
 turn(c,axis,arc,m,32)
}
function cushion(x,y,z,w,h,d,r,b,m){
 let loops=[],steps=8;
 for(let a of [-1,1])for(let j=0;j<=5;j++){
  let u=(a<0?5-j:j)*Math.PI/10;let row=[];
  for(let k=0;k<4;k++)for(let l=0;l<=steps;l++){
   let v=Math.PI*.5*(k+l/steps),rr=r-b+b*cos(u);
   let pt=[x+(k===0||k===3?1:-1)*(w/2-r)+rr*cos(v),y+(k<2?1:-1)*(h/2-r)+rr*sin(v),z+a*(d/2-b+b*sin(u))];
   row.push([pt,[cos(u)*cos(v),cos(u)*sin(v),a*sin(u)]])
  }
  loops.push(row)
 }
 for(let i=0;i<loops.length;i++)for(let j=0;j<loops[i].length;j++){
  let n=(j+1)%loops[i].length,[a,an]=loops[i][j],[b,bn]=loops[i][n];
  if(i){let [c,cn]=loops[i-1][n],[e,en]=loops[i-1][j];quad(a,b,c,e,an,m,bn,cn,en)}
  if(!i||i===loops.length-1){let z0=[x,y,a[2]];quad(a,b,z0,z0,[0,0,i?1:-1],m)}
 }
}
function badge(x,y,z,r,s,m,n=4,angle=0){
 let p=i=>[x+cos(angle+Math.PI*.5+Math.PI*i/n)*r*(i%2?.45:1),y+sin(angle+Math.PI*.5+Math.PI*i/n)*r*(i%2?.45:1),z];
 let apex=[x,y,z+s*r*.33];for(let j=0;j<2*n;j++){
 let a=p(j),b=p(j+1);quad(a,b,apex,apex,mul3(unit3(cross3(sub3(b,a),sub3(apex,a))),s),m)}
}
function buildModel(){
 const gild=[.91,.717,.427,.48],milk=[1,.964,.83,.22],pearl=[.75,.868,.9,.21],enamel=[.104,.188,.257,.18],dark=[.049,.096,.146,.23];
 function stroke(x,y,z,X,Y,w,m){strut([x,y,z],[X,Y,z],w,.66,m)}
 function lineLoop(x,y,z,rx,ry,rotation,weight,m,start=0,end=tau,n=56){
  let p=a=>[x+rx*cos(a)*cos(rotation)-ry*sin(a)*sin(rotation),y+rx*cos(a)*sin(rotation)+ry*sin(a)*cos(rotation),z];
  for(let i=0;i<n;i++)strut(p(mix(start,end,i/n)),p(mix(start,end,(i+1)/n)),weight,.47,m)
 }
 piece=0;
 cushion(0,-102,0,157,10,84,5,2.3,dark);
 cushion(0,-97,0,161,4,85,1.95,1.5,gild);
 cushion(0,-92,0,155,7,81,3,2.5,pearl);
 cushion(0,-87,0,143,5,74,2.3,1.3,enamel);
 cylinder([0,-82,0],EY,34,7,gild,1.2,40);
 turn([0,-80,0],EY,[[0,0],[0,32],[4,30],[6,23],[13,16],[24,15],[24,0]],dark,40);
 cylinder([0,-68,0],EY,20,3,gild,.5,36);
 for(let s of [-1,1]){
  cushion(0,-54,37*s,21,48,8,9,2,enamel);
  cylinder([0,-42,42*s],EZ,9,5,gild,1);
  cylinder([0,-42,45*s],EZ,6,2,ink,.65);
  cylinder([0,-42,46*s],EZ,3,2,gild,.5)
 }
 piece=1;
 cushion(2,0,0,154,88,73,12,7,cream);
 cushion(2,0,0,155,89,58,11,4,gild);
 cushion(2,0,0,156,90,54,11,4,enamel);
 cushion(2,0,0,157,91,42,10,3,pearl);
 cushion(2,0,0,158,92,36,10,3,cream);
 for(let s of [-1,1]){
  let z=42*s;
  cushion(1,1,36*s,131,69,4,7,1.6,gild);
  cushion(1,1,38*s,127,65,4,6,1.6,enamel);
  cushion(1,1,39*s,120,58,3,4,1,gild);
  cushion(1,1,40*s,118,56,3,4,1,dark);
  // A warm anchor and cold star, modelled as raised inlay on both cheeks.
  lineLoop(1,1,z,22.7,22.7,0,.76,gild,.24,Math.PI-.24,29);
  lineLoop(1,1,z,22.7,22.7,0,.76,gild,Math.PI+.24,2*Math.PI-.24,29);
  lineLoop(1,1,z,40.5,7.6,.34,.68,pearl);
  for(let dir of [-1,1]){
   for(let j of [-1,0,1])stroke(1+dir*(27+abs(j)*4),1+j*3,z,1+dir*(52-abs(j)*3),1+j*3,j?.45:.8,gild);
   badge(1+dir*22.6,1,z+s,3.35,s,milk);
   badge(1+dir*35,1+dir*16,z+s,2.4,s,milk);
  }
  ring(1,13.4,z+s*1.2,4.1,1.25,1.64,gild,26);
  const relief=z+s*1.67;
  stroke(1,10,relief,1,-13.9,2.8,gild);
  stroke(-8,6,relief,10,6,2.03,gild);
  for(let dir of [-1,1]){
   let p=[1,-13.6];
   for(let j=1;j<=12;j++){
    let a=j/12*Math.PI*.45,q=[1+dir*13.9*sin(a),1-14.6*cos(a)];
    stroke(p[0],p[1],relief,q[0],q[1],2.28,gild);p=q
   }
   stroke(1+dir*14,1,relief,1+dir*9.4,-3.8,1.94,gild);
   stroke(1+dir*14,1,relief,1+dir*16.8,-5.37,1.94,gild)
  }
  badge(1,5.9,z+s*2.32,6.3,s,milk);
  badge(1,-13.5,z+s*1.98,3.45,s,gild);
  for(let x of [-53,55])for(let y of [-21,23])cylinder([x,y,z],EZ,1.4,1.9,gild,.3,12)
 }
 for(let j=0;j<4;j++)block(-78,-31+4*j,0,4,1.6,25,night,.5);
 for(let [x,r,h,m] of [[-76,28,9,gild],[-81,26,8,enamel],[-86,23,4,pearl],[-95,20,17,dark],[-103,21,3,gild],[-109,21,10,enamel],[-114,22,2,pearl],[-119,24,8,enamel],[-124,25,4,gild],[-127,23,3,ink]]){
  cylinder([x,14,0],EX,r,h,m,.8,48)
 }
 for(let x of [-90,-94,-98])cylinder([x,14,0],EX,20.7,1,gild,.26,48);
 turn([-130,14,0],EX,[[-2,18],[-2,22],[-1,23],[1,23],[2,21],[2,18],[-2,18]],gild,60);
 puff([-130,14,0],EX,19,5,[.047,.142,.222,.64]);
 puff([-132.6,14,0],EX,14,3,[.158,.354,.478,.45]);
 puff([-134,14,0],EX,11,2,night);
 puff([-135.3,20,8],EX,2.1,.55,white);
 for(let [i,c] of spoolCenters.entries()){
  let [x,y]=c,R=i?42:49;
  strut([x*.58,35,0],[x,y,0],9,12,enamel,1);
  strut([x*.58,35,7],[x,y,7],2.1,1.4,gild);
  cylinder(c,EZ,R*.73,11,dark,1.5,56);
  for(let s of [-1,1]){
   for(let j of [.48,.62,.68])ring(x,y,5.8*s,R*j,1,.53,enamel,48)
  }
  piece=2+i;
  for(let s of [-1,1]){
   let z=8.7*s;
   ring(x,y,z,R,4.9,5,i?pearl:cream,64);
   ring(x,y,z+2.5*s,R-.45,.96,1.24,gild,64);
   ring(x,y,z+2.5*s,R-4.25,1,.94,gild,64);
   for(let j=0;j<7;j++){
    let a=tau*j/7+.12;
    function v(r,d=0,b=0){return [x+r*cos(a)-d*sin(a),y+r*sin(a)+d*cos(a),z+s*b]}
    strut(v(6),v(R-4),4.25,3,i?pearl:cream,.68);
    strut(v(9,0,1.6),v(R-5,0,1.6),.97,.58,gild);
    for(let dir of [-1,1])strut(v(R*.66),v(R-4,dir*5),1.25,1.85,gild)
   }
   cylinder([x,y,z+s*1],EZ,11,5,gild,.8,32);
   cylinder([x,y,z+s*4],EZ,8,3,enamel,.4,32);
   cylinder([x,y,z+s*6],EZ,4.6,3,pearl,.45,24);
   cylinder([x,y,z+s*8],EZ,2,1.5,gild,.3,16)
  }
  piece=1
 }
 strut([-85,74,0],[-63,43,0],1.45,10,dark);
 strut([94,70,0],[76,32,0],1.5,10,dark);
}
buildModel();
const solid=meshes.map(a=>new Float32Array(a));
meshes.length=0;
let lensSurface=q('#geometry');
const focal=785;
let roll=0,pitch=0,yaw=0,viewAngle=0,frameTransforms=[];
function map3(i,p){
 if(i>1){let c=spoolCenters[i-2];p=add3(c,rotateZ(i===2?theta:theta*1.16,sub3(p,c)))}
 if(i>0)p=add3(hinge,rotateZ(-pitch,sub3(p,hinge)));
 if(!i&&portrait)p=[p[0],p[1]+(p[1]+42)*.52*smooth(travel/.76),p[2]];
 return rotateZ(roll,rotateX(viewAngle,rotateY(yaw,p)))
}
function project3(p){
 let scale=focal/(focal-p[2])*S;return [L+p[0]*scale,Y-p[1]*scale]
}
function matrix3(i){
 let b=map3(i,O);return [...sub3(map3(i,EX),b),...sub3(map3(i,EY),b),...sub3(map3(i,EZ),b),...b]
}
function gpu(){
 const g=lensSurface.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true,depth:true,preserveDrawingBuffer:true});
 if(!g)return null;
 const program=g.createProgram();
 function shader(type,src){let sh=g.createShader(type);g.shaderSource(sh,src);g.compileShader(sh);if(!g.getShaderParameter(sh,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(sh));g.attachShader(program,sh)}
 shader(g.VERTEX_SHADER,`attribute vec3 pos,norm;attribute vec4 color;
 uniform mat3 basis;uniform vec3 offset;uniform vec2 viewport;varying vec4 albedo;varying vec3 N,V;
 void main(){vec3 p=basis*pos+offset;float w=1.-p.z/785.;gl_Position=vec4(p.xy*viewport,-p.z/380.,w);V=p;N=basis*norm;albedo=color;}`);
 shader(g.FRAGMENT_SHADER,`precision highp float;
 varying vec4 albedo;varying vec3 N,V;uniform float heat;
 void main(){
  vec3 n=normalize(N),v=normalize(vec3(0.,0.,785.)-V),r=reflect(-v,n);
  vec3 col=albedo.rgb;float m=albedo.a;
  vec3 k=normalize(vec3(-.8,.94,.67)),back=normalize(vec3(.52,.49,-.64));
  float key=max(dot(n,k),0.), rim=max(dot(n,back),0.);
  float fr=pow(max(0.,1.-abs(dot(v,n))),3.);
  vec3 light=vec3(.63,.641,.675)+vec3(.51,.47,.413)*key+vec3(.29,.24,.18)*rim;
  vec3 spec=vec3(1.,.82,.57)*pow(max(0.,dot(r,k)),18.)+vec3(1.,.79,.49)*.65*pow(max(0.,dot(r,back)),32.);
  float soft=exp(-pow((r.x+.42)*6.,2.))*max(0.,r.y+.18)+.8*exp(-pow((r.y-.65)*10.,2.));
  float edging=pow(abs(r.y+.06)/1.06,9.);
  vec3 chrome=vec3(1.,.84,.62)*(soft*.61+edging*.56)+vec3(.53,.74,.95)*.26*max(0.,r.x);
  vec3 c=col*light+m*(spec*.58+chrome*(.44+col*.5)) +fr*vec3(.87,.60,.34)*(.24+m*.5);
  if(m<0.)c=vec3(1.,.4+.46*heat,.12+.36*heat);
  float noise=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.54);
  gl_FragColor=vec4(c+(noise-.5)*.028,1.);
 }`.replace('pow((r.x+.42)*6.,2.)','pow(abs(r.x+.42)*6.,2.)').replace('pow((r.y-.65)*10.,2.)','pow(abs(r.y-.65)*10.,2.)'));
 g.linkProgram(program);if(!g.getProgramParameter(program,g.LINK_STATUS))throw Error(g.getProgramInfoLog(program));
 g.useProgram(program);g.enable(g.DEPTH_TEST);g.depthFunc(g.LEQUAL);
 const U=k=>g.getUniformLocation(program,k),basis=U('basis'),offset=U('offset'),viewport=U('viewport'),heat=U('heat');
 const attrs=['pos','norm','color'].map(k=>g.getAttribLocation(program,k));
 const buffers=solid.map(m=>{let b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,m,g.STATIC_DRAW);return b});
 return function(){
  g.viewport(0,0,lensSurface.width,lensSurface.height);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
  g.uniform2f(viewport,2/415,2/415);g.uniform1f(heat,power);
  for(let i=0;i<4;i++){
   let mat=frameTransforms[i];g.uniformMatrix3fv(basis,false,mat.slice(0,9));g.uniform3fv(offset,mat.slice(9));
   g.bindBuffer(g.ARRAY_BUFFER,buffers[i]);
   attrs.forEach((a,k)=>{g.enableVertexAttribArray(a);g.vertexAttribPointer(a,k===2?4:3,g.FLOAT,false,40,k*12)});
   g.drawArrays(g.TRIANGLES,0,solid[i].length/10)
  }
 }
}
// Z-buffer rasterizer for browsers without accelerated graphics. Uses the same mesh.
function raster(){
 const ctx=lensSurface.getContext('2d');let n=0,pixels,zs;
 let xy=new Float32Array(9);
 return function(){
  let N=lensSurface.width;
  if(n!==N){n=N;pixels=ctx.createImageData(n,n);zs=new Float32Array(n*n)}
  let buf=pixels.data;buf.fill(0);zs.fill(-1e5);
  for(let i=0;i<4;i++){
   let a=solid[i],m=frameTransforms[i];
   for(let h=0;h<a.length;h+=30){
    for(let j=0;j<3;j++){
     let l=h+j*10,u=a[l],v=a[l+1],w=a[l+2];
     let x=m[0]*u+m[3]*v+m[6]*w+m[9],y=m[1]*u+m[4]*v+m[7]*w+m[10],z=m[2]*u+m[5]*v+m[8]*w+m[11],k=n/415*focal/(focal-z);
     xy[j*3]=n*.5+x*k;xy[j*3+1]=n*.5-y*k;xy[j*3+2]=z
    }
    let ax=xy[0],ay=xy[1],az=xy[2],bx=xy[3],by=xy[4],bz=xy[5],cx=xy[6],cy=xy[7],cz=xy[8];
    let mnX=max(0,Math.ceil(min(ax,bx,cx))),mxX=min(n-1,Math.floor(max(ax,bx,cx))),mnY=max(0,Math.ceil(min(ay,by,cy))),mxY=min(n-1,Math.floor(max(ay,by,cy)));
    let det=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);
    if(abs(det)<.001||mnX>mxX||mnY>mxY)continue;
    let u=a[h+3],v=a[h+4],w=a[h+5],nx=m[0]*u+m[3]*v+m[6]*w,ny=m[1]*u+m[4]*v+m[7]*w,nz=m[2]*u+m[5]*v+m[8]*w;
    if(!i&&portrait){const d=1/Math.sqrt(nx*nx+ny*ny+nz*nz);nx*=d;ny*=d;nz*=d}
    let intensity=.63+.39*max(0,-.53*nx+.83*ny+.5*nz)+.18*max(0,.5*nx+.3*ny-.5*nz)+.08*ny;
    let shine=a[h+9]*(.28*(1-abs(nz))**3+.78*max(0,-.39*nx+.51*ny+.77*nz)**20+.4*exp(-((ny*nz*2-.63)**2)*80));
    let R=(a[h+6]*intensity+shine)*255,G=(a[h+7]*(intensity+.011)+shine*.92)*255,B=(a[h+8]*(intensity+.042)+shine*.81)*255;
    if(a[h+9]<0){R=255;G=132;B=40}
    for(let y=mnY;y<=mxY;y++){
     let d=((by-cy)*(mnX-cx)+(cx-bx)*(y-cy))/det,e=((cy-ay)*(mnX-cx)+(ax-cx)*(y-cy))/det;
     for(let x=mnX;x<=mxX;x++,d+=(by-cy)/det,e+=(cy-ay)/det){
      if(d<-.00001||e<-.00001||d+e>1.00001)continue;
      let idx=y*n+x,zz=cz+d*(az-cz)+e*(bz-cz);if(zz<=zs[idx])continue;
      zs[idx]=zz;idx*=4;buf[idx]=R;buf[idx+1]=G;buf[idx+2]=B;buf[idx+3]=255
     }
    }
   }
  }
  ctx.putImageData(pixels,0,0)
 }
}
let renderModel,software=false;
try{renderModel=gpu()}catch(e){console.warn(e.message)}
if(!renderModel){
 software=true;
 const backup=lensSurface.cloneNode(false);lensSurface.replaceWith(backup);lensSurface=backup;
 renderModel=raster()
}
const projector=q('#projector'),screen=q('#screen'),powerButton=q('#power'),switchButton=q('#switch');
let vw,vh,sx,sy,travel=0,hover=false,drag=0,desire=0,tilt=0,look=0,lineA,lineB,finalPose,visibleAngle=0;
const smooth=x=>clamp(x)**2*(3-2*clamp(x));
let staticSize='',sceneryReady=false;
function makeScenery(){
 if(sceneryReady||!W||!H||vw<12||vh<12)return;
 background();stream.resize();sceneryReady=true
}
function size(){
 vw=innerWidth;vh=innerHeight;if(vw<12||vh<12)return;
 lastBeam=-10;poseAt=-10;lastPose='';
 portrait=vw/vh<1.04;document.body.classList.toggle('portrait',portrait);
 D=min(devicePixelRatio||1,modest?1.42:1.78,Math.sqrt((modest?1040000:1640000)/(vw*vh)));
 placeFilm();planReading();
 Object.assign(space.style,{left:sx+'px',top:sy+'px',width:W+'px',height:H+'px'});
 const metric=W+'/'+H+'/'+D+'/'+portrait;
 if(staticSize!==metric){
  staticSize=metric;sun=W*.315;sceneryReady=false;riverTime=fxTime=-1;
  if(on||travel>0)makeScenery();
  else if('requestIdleCallback' in window)requestIdleCallback(makeScenery,{timeout:360});
  else setTimeout(makeScenery,48);
  initLayer(fx,min(D,1.35));initLayer(machine,min(D,1.14))
 }
 projector.width=Math.round(vw*D);projector.height=Math.round(vh*D);
 projector.getContext('2d').setTransform(D,0,0,D,0,0);
 lightBooth();if(running||pendingIntro)fitFilm();else releaseReel();computeTarget();if(portrait)computeTarget(true);view(1);draw();showWhenPainted()
}
function computeTarget(small=false){
 const W=gateW,H=gateH,sx=gateX,sy=gateY;
 let margin=vw-sx-W;
 S=portrait?verticalScale:min(margin*.00254,vh*.00119);
 L=portrait?vw*.715:sx+W+margin*.565;Y=portrait?verticalY:vh*.628;
 let destination=[sx+W*.5,sy+H*.5];
 if(small){
  L=vw*.754;S=Math.min(vw*.00121,dock/371);
  Y=readTop+readHeight+dock*.519;
  destination=[vw*.5,readTop+readHeight*.5]
 }
 // Aim the projected centre ray at the centre of the screen.
 roll=portrait?-.17:0;viewAngle=portrait?.56:.18;
 pitch=portrait?.66:.065;
 function err(a){
  yaw=a;let at=project3(map3(1,lens)),next=project3(map3(1,[-197,14,0]));
  return Math.atan2(at[1]-next[1],at[0]-next[0])-Math.atan2(at[1]-destination[1],at[0]-destination[0])
 }
 let left=-1.58,right=.58;
 for(let j=0;j<35;j++){let a=(left+right)*.5;if(err(a)>0)left=a;else right=a}
 yaw=(left+right)*.5;
 if(small)smallPose={L,Y,S,yaw,pitch,viewAngle,roll};else finalPose={L,Y,S,yaw,pitch,viewAngle,roll};
}
function pose(){
 let a=readingPose(),u=smooth(travel/.76),arc=sin(Math.PI*u),pivot=smooth((travel-.085)/.69);
 const start=min(vw*.00293,vh*.00229);
 L=mix(vw*.492,a.L,u)+(portrait?-.014:.026)*vw*arc;
 Y=mix(vh*.513,a.Y,u)-vh*.035*arc;
 S=mix(start,a.S,u);
 yaw=mix(.54+drag,a.yaw,pivot);
 roll=a.roll*u;viewAngle=mix(.135+look,a.viewAngle,u);
 pitch=mix(.053,a.pitch,pivot)+arc*.15;
 frameTransforms=[0,1,2,3].map(matrix3);
 const rect=415*S,n=Math.round(min(software?(travel>0&&travel<1?436:760):modest?940:1190,rect*D*(software?1.08:1.07)));
 if(!lensSurface.width||abs(n-lensSurface.width)>156||((travel===0||travel===1&&book===1)&&lensSurface.width!==n)){lensSurface.width=lensSurface.height=n}
 Object.assign(lensSurface.style,{width:rect+'px',height:rect+'px',left:L-rect*.5+'px',top:Y-rect*.5+'px'});
 Object.assign(powerButton.style,{left:L-146*S+'px',top:Y-163*S+'px',width:292*S+'px',height:304*S+'px'});
 let dx=portrait?Math.max(83,vw*.267):a.L,dy=portrait?mix(verticalY+S*38,readTop+readHeight+dock*.55,spread):min(vh*.934,a.Y+S*151+vh*.08);
 Object.assign(switchButton.style,{left:mix(vw*.5,dx,u)+'px',top:mix(vh*.891,dy,u)+'px'});finishControls(dx,dy,u);positionEntry();
}
function rays3(amount,tip){
 const right=camX+W*camScaleX*.5,base=camY+(H*.5+down*spread)*camScaleY;
 const A=portrait?boundary(W*.035,H+down*spread-3):boundary(W-3,H*.957), B=portrait?boundary(W*.965,H+down*spread-3):boundary(W-3,H*.043);
 let [x,y]=tip, reach=smooth((travel-.71)/.195);
 const normal=unit3(sub3(map3(1,lens),map3(1,[-160,14,0])));
 let alpha=atanAxis();function atanAxis(){let b=project3(map3(1,[-193,14,0]));return Math.atan2(y-b[1],x-b[0])}
 const ax=mix(x,A[0],reach),ay=mix(y,A[1],reach),bx=mix(x,B[0],reach),by=mix(y,B[1],reach);
 const dx=S*sin(alpha)*16,dy=S*cos(alpha)*16;
 C.save();C.globalCompositeOperation='lighter';
 let grad=linear(x,y,portrait?x:right,portrait?base:y,'#ffe5af4f','#ffde9e2a','#ffdabf19','#fff2d31a','#ffffed14');
 const beams=(saving||mobileSize())?14:21;
 for(let j=0;j<beams;j++){
  let r=j/beams,edge=.501-r*r*.46;
  C.globalAlpha=amount*(.147+sin(42*t)*.005)*(32/beams);
  C.beginPath();C.moveTo(x-dx,y+dy);C.lineTo(mix(ax,bx,.5-edge),mix(ay,by,.5-edge));C.lineTo(mix(ax,bx,.5+edge),mix(ay,by,.5+edge));C.lineTo(x+dx,y-dy);C.closePath();finish(grad)
 }
 for(let i=0;i<30;i++){
  const v=rays[i],slot=.045+.9*v[1]+.02*sin(t*.4+v[3]*20);
  C.globalAlpha=amount*.037*v[2];C.beginPath();C.moveTo(x,y);C.lineTo(mix(ax,bx,slot),mix(ay,by,slot));C.lineTo(mix(ax,bx,slot+.016),mix(ay,by,slot+.016));C.closePath();finish('#fff0d1')
 }
 for(let v of rays){
  let u=(v[0]+t*(.018+v[3]*.03))%1,slot=v[1];
  C.globalAlpha=amount*Math.sqrt(u)*(.38+.31*sin(t+v[2]*18));
  let X=mix(x,mix(ax,bx,slot),u)+sin(t+v[2]*8)*3,Z=mix(y,mix(ay,by,slot),u)+cos(t+v[1]*19)*2;
  oval(X,Z,v[3]+.21,v[3]+.21,'#fff7cd')
 }
 C.restore()
}
let lastPose='',lastBeam=-10,poseAt=-10;
function draw(){
 if(vw<12||vh<12)return;
 if(!portrait&&on&&travel===1&&camera===1&&!rewind&&!running&&!pendingIntro){
  if(projector.style.visibility!=='hidden'){projector.style.visibility='hidden';q('#flare').style.opacity='0'}
  document.body.classList.add('casting');
  finishControls(vw/2,vh,1);positionEntry();paintFilm();return
 }
 projector.style.visibility='';
 if(travel>.55&&!sceneryReady)makeScenery();
 pose();
 let amount=smooth((travel-.74)/.18);
 if(on&&travel>=.888&&!document.body.classList.contains('casting'))document.body.classList.add('casting');
 if(travel>=.888&&(pendingIntro||running))advanceIntro(performance.now());
 if(amount>0&&!running&&!pendingIntro)paintFilm();
 // The beam and reels are independent of the film dial and interactive star map.
 const parked=travel===1&&book===1&&(camera===1||running&&camera===0)&&!rewind;
 if(parked&&!showing&&t-lastBeam<(saving?.078:.049)&&!reduced.matches)return;
 lastBeam=t;
 C=projector.getContext('2d');C.clearRect(0,0,vw,vh);
 C.save();let foot=project3(map3(0,[0,-101,0]));C.translate(...foot);C.rotate(-roll);C.scale(1,.12+.4*viewAngle);
 glow(0,0,142*S,'#ffe3b84f','#97d7f325','#39211900');oval(0,0,81*S,62*S,'#05060688');C.restore();
 let tip=project3(map3(1,lens));
 if(amount>0&&(portrait||camera<.37))rays3(amount*(portrait?1-.55*camera+spread*.16:1-smooth(camera/.37)),tip);
 satellites();if(travel<1){
  C.globalAlpha=.87*(1-travel);
  for(let v of rays){
   let x=v[0]*vw+sin(t*.3+v[3]*9)*8,y=((v[1]+t*.005*v[3])%1)*vh;
   let n=.25+.58*v[2];if(v[3]<.1)diamond(x,y,n*5,'#fff2c4');else oval(x,y,n,n,'#fff1ca')
  }C.globalAlpha=1
 }
 let key=[yaw,pitch,viewAngle,theta,Math.round(power*22),lensSurface.width].map(v=>v.toFixed(4)).join();
 if((portrait||camera<.45)&&key!==lastPose&&(!parked||showing||!software||t-poseAt>.083||reduced.matches)){renderModel();lastPose=key;poseAt=t}
 const flare=q('#flare');
 flare.style.left=tip[0]+'px';flare.style.top=tip[1]+'px';
 flare.style.width=flare.style.height=S*(amount*55+121)+'px';
 flare.style.opacity=(amount*.85+(1-amount)*(.20+.06*sin(t*2)+(hover?.19:0)))*(portrait?1-camera*.3:1-smooth(camera*2.7));
}
let previous=0,request=0,sleeping=true,deadline=0,slowScore=0,saving=modest,hiddenDoc=!!document.hidden;
function wakeScreen(){
 if(request||hiddenDoc||vw<12||vh<12)return;
 request=requestAnimationFrame(clock)
}
function clock(now){
 request=0;
 if(vw<12||vh<12||hiddenDoc)return;
 const settled=travel===Number(on)&&camera===Number(on)&&book===1&&!measureDirty&&!rewind&&!pendingIntro&&!running;
 if(settled&&((showing&&power>.99&&abs(px)+abs(py)<.006)||reduced.matches)){
  sleeping=true;return
 }
 if(sleeping){previous=now-16.67;sleeping=false;deadline=0}
 const moving=!!contact||travel!==Number(on)||book!==1||measureDirty||on&&camera!==1&&!running||rewind||hover&&!on;
 const interval=1000/(moving?(software||saving?30:60):running?30:on?(saving?24:30):saving?20:24);
 if(now+.8<deadline){wakeScreen();return}
 deadline=now+interval-Math.min(Math.max(0,now-deadline),interval*.45);
 let dt=min(.16,(now-previous)*.001);previous=now;
 if(!reduced.matches)t+=dt;
 const target=Number(on);
 drag=mix(drag,desire,1-exp(-dt*6));look=mix(look,tilt,1-exp(-dt*6));
 rpm=reduced.matches?target:mix(rpm,target,1-exp(-dt*3.5));
 if(rpm<.001)rpm=0;
 power=reduced.matches?target:mix(power,target,1-exp(-dt*6));
 travel=reduced.matches?target:clamp(travel+(on?dt*.76:-dt*.94));
 if(!reduced.matches)theta+=dt*rpm*1.73;
 const begin=performance.now();
 view(dt);draw();
 if(!modest){
  const work=performance.now()-begin;
  slowScore=Math.max(0,Math.min(16,slowScore+(work>19||dt>.062?2:-.25)));
  if(slowScore>9)saving=true;else if(slowScore<1)saving=false
 }
 wakeScreen()
}
document.addEventListener('visibilitychange',()=>{
 hiddenDoc=document.hidden;
 if(hiddenDoc){cancelAnimationFrame(request);request=0;sleeping=true}
 else{filmMoment=performance.now();invalidateReading()}
});
addEventListener('pageshow',()=>{hiddenDoc=document.hidden;invalidateReading()});
reduced.addEventListener?.('change',()=>{sleeping=true;invalidateReading()});

let resizeId;
addEventListener('resize',()=>{clearTimeout(resizeId);resizeId=setTimeout(()=>{if(vw!==innerWidth||vh!==innerHeight)size()},85)});
powerButton.onpointerenter=()=>hover=true;
powerButton.onpointerleave=()=>{hover=false;desire=tilt=0};
powerButton.addEventListener('pointermove',e=>{if(on||reduced.matches)return;desire=clamp(e.offsetX/powerButton.offsetWidth)*.5-.25;tilt=clamp(e.offsetY/powerButton.offsetHeight)*.16-.08});
let lastX=0,lastY=0;
screen.addEventListener('pointermove',e=>{
 if(showing||running||pendingIntro||reduced.matches)return;
 let [x,y]=touchPoint(e);
 if(Math.hypot(x-lastX,y-lastY)>10){lastX=x;lastY=y;trail.push({x,y,dx:Math.random()*16-8,r:2+Math.random()*3,time:performance.now()})}
},{passive:true});
const air=q('#air');
function lightBooth(){
 const z=Math.min(D,1.25,1080/Math.max(vw,vh)),w=air.width=Math.round(vw*z),h=air.height=Math.round(vh*z);
 const c=air.getContext('2d'),m=Math.min(w,h);let state=202612;
 const random=()=>{state=(1664525*state+1013904223)>>>0;return state/4294967296};
 function fall(x,y,r,colors){
  let g=c.createRadialGradient(x,y,0,x,y,r);colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
 }
 c.save();c.translate(w*.34,h*.64);c.rotate(-.36);c.scale(1,.46);
 fall(0,0,w*.86,['#8c583e59','#db936424','#b6653800']);c.restore();
 c.save();c.globalCompositeOperation='lighter';c.translate(w*.52,h*.39);c.rotate(-.42);c.scale(1,.43);
 fall(0,0,w*.64,['#90bcdd19','#8cc7ec10','#46698900']);c.restore();
 const p=c.getImageData(0,0,w,h),a=p.data;
 for(let k=0;k<a.length;k+=4){let v=(random()-.5)*10;a[k+3]=Math.max(0,a[k+3]+v);if(!a[k+3])a[k]=a[k+1]=a[k+2]=0}
 c.putImageData(p,0,0);
 for(let i=0;i<Math.min(2850,480+w*h/570);i++){
  let x=random()*w,y=random()*h,depth=random()**6;
  if(i%3===1)y=h*(.65-.35*x/w+.43*(random()+random()-1));
  c.globalAlpha=(.15+.75*random())*(.29+depth*.7);c.fillStyle= i%3?'#fff3ce':'#a9d4f8';let r=(.33+depth*1.3)*z;c.fillRect(x,y,r,r);
  if(depth>.91&&i%3===0){fall(x,y,r*9,['#ffc48588','#ffdb6a11','#ffc57500']);c.fillStyle='#fff2ce';Cine.star(c,x,y,r*(i%7===0?5.8:2.8))}
 }
 c.globalAlpha=1;c.save();c.translate(w*.5,h*.781);c.scale(1,.146);fall(0,0,m*.45,['#ffdda73b','#b092640f','#de975200']);c.restore()
}
function finishControls(dx,dy,u){
 if(!on)return;
 if(!portrait)again.style.opacity='';
 const step=portrait?Math.min(45,vh*.064):Math.min(45,vh*.05);
 if(portrait){
  const base=mix(Math.min(verticalY+verticalScale*57,vh-29),readTop+readHeight+dock*.55,spread);
  if(!again.hidden){
   again.style.opacity=String(1-spread);switchButton.style.top=base+'px';
   again.style.left=dx+'px';again.style.top=(base-step)+'px'
  }
 }else{
  const y=vh-Math.max(21,(vh-sy-H)*.5);
  if(!again.hidden){
   again.style.top=y+'px';again.style.left=(vw*.5-77)+'px';
   switchButton.style.left=(vw*.5+74)+'px';switchButton.style.top=y+'px'
  }else if(showing){
   switchButton.style.left=vw*.5+'px';switchButton.style.top=y+'px'
  }else if(u>.996){
   switchButton.style.top=Math.min(vh-23,vh*.932)+'px'
  }
 }
}
// The same clock drives all three exposures. Each starts only after the projector is in position.
const lead=q('#leader'),footage=q('#footage'),picture=q('#picture'),dialFrame=q('#dialFrame'),again=q('#again');
let running=false,filmIndex=-1,filmElapsed=0,filmMoment=0,waitAt=0,lastPrinted=-1,focusAfter=false;
let frames=[null,null,null],loadKeys=['','',''],loaded=[false,false,false],spec=Cine.clean(data.reel),pendingIntro=false;
let nextImageTimer=0;
function releaseReel(){
 clearTimeout(nextImageTimer);
 frames.fill(null);loadKeys.fill('');loaded.fill(false);
 if(!running&&!pendingIntro&&picture.width>1){
  for(const canvas of [dialFrame,picture])canvas.width=canvas.height=1
 }
}
function prepareIntro(value){
 spec=value;
 for(let i=0;i<3;i++){
  if(value.shots[i].src===loadKeys[i])continue;
  loadKeys[i]='';frames[i]=null;loaded[i]=false;
  if(filmIndex===i)lastPrinted=-1
 }
 if(running||pendingIntro){const at=Math.max(0,filmIndex);primeShot(at);primeShot(at+1)}
}
function primeShot(i){
 const src=spec.shots[i]?.src;
 if(!src||loadKeys[i]===src)return;
 loadKeys[i]=src;
 const img=new Image();img.decoding='async';
 img.fetchPriority=i<=Math.max(filmIndex,0)?'high':'auto';
 const reveal=()=>{
  if(loadKeys[i]!==src||(!running&&!pendingIntro))return;
  frames[i]=img.naturalWidth?img:null;loaded[i]=true;
  if(filmIndex===i)lastPrinted=-1;
  if(i===0)primeShot(1);
  wakeScreen()
 };
 img.onload=()=>{if(img.decode)img.decode().then(reveal,reveal);else reveal()};
 img.onerror=reveal;img.src=src
}

function stopIntro(reveal){
 if(!running&&!pendingIntro)return;
 pendingIntro=running=false;filmElapsed=0;filmIndex=-1;filmMoment=0;
 lead.hidden=true;lead.inert=true;releaseReel();document.body.classList.remove('count');
 q('#surface').inert=showing||!on;q('#map').inert=showing||!on;
 again.hidden=!on||showing;
 if(reveal&&on&&!showing){
  document.body.classList.add('revealed');if(focusAfter)again.focus({preventScroll:true})
 }
 focusAfter=false
}
function armIntro(){
 if(locked)return;
 rewind=false;
 if(!on||showing)return;
 pendingIntro=true;running=false;filmMoment=0;filmIndex=-1;lastPrinted=-1;waitAt=0;filmElapsed=0;
 document.body.classList.remove('revealed');document.body.classList.add('count');
 lead.hidden=false;lead.inert=false;again.hidden=true;
 q('#surface').inert=true;q('#map').inert=true;
 blockTap=false;contact=null;trail.length=0;
 fitFilm();primeShot(0);
 clearTimeout(nextImageTimer);nextImageTimer=setTimeout(()=>{if(pendingIntro||running)primeShot(1)},380);
 wakeScreen();
 if(travel>=.888)advanceIntro(performance.now())
}
function advanceIntro(now){
 if(!pendingIntro&&!running)return;
 if(pendingIntro){
  pendingIntro=false;running=true;filmMoment=now;waitAt=now;
  filmElapsed=0;filmIndex=0;primeShot(1);primeShot(2);
  if(document.activeElement===again||document.activeElement===switchButton||document.activeElement===powerButton){lead.focus({preventScroll:true});focusAfter=true}
 }
 let delta=Math.min(spec.seconds,Math.max(0,(now-filmMoment)/1000));filmMoment=now;
 if(filmIndex<0)return;
 let shot=spec.shots[filmIndex],waiting=shot.src&&!loaded[filmIndex]&&(now-waitAt)<2200;
 if(!waiting)filmElapsed+=delta;
 if(filmElapsed>=spec.seconds){
  filmElapsed=Math.min(filmElapsed-spec.seconds,.09);filmIndex++;waitAt=now;
  if(filmIndex>2){stopIntro(true);return}
  shot=spec.shots[filmIndex];primeShot(filmIndex);primeShot(filmIndex+1)
 }
 let w=picture.width,h=picture.height,img=frames[filmIndex];
 if(lastPrinted!==filmIndex){
  lastPrinted=filmIndex;
  Cine.backdrop(picture.getContext('2d'),w,h,filmIndex,img,portrait?shot.tall:shot.wide);
  lead.setAttribute('data-frame',String(3-filmIndex));
  lead.setAttribute('aria-label',(3-filmIndex)+(shot.caption?' · '+shot.caption:'')+' · 오프닝 건너뛰기');
  if(!reduced.matches)picture.animate([{opacity:.82,transform:'translateY(-1.5%) scale(1.03)'},{opacity:1,transform:'translateY(0) scale(1)'}],{duration:Math.min(175,110*spec.seconds),easing:'ease-out'})
 }
 const context=dialFrame.getContext('2d');context.clearRect(0,0,w,h);
 const phase=filmElapsed/spec.seconds;
 Cine.frame(context,w,h,filmIndex,reduced.matches?.8:phase,img?spec.place:'center',shot.caption,reduced.matches);
 if(!reduced.matches)footage.style.opacity=filmIndex===2&&phase>.88?String(Math.max(0,(1-phase)/.12)):'1';
 else footage.style.opacity=1
}
function fitFilm(){
 const d=Math.min(2,Math.max(1.1,devicePixelRatio||1),(saving?1080:1450)/Math.max(gateW,gateH));
 for(const canvas of [dialFrame,picture]){canvas.width=Math.round(gateW*d);canvas.height=Math.round(gateH*d)}
 lastPrinted=-1
}
lead.onclick=()=>{focusAfter=document.activeElement===lead;stopIntro(true)};
again.onclick=()=>{if(!rewind){focusAfter=true;rewind=true;wakeScreen()}};
function playFromStart(){
 stopIntro(false);dolly=camera=0;rewind=false;travel=power=rpm=0;page('home');size();page('sky')
}

function urlOK(v){return webAddress(v)}
function link(label,url){
 let a=make('a');a.textContent=label;a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a
}
function rich(node,str){
 let last=0;
 for(const m of str.matchAll(/\*\*([^*\n]+)\*\*|\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)/gi)){
  node.append(str.slice(last,m.index));
  if(m[1]){let b=make('b');b.textContent=m[1];node.append(b)}
  else node.append(urlOK(m[3])?link(m[2],m[3]):m[0]);
  last=m.index+m[0].length
 }
 node.append(str.slice(last))
}
function splitCast(value){
 // A comma in an alias, link label or link destination is part of the text.
 const items=[];let depth=0,begin=0;
 function push(end){let name=value.slice(begin,end).trim();if(name)items.push(name);begin=end+1}
 for(let i=0;i<value.length;i++){
  const ch=value[i];
  if('([（［'.includes(ch))depth++;
  else if(')]）］'.includes(ch))depth=Math.max(0,depth-1);
  else if(!depth&&(ch===','||ch==='，'))push(i)
 }
 push(value.length);return items
}
function catalogOf(value,filter=''){
 const clean=s=>s.normalize('NFC').toLowerCase().replace(/[\s*]/g,'');
 const query=clean(filter),works=[],authors=[],preface=[],after=[];
 let notes=[],saw=false;
 for(const line of value.split(/\r?\n/)){
  let at=line.indexOf('|'),label=at<1?'':line.slice(0,at).trim();
  const names=label?splitCast(line.slice(at+1)):[];
  if(!label||!names.length){
   if(!query||clean(line).includes(query))(saw?notes:preface).push(line);
   continue
  }
  saw=true;
  const isAuthor=label.replace(/^\*\*|^\[/,'').trimStart().startsWith('@');
  if(!query||clean(line).includes(query)){
   const group=isAuthor?authors:works;
   group.push({label,names,notes:query?[]:notes})
  }
  if(query)after.push(...notes);
  notes=[]
 }
 after.push(...notes);
 return {works,authors,preface,after,query}
}
function lineNotes(parent,items){
 if(!items.some(a=>a.trim()))return;
 let n=make('div');n.className='notes';rich(n,items.join('\n').trim());parent.append(n)
}
function addCredits(parent,id,caption,items){
 let jump=q('#jump-'+id);jump.hidden=!items.length;
 jump.querySelector('b').textContent=items.length;
 if(!items.length)return;
 const block=make('section'),h=make('h2'),list=make('dl');
 block.className='creditSect';block.id=id;
 h.textContent=caption;h.tabIndex=-1;
 list.className='credits';
 for(let row of items){
  if(row.notes.some(n=>n.trim())){
   block.append(list.cloneNode(true));list.replaceChildren();lineNotes(block,row.notes)
  }
  const pair=make('div'),title=make('dt'),cast=make('dd'),names=make('ul');
  pair.className='credit';rich(title,row.label);names.setAttribute('role','list');
  for(const text of row.names){
   const name=make('li');rich(name,text);names.append(name)
  }
  cast.append(names);pair.append(title,cast);list.append(pair)
 }
 block.prepend(h);if(list.children.length)block.append(list);
 parent.append(block)
}


const pairAlbum=q('#pairAlbum'),stills=q('#pairStills'),pairDetail=q('#pairDetail');
let openStill=-1,editorStill=-1;
// Keep link labels and destinations intact. Only plain text and emphasis get tag color.
function colorTags(root){
 const textNodes=[];
 const walk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
 while(walk.nextNode()){
  const node=walk.currentNode;
  if(!node.parentElement.closest('a')&&/[#＃]/u.test(node.data))textNodes.push(node)
 }
 for(const node of textNodes){
  const value=node.data,out=document.createDocumentFragment();
  let last=0;
  for(const m of value.matchAll(/(?:https?:\/\/|www\.)\S+|[#＃]([\p{L}\p{M}\p{N}_]+(?:[-·][\p{L}\p{M}\p{N}_]+)*)/giu)){
   if(!m[1]||m.index>last&&/[\p{L}\p{M}\p{N}_&=/%]/u.test(value[m.index-1]))continue;
   const el=make('span');el.className='pinTag';el.textContent='#'+m[1];
   out.append(value.slice(last,m.index),el);last=m.index+m[0].length
  }
  if(last){out.append(value.slice(last));node.replaceWith(out)}
 }
}
function showPairTags(item){
 const row=q('#pairTagLine'),tags=Pairs.tagsOf(item.tags);
 row.replaceChildren();
 for(const tag of tags){
  const span=make('span');span.textContent='#'+tag;row.append(span)
 }
 row.hidden=!tags.length;
 return !!tags.length
}

function leaveAlbum(){
 if(pairAlbum.hidden)return;
 pairAlbum.hidden=true;pairDetail.hidden=true;openStill=-1;
 stills.replaceChildren();q('#pairByline').textContent='';q('#pairTagLine').replaceChildren();pairDetail.removeAttribute('aria-label');q('#pairProse').replaceChildren();
 q('#panel').classList.remove('albumOpen')
}
function setStill(index,clicked=false){
 if(current!=='pair'||!leaf.hidden)return;
 const rows=sectionContent();
 if(!Array.isArray(rows)||rows.length!==3)return;
 const previousStill=openStill;
 openStill=index>=0&&index<3?index:-1;
 Pairs.grid(stills,rows,openStill,chooseStill);
 const item=rows[openStill],hint=q('#pairCue'),byline=q('#pairByline'),prose=q('#pairProse');
 hint.hidden=!!item;pairDetail.hidden=!item;
 if(item){
  const title=Pairs.name(item,openStill);
  pairDetail.setAttribute('aria-label',title+' 소개');
  pairDetail.style.setProperty('--focus',(openStill*100/3+100/6)+'%');
  pairDetail.dataset.cut=openStill;
  const credit=item.credit.trim(),withTags=showPairTags(item);
  byline.hidden=!credit;byline.textContent=credit;
  prose.replaceChildren();prose.hidden=!item.body.trim()&&(!!credit||withTags);
  if(item.body.trim()){rich(prose,item.body);colorTags(prose)}
  else if(!credit&&!withTags){const blank=make('span');blank.className='noProse';blank.textContent='아직 소개글이 없어요.';prose.append(blank)}
  if(previousStill!==openStill&&!reduced.matches){
   pairDetail.getAnimations?.().forEach(item=>item.cancel());
   pairDetail.animate([{opacity:.05,transform:'translateY(-5px)'},{opacity:1,transform:'none'}],{duration:275,easing:'ease-out'})
  }
 }
 if(clicked){
  const main=q('main');
  if(!item)main.scrollTop=0;
  else if(!portrait&&pairDetail.offsetHeight){
   const distance=pairDetail.getBoundingClientRect().top-main.getBoundingClientRect().top+Math.min(102,pairDetail.offsetHeight)-main.clientHeight;
   if(distance>0)main.scrollBy({top:distance+14,behavior:reduced.matches?'instant':'smooth'})
  }
  if(previewMode&&openStill>=0&&typeof parent.selectEditingPair==='function')parent.selectEditingPair(openStill)
 }
 invalidateReading()
}
function chooseStill(i){setStill(i===openStill?-1:i,true)}
function showAlbum(){
 q('#catalog').hidden=true;q('.story').replaceChildren();q('.story').classList.remove('listing');
 q('#caption').hidden=true;q('#caption').textContent='PAIR';
 q('#panel').classList.add('albumOpen');pairAlbum.hidden=false;
 setStill(previewMode?editorStill:openStill)
}
q('#closeStill').onclick=()=>{
 const index=openStill;setStill(-1,true);stills.children[index]?.focus({preventScroll:true})
};

const leaf=q('#leaf'),keyInput=q('#leafPass'),leafEye=q('#leafEye'),leafReply=q('#leafReply'),leafEnter=q('#leafEnter');
let openLeaf=null,leafTurn=0;
function displayLeafKey(show){
 keyInput.type=show?'text':'password';
 leafEye.setAttribute('aria-pressed',show?'true':'false');
 leafEye.setAttribute('aria-label',show?'글 비밀번호 숨기기':'글 비밀번호 보기')
}
function updateLockMarks(){
 const active=keys.filter(k=>data.chapters?.[k]&&openLeaf?.key!==k);
 for(const el of document.querySelectorAll('#map a,#tabs button')){
  const name=el.textContent.trim(),has=active.includes(name.toLowerCase());
  el.classList.toggle('guarded',has);
  if(has)el.setAttribute('aria-label',name+' · 잠긴 글');else el.removeAttribute('aria-label')
 }
}
function resetLeaf(){
 leafTurn++;keyInput.value='';displayLeafKey(false);leafEnter.disabled=false;
 q('#leafNote').textContent='';leafReply.textContent='';leaf.hidden=true;
 q('#panel').classList.remove('awaiting');q('#caption').hidden=false
}
function clearLeaf(){
 leaveAlbum();resetLeaf();
 if(!openLeaf)return;
 openLeaf=null;
 q('.story').replaceChildren();q('.out').replaceChildren();q('#caption').textContent='';
 q('#catalog').hidden=true;q('#catalog input').value='';
 q('#hits').textContent='';q('#jump-works b').textContent='';q('#jump-authors b').textContent=''
}
function requestLeaf(k){
 const packet=data.chapters[k];
 leaveAlbum();resetLeaf();
 q('#panel').classList.add('awaiting');
 q('#caption').hidden=true;q('#caption').textContent=k.toUpperCase()+' · 잠긴 글';
 q('.story').replaceChildren();q('#catalog').hidden=true;q('#catalog input').value='';
 leaf.hidden=false;
 const note=packet?.entryNote||'';
 q('#leafNote').textContent=note;q('#leafNote').hidden=!note.trim();
 keyInput.setAttribute('aria-label',k.toUpperCase()+' 글 비밀번호');
 if(!Vault.available()||!Chapters.packet(packet)){
  leafReply.textContent=!Vault.available()?'HTTPS 주소에서 열어 주세요.':'이 글을 열 수 없어요.';leafEnter.disabled=true
 }
 q('main').scrollTop=0;invalidateReading()
}
leafEye.onclick=()=>{
 displayLeafKey(keyInput.type==='password');keyInput.focus({preventScroll:true})
};
leaf.onsubmit=async e=>{
 e.preventDefault();if(leaf.hidden||locked||leafEnter.disabled||!keys.includes(current))return;
 const key=current,packet=data.chapters?.[key];if(!packet)return;
 const turn=++leafTurn;
 leafEnter.disabled=true;leafReply.textContent='확인 중…';
 try{
  const unlocked=await Chapters.open(key,packet,keyInput.value);
  if(turn!==leafTurn||key!==current||data.chapters?.[key]!==packet)return;
  keyInput.blur();resetLeaf();
  openLeaf={key,content:unlocked.content,packet};
  page(key,true);q('main').scrollTop=0;q('main').focus({preventScroll:true})
 }catch{
  if(turn!==leafTurn)return;
  leafEnter.disabled=false;leafReply.textContent='글 비밀번호를 다시 확인해 주세요.';
  keyInput.focus({preventScroll:true});keyInput.select()
 }
};
function sectionContent(){
 return openLeaf?.key===current?openLeaf.content:data[current]
}
addEventListener('pagehide',()=>{
 if(!previewMode&&data.chapters?.[current]){clearLeaf();requestLeaf(current);updateLockMarks()}
});


function lines(){
 if(!leaf.hidden||!['info','ng','list'].includes(current)||(data.chapters?.[current]&&openLeaf?.key!==current))return;
 const story=q('.story'),index=q('#catalog'),search=q('#catalog input');
 story.replaceChildren();
 const val=sectionContent().body,list=current==='list';
 index.hidden=!list||!val.trim();story.classList.toggle('listing',list);
 if(!val.trim()){let msg=make('div');msg.className='empty';msg.textContent=list?'아직 등록된 이름이 없어요.':'아직 작성된 글이 없어요.';story.append(msg);return}
 if(!list){rich(story,val);return}
 let {works,authors,preface,after,query}=catalogOf(val,search.value);
 const n=works.length+authors.length;
 lineNotes(story,preface);
 addCredits(story,'works','작품명',works);
 addCredits(story,'authors','작가명',authors);
 lineNotes(story,after);
 q('#hits').textContent=query?'검색 결과 '+n+'개':'전체 '+n+'개';
 if(!story.childElementCount){
  let msg=make('div');msg.className='empty';msg.textContent='일치하는 항목이 없어요.';story.append(msg)
 }
}
for(const id of ['works','authors']){
 q('#jump-'+id).onclick=()=>{
  const block=q('#'+id),main=q('main');if(!block)return;
  q('#catalog input').blur();
  block.querySelector('h2').focus({preventScroll:true});
  main.scrollTo({top:main.scrollTop+block.getBoundingClientRect().top-main.getBoundingClientRect().top-6,behavior:reduced.matches?'instant':'smooth'})
 }
}

const admission=q('#admission'),passwordBox=q('#pass'),reply=q('#passStatus'),enter=q('#enter'),eye=q('#seePass');
let checking=false,attempt=0;
const publicLine=typeof envelope.entryNote==='string'?envelope.entryNote:'비밀번호를 입력해 주세요';
const ticketNote=q('#ticketNote');
ticketNote.textContent=publicLine;
ticketNote.hidden=!publicLine.trim();
function measureTicket(){
 if(admission.hidden)return;
 admission.classList.toggle('longNote',publicLine.includes('\n')||publicLine.length>22);
 admission.scrollTop=0
}
function resetAdmission(){
 attempt++;checking=false;passwordBox.value='';passwordBox.type='password';
 eye.setAttribute('aria-pressed','false');eye.setAttribute('aria-label','비밀번호 보기');
 reply.textContent=Vault.available()?'':'HTTPS 주소를 이용해 주세요.';reply.className='';enter.disabled=!Vault.available()
}
eye.onclick=()=>{
 const visible=passwordBox.type==='password';passwordBox.type=visible?'text':'password';
 eye.setAttribute('aria-pressed',visible);eye.setAttribute('aria-label',visible?'비밀번호 숨기기':'비밀번호 보기');passwordBox.focus({preventScroll:true})
};
q('#admit').onsubmit=async event=>{
 event.preventDefault();
 if(!locked||current!=='admission'||checking||!Vault.available())return;
 checking=true;enter.disabled=true;
 const turn=++attempt;
 reply.textContent='확인 중…';reply.className='';
 let record;
 try{
  record=(await Vault.open(envelope,passwordBox.value)).value;
  if(!record.info||!record.ng||!record.list||!Array.isArray(record.links)||!Chapters.valid(record.chapters))throw Error()
 }catch{
  if(turn!==attempt)return;
  checking=false;enter.disabled=false;reply.className='fail';reply.textContent='비밀번호를 다시 확인해 주세요.';
  passwordBox.focus({preventScroll:true});passwordBox.select();return
 }
 if(turn!==attempt||current!=='admission')return;
 passwordBox.blur();resetAdmission();locked=false;data=record;
 prepareIntro(Cine.clean(data.reel));films=bannersOf(data.banners,true);
 page('sky');focusAfter=true;
 if(reduced.matches){armIntro()}else{rewind=true;again.hidden=true;entry.hidden=true;q('#surface').inert=true;document.body.classList.add('count')}
};
function closePrivate(){
 // Rebuild the page without retaining any decoded content or decoded images.
 if(location.hash!=='#home')location.replace('#home');
 document.body.style.visibility='hidden';location.reload()
}
if(isPrivate)addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
const entry=q('#cameoEntry'),cameo=q('#cameoScene'),rollArea=q('#carriage'),track=q('#perfs'),cIndex=q('#cIndex'),allBtn=q('#cAll');
let films=bannersOf(data.banners,true),at=0,hand=null,denyClick=0,allShown=false;
const series=n=>String(n).padStart(2,'0');
function poster(item,lazy=false){
 const matte=make('span'),img=make('img');matte.className='matte';
 img.alt=item.name;img.draggable=false;img.decoding='async';img.referrerPolicy='no-referrer';if(lazy)img.loading='lazy';
 img.onerror=()=>{img.remove();matte.textContent=item.name};
 placePoster(img,item.crop);img.src=item.image;matte.append(img);return matte
}
function filmLink(item){
 const target=item.url?link('',item.url):make('span');
 target.setAttribute('aria-label',item.name+(item.url?' · 새 탭에서 열기':''));
 target.draggable=false;return target
}
function filmPosition(cell,i){
 const z=Math.min(1,Math.abs(i)),angle=i<0?1:-1;
 cell.style.transform='translate3d(-50%,-50%,0) translateX('+(i*93)+'%) translateZ(calc('+(-z)+' * min(8.4cqw,15.5cqh))) rotateY('+(angle*27*z)+'deg) scale('+(1-z*.08)+')';
 cell.style.opacity=String(Math.max(0,1-z*.51-Math.max(0,Math.abs(i)-1)*.49))
}
function populateCell(cell,i){
 const num=(at+i+films.length*2)%films.length,item=films[num],spinner=make('small');
 cell.dataset.pos=i;cell.classList.toggle('center',!i);cell.setAttribute('aria-hidden',!!i);
 if(Math.abs(i)>1){cell.film=null;cell.replaceChildren();filmPosition(cell,i);return}
 if(cell.film!==item){
  cell.film=item;cell.replaceChildren(poster(item),spinner);spinner.textContent='▶　'+series(num+1)+' A';spinner.setAttribute('aria-hidden','true')
 }
 const matte=cell.querySelector('.matte');
 if(!i&&item.url&&!cell.querySelector('a')){
  let a=filmLink(item);a.append(matte);cell.prepend(a)
 }else if(i&&cell.querySelector('a'))cell.querySelector('a').replaceWith(matte);
 filmPosition(cell,i)
}
function updateCaption(){
 const item=films[at],name=filmLink(item);
 name.textContent=item.name;q('#cName').replaceChildren(name);
 q('#cn').textContent=series(at+1)+'　/　'+series(films.length)
}
function setupFilm(selected=0){
 at=Math.min(Math.max(0,selected),films.length-1);hand=null;denyClick=0;
 rollArea.classList.remove('dragging');track.replaceChildren();cIndex.replaceChildren();
 q('#cPrev').hidden=q('#cNext').hidden=films.length<2;
 for(const i of (films.length===1?[0]:[-2,-1,0,1,2])){
  const cell=make('div');cell.className='filmCell';populateCell(cell,i);track.append(cell)
 }
 updateCaption();filmList(false)
}
function wind(step){
 if(allShown||!films.length)return;
 const refocus=track.contains(document.activeElement);
 if(films.length===1)step=0;
 at=(at+step+films.length)%films.length;
 const recycled=[];
 for(const cell of track.children){
  const i=Number(cell.dataset.pos)-step;
  if(Math.abs(i)>2){cell.classList.add('reset');populateCell(cell,-2*Math.sign(i));recycled.push(cell)}
  else populateCell(cell,i)
 }
 if(recycled.length){void track.offsetWidth;recycled.forEach(el=>el.classList.remove('reset'))}
 if(step)updateCaption();
 if(refocus)track.querySelector('.center a')?.focus({preventScroll:true})
}
function filmList(show){
 cameo.classList.toggle('backFilm',allShown&&!show);allShown=show;invalidateReading();rollArea.hidden=q('#cControls').hidden=show;cameo.classList.toggle('allFilms',show);cIndex.hidden=!show;
 allBtn.querySelector('span').textContent=show?'필름으로 보기':'전체 상영작';
 if(!show||cIndex.childElementCount)return;
 for(const item of films){
  const a=filmLink(item),label=make('span');label.textContent=item.name+(item.url?' ↗':'');
  a.append(poster(item,true),label);cIndex.append(a)
 }
 cIndex.scrollTop=0
}
rollArea.addEventListener('pointerdown',e=>{
 if(hand||!e.isPrimary||e.button!==0||films.length<2)return;
 denyClick=0;hand={id:e.pointerId,x:e.clientX,y:e.clientY,width:track.querySelector('.center').offsetWidth,shift:0};
});
rollArea.addEventListener('dragstart',e=>e.preventDefault());
rollArea.addEventListener('pointermove',e=>{
 if(e.pointerId!==hand?.id)return;
 const x=e.clientX-hand.x;
 if(!hand.shift&&(Math.abs(x)<6||Math.abs(x)<Math.abs(e.clientY-hand.y)))return;
 if(!hand.shift){rollArea.setPointerCapture(e.pointerId);rollArea.classList.add('dragging')}
 hand.shift=Math.max(-1,Math.min(1,x/hand.width))||.0001;
 for(const cell of track.children)filmPosition(cell,+cell.dataset.pos+hand.shift)
});
function endSwipe(e){
 if(e.pointerId!==hand?.id)return;
 const shift=hand.shift;hand=null;rollArea.classList.remove('dragging');
 if(shift){
  denyClick=performance.now()+330;
  wind(e.type==='pointerup'&&Math.abs(shift)>.13?-Math.sign(shift):0)
 }
}
addEventListener('pointerup',endSwipe);addEventListener('pointercancel',endSwipe);
rollArea.addEventListener('click',e=>{
 if(e.detail&&performance.now()<denyClick){e.preventDefault();e.stopPropagation();return}
 const i=Number(e.target.closest('.filmCell')?.dataset.pos);if(i)wind(Math.sign(i))
},true);
q('#cPrev').onclick=()=>wind(-1);q('#cNext').onclick=()=>wind(1);
allBtn.onclick=()=>{cameo.classList.remove('isEntering');filmList(!allShown)};q('#cBack').onclick=()=>go('sky');entry.onclick=()=>go('cameo');
function positionEntry(){
 const hidden=again.hidden||!films.length||rewind||!on||showing||camera<.95||locked;
 if(entry.hidden!==hidden)entry.hidden=hidden;
 if(current==='cameo'&&!portrait) {
  const offset=vw<485?Math.min(vw*.33,145):Math.min(vw*.31,213);
  switchButton.style.left=(vw*.5+offset)+'px'
 }
 if(hidden)return;
 const center=vw/2,y=portrait?Math.min(vh-24,sy+H+Math.max(24,Math.min(50,(verticalY-sy-H-verticalScale*139)*.43))):vh-Math.max(22,(vh-sy-H)*.5);
 entry.style.top=y+'px';
 if(!portrait){
  const side=vw<485?Math.min(vw*.33,145):Math.min(vw*.31,213);
  again.style.left=(center-side)+'px';switchButton.style.left=(center+side)+'px'
 }
}

let filmExitTimer=0,filmFadeTimer=0;
function dismissFilm(){
 hand=null;cameo.hidden=true;cameo.inert=true;
 cameo.classList.remove('isEntering','isLeaving','backFilm');
 track.replaceChildren();cIndex.replaceChildren()
}
function changeFilmLayer(next){
 const from=current,body=document.body;
 const entering=next==='cameo'&&from!=='cameo';
 const leaving=from==='cameo'&&next==='sky'&&!reduced.matches;
 clearTimeout(filmExitTimer);clearTimeout(filmFadeTimer);
 body.classList.toggle('toFilm',next==='cameo');
 body.classList.toggle('fromFilm',leaving);
 if(next==='home')body.classList.remove('fastFilm');
 if(next==='cameo'){
  if(!on)body.classList.add('fastFilm');
  cameo.classList.remove('isLeaving','backFilm');
  cameo.classList.toggle('isEntering',entering&&!reduced.matches);
  cameo.hidden=false;cameo.inert=false;
  if(entering)filmFadeTimer=setTimeout(()=>cameo.classList.remove('isEntering'),680);
 }else if(leaving){
  hand=null;cameo.inert=true;
  cameo.classList.remove('isEntering','backFilm');
  cameo.classList.add('isLeaving');
  filmExitTimer=setTimeout(()=>{if(current!=='cameo')dismissFilm()},195);
  filmFadeTimer=setTimeout(()=>body.classList.remove('fromFilm'),510)
 }else if(!cameo.hidden||from==='cameo')dismissFilm()
}


function page(key,refresh=false){
 if(!key||!['home','sky','cameo',...keys].includes(key))key='home';
 if(locked&&key!=='home')key='admission';
 if(isPrivate&&!locked&&key==='home'){closePrivate();return}
 if(key==='cameo'&&!films.length)key='sky';
 if(key!==current||previewMode&&refresh&&openLeaf&&data.chapters?.[key]!==openLeaf.packet)clearLeaf();
 updateLockMarks();
 const gate=key==='admission',cameoMode=key==='cameo',special=gate||cameoMode;
 if(current==='admission'&&!gate)resetAdmission();
 admission.hidden=!gate;changeFilmLayer(key);q('#veil').hidden=special;
 if(gate){resetAdmission();measureTicket()}
 if(!cameoMode)hand=null;
 if(key!=='sky')entry.hidden=true;

 if(key!=='sky')rewind=false;
 const old=current,start=key==='sky'&&!on&&old!=='';
 if(key!=='sky'){stopIntro(false);document.body.classList.remove('revealed')}
 showing=special||keys.includes(key);on=showing||key==='sky';
 if(!on)document.body.classList.remove('casting');document.body.classList.toggle('on',on);document.body.classList.toggle('reading',showing);
 q('#opening').setAttribute('aria-hidden',!on||showing);q('#map').inert=!on;q('#surface').inert=showing;q('#veil').inert=!showing||special;
 let title=on?'영사기 끄기':'영사기 켜기';
 q('#switch').textContent=on?'상영 종료':'상영 시작';q('#power').setAttribute('aria-label',title);
 for(let el of [q('#switch'),q('#power')])el.setAttribute('aria-pressed',on);
 current=key;invalidateReading();
 again.hidden=!on||showing||running||pendingIntro;
 if(special){
  if(cameoMode){setupFilm(previewMode?previewPick:0);if(!previewMode&&old!==key)q('#cBack').focus({preventScroll:true})}
  return
 }
 if(start)armIntro();
 else if(running||pendingIntro){q('#surface').inert=true;q('#map').inert=true}
 if(!showing){
  if(old==='cameo'&&on){entry.hidden=false;entry.focus({preventScroll:true})}
  if(keys.includes(old)&&on)q('#map a[href="#'+old+'"]').focus({preventScroll:true});
  if(!on&&old==='sky')q('#switch').focus({preventScroll:true});return
 }
 const tab=keys.indexOf(key);
 for(let [i,b] of Array.from(document.querySelectorAll('#tabs button')).entries())if(tab===i)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');
 if(old!==key||refresh){
  q('#catalog input').value='';
  if(old!==key){
   q('main').scrollTop=0;q('main').classList.remove('turn');void q('main').offsetHeight;q('main').classList.add('turn');
   if(!previewMode&&old)q('#tabs button[aria-current]').focus({preventScroll:true})
  }
 }
 q('.out').replaceChildren();
 if(data.chapters?.[key]&&openLeaf?.key!==key){requestLeaf(key);return}
 resetLeaf();
 if(key==='pair'){showAlbum();return}
 if(key==='links'){
  q('#caption').textContent='바로가기';q('#catalog').hidden=true;q('.story').replaceChildren();
  for(let v of sectionContent())if(v.label.trim()&&urlOK(v.url.trim()))q('.out').append(link(v.label.trim(),v.url.trim()));
  if(!q('.out').childElementCount)q('.story').textContent='아직 등록된 링크가 없어요.'
 }else{
  q('#caption').textContent=sectionContent().title.trim()||current.toUpperCase();lines()
 }
}
q('#catalog input').oninput=()=>{lines();q('main').scrollTop=0};
q('#catalog input').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)e.target.blur()};
function starBurst(el){
 if(reduced.matches)return;
 const rect=el.getBoundingClientRect(),x=rect.left+rect.width*.5-sx,y=rect.top+rect.height*.5-sy;
 for(let i=0;i<10;i++){
  let a=i*2.4,l=42+Math.random()*80,dot=make('i');
  dot.setAttribute('aria-hidden','true');dot.style.cssText='position:absolute;pointer-events:none;z-index:8;display:grid;place-items:center;width:0;height:0;color:#ffe5af;line-height:0;text-shadow:0 0 8px #ffa744;left:'+x+'px;top:'+y+'px;font:normal '+(4+Math.random()*10)+'px Georgia';
  dot.textContent='✦';screen.append(dot);
  dot.animate([{opacity:1,transform:'scale(1.35)'},{transform:'translate('+l*cos(a)+'px,'+l*sin(a)+'px) scale(.15)',opacity:0}],{duration:530+Math.random()*350,easing:'cubic-bezier(.11,.62,.18,1)'}).onfinish=()=>dot.remove()
 }
}
function go(key){
 if(locked&&key!=='home')key='sky';
 if(previewMode){parent.selectStar(key);return}
 if(location.hash==='#'+key)page(key);else location.hash=key
}
let curve=q('#map path');
for(let f of [.1,.21,.28,.41,.48,.59,.76,.86,.94]){
 let v=curve.getPointAtLength(curve.getTotalLength()*f),dot=make('span');
 dot.style.left=v.x+'%';dot.style.top=v.y+'%';q('#map').append(dot)
}
q('#power').onclick=q('#switch').onclick=()=>go(on?'home':'sky');
q('#back').onclick=()=>go('sky');
q('#veil').onclick=e=>{if(e.target===q('#veil'))go('sky')};
for(let b of document.querySelectorAll('#tabs button,#map a'))b.onclick=e=>{e.preventDefault();if(b.tagName==='A')starBurst(b);go(b.textContent.trim().toLowerCase())};
function step(d){go(keys[(keys.indexOf(current)+d+keys.length)%keys.length])}
q('#prev').onclick=()=>step(-1);q('#next').onclick=()=>step(1);
addEventListener('keydown',e=>{
 if(booth.inert)return;
 if(locked){
  if(e.key==='Escape'&&on){e.preventDefault();go('home')}
  else if(e.key===' '&&!on&&e.target===document.body){e.preventDefault();go('sky')}
  return
 }
 if(current==='cameo'){
  if(e.altKey||e.ctrlKey||e.metaKey)return;
  if(e.key==='ArrowLeft')wind(-1);
  if(e.key==='ArrowRight')wind(1);
  if(e.key==='Escape'){e.preventDefault();if(allShown)filmList(false);else go('sky')}
  return
 }
 if((running||pendingIntro)&&(e.key==='Escape'||e.key===' ')){e.preventDefault();stopIntro(true);return}
 if(e.key==='Escape'&&current==='pair'&&!pairAlbum.hidden&&openStill>=0){e.preventDefault();q('#closeStill').click();return}
 if(e.key==='Escape'&&e.target===q('#catalog input')){if(e.target.value){e.preventDefault();e.target.value='';lines();q('main').scrollTop=0}else e.target.blur();return}
 if(e.key==='Escape'&&on){go(showing?'sky':'home');return}
 if(e.target.tagName==='INPUT'||e.altKey||e.ctrlKey||e.metaKey)return;
 if(showing&&e.key==='ArrowLeft')step(-1);if(showing&&e.key==='ArrowRight')step(1);
 if(!showing&&e.key===' '&&e.target===document.body){e.preventDefault();go(on?'home':'sky')}
});
addEventListener('hashchange',()=>{if(!previewMode)page(location.hash.slice(1))});

page(locked?'home':(null||location.hash.slice(1)||'home'));
if(on)travel=power=rpm=dolly=camera=1;
size();wakeScreen();
}
