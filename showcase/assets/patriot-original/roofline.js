// Adapted from the published Patriot Services page. The rendering algorithm and palette are retained.
const plyGemFinishes={"Black":"#000000","Dark Bronze":"#463c33","Musket Brown":"#5f5244","Royal Brown":"#50392c","London Brown":"#695a4b","Evergreen":"#315b3d","Russet Red":"#895349","Charcoal Grey":"#74756b","English Wedgewood":"#79888d","Terra Bronze":"#6d6d5b","Montana Suede":"#7b7462","Jefferson Tan":"#b0a593","Scottish Thistle":"#a0a99a","Rugged Canyon":"#958a75","Pebblestone Clay":"#aaa891","Harbor Grey":"#9aa098","Everest":"#a1b3b7","Wicker":"#c8bca7","Tuscan Olive":"#bac2a9","Victorian Grey":"#c2c7c2","Sandtone":"#dfd0b3","Silver Grey":"#cbd0c7","Desert Sand":"#d8d1ba","Almond":"#e7e2ca","Classic Cream":"#f6f1cc","Cameo":"#fff6dd","Linen":"#f8f4e4","30° White (Medium Gloss)":"#f4f3ee","80° White (High Gloss)":"#f5f9f1"};
const finishes=plyGemFinishes;
const list=document.getElementById('swatches'),choice=document.getElementById('color-choice');
const canvas=document.getElementById('roofline');
const ctx=canvas.getContext('2d',{willReadFrequently:true}),photo=new Image();
let selected='80° White (High Gloss)',base,frame;
const rgb=Object.fromEntries(Object.entries(finishes).map(([k,v])=>[k,v.slice(1).match(/../g).map(x=>parseInt(x,16))]));
function paint(finish){
  const description='Previewing '+finish;
  choice.textContent=description;
  canvas.setAttribute('aria-label',angles.children[angle].textContent+', '+tone.value+' '+material.value+'. '+description);
  if(!base)return;
  const pixels=frame.data;
  pixels.set(base);
  for(let m=0;m<metal.length;m+=3){
    const i=metal[m],target=rgb[finish],light=metal[m+2];
    for(let j=0;j<3;j++){
      pixels[i+j]=Math.max(24,target[j])*Math.min(1,light)+Math.max(0,light-1)*(255-target[j])*.72;
    }
  }
  ctx.putImageData(frame,0,0);
}
const angles=document.getElementById('angles'),material=document.getElementById('cladding'),tone=document.getElementById('wall-tone');
const walls={
  Brick:{'Red brick':'a8563e','White brick':'eeeae2','Burgundy':'793d37','Buff':'cdab81','Brown brick':'785044','Grey brick':'98928c','Charcoal':'494744'},
  'Horizontal siding':{White:'efefea','Light grey':'bdc3c5',Sand:'cbb89e',Sage:'8e9b84','Coastal blue':'648097',Navy:'34475b',Charcoal:'444a50'},
  'Board and batten':{White:'f5f1e8',Black:'303437','Soft grey':'b9b9b3',Olive:'7b8265',Navy:'34475b',Taupe:'a59484'},
  Stucco:{Ivory:'efe6d4',White:'f4f4f0',Sand:'dbbd99',Terracotta:'c08063',Taupe:'a79583',Grey:'999fa2'}
};
const closeup=new Image(),savedTones={};
let angle=0,sourcePixels,metal=[];
const status=document.getElementById('preview-status');
const retry=document.getElementById('retry-preview');
const images=new Map([[photo,'./house.webp'],[closeup,'./roofline.webp']]);
const failed=new Set();
const currentImage=()=>angle===3?closeup:photo;
let retryNumber=0;
function loadImage(image){
  failed.delete(image);
  image.src=images.get(image)+(retryNumber?'?retry='+retryNumber:'');
}
function updateStatus(){
  const image=currentImage();
  const hasFailed=failed.has(image);
  retry.hidden=!hasFailed;
  status.textContent=image.naturalWidth?'':hasFailed?'The reference image did not load.':'Loading the reference image…';
  canvas.hidden=!image.naturalWidth;
}
function resetPreview(){
  material.selectedIndex=0;
  for(const key of Object.keys(savedTones))delete savedTones[key];
  updateTones();
  angle=0;
  selected='80° White (High Gloss)';
  showView();
  commit();
}
for(const image of images.keys()){
  image.addEventListener('load',showView);
  image.addEventListener('error',()=>{
    failed.add(image);
    if(image===currentImage())showView();
  });
}
retry.addEventListener('click',()=>{
  retryNumber++;
  loadImage(currentImage());
  updateStatus();
});
document.getElementById('reset-preview').addEventListener('click',resetPreview);
function updateTones(){
  tone.replaceChildren(...Object.keys(walls[material.value]).map(name=>new Option(name,name)));
  if(savedTones[material.value])tone.value=savedTones[material.value];
}
updateTones();
function noise(x,y){
  let n=Math.imul(x,374761393)+Math.imul(y,668265263);
  n=Math.imul(n^(n>>>13),1274126177);
  return ((n^(n>>>16))>>>0)/4294967296-.5;
}
// Align courses with the two receding walls in the corner photograph.
function wallPixel(i,x,y,shade,color,kind){
  const depth=angle===2?1-Math.abs(x-620)*.00091:1;
  const unit=[6,13,19,68][angle];
  const u=(angle===2?(x-620)/depth+2000:x)/unit;
  const v=((y-380)/depth+500)/unit;
  const grain=noise(x,y);
  let value=1,mortar=0;
  if(kind==='Brick'){
    const row=Math.floor(v),col=u/3.1+(row%2)*.5;
    const joint=Math.min(v-row,(col-Math.floor(col))*3.1);
    mortar=Math.min(1,Math.max(0,(.15-joint+grain*.055)*14));
    value=.96+noise(Math.floor(col),row)*(color[0]>220?.09:.24)+grain*.12+noise(x>>2,y>>1)*.075;
    if(color[0]>220)mortar*=.65;
    if(joint<.19)value*=.85;
  }else if(kind==='Horizontal siding'){
    const t=v/2.1%1;
    value=t<.055?.64:.87+.15*t;
  }else if(kind==='Board and batten'){
    const t=u/4.6%1;
    value=t<.025?.65:t<.14?1.05:t<.18?.76:.96;
  }else value=.98+grain*.13;
  for(let c=0;c<3;c++)base[i+c]=shade*(color[c]*value*(1-mortar)+mortar*(color[0]>220?198:163-c*6));
}
function buildExterior(){
  if(!sourcePixels)return;
  const color=walls[material.value][tone.value].match(/../g).map(v=>parseInt(v,16));
  base=sourcePixels.slice();metal=[];
  for(let i=0;i<base.length;i+=4){
    const r=base[i],g=base[i+1],b=base[i+2],x=i/4%1200,y=Math.floor(i/4800);
    const close=angle===3;
    const roof=angle===0?y>182&&y<250:angle===1?y>110&&y<190:angle===2?y>Math.abs(x-620)*.32&&y<115+Math.abs(x-620)*.34:false;
    const pipe=angle===0?y<401&&y>210&&[53,803,1136].some(a=>Math.abs(x-a)<12):angle===1?x<110&&y>135:y>40&&Math.abs(x-643)<49;
    if(close&&y>430&&(y<505||(x>562&&x<773))){
      wallPixel(i,x,y,Math.min(1,.77+(y-430)*.002),color,material.value);
    }else if(!close&&g-Math.max(r,b)>22&&g-b>32&&g>48){
      wallPixel(i,x,y,Math.min(1.03,g/242),color,material.value);
    }else if((close||roof||pipe)&&g-r>16&&b-r>12&&g>b*.57){
      metal.push(i,0,(g+b)/(close?385:425));
    }else if((close||roof)&&r-g>12&&b-g>6){
      metal.push(i,1,(r+b)/(close?350:420));
    }
  }
  paint(selected);canvas.hidden=false;
}
function showView(){
  [...angles.children].forEach((b,n)=>b.setAttribute('aria-pressed',String(n===angle)));
  const image=currentImage();
  updateStatus();
  if(!image.naturalWidth){sourcePixels=undefined;base=undefined;return;}
  const h=image.naturalHeight/(angle===3?1:3);
  ctx.drawImage(image,0,(angle===3?0:angle*h)+2,image.naturalWidth,h-4,0,0,1200,600);
  frame=ctx.getImageData(0,0,1200,600);sourcePixels=frame.data.slice();
  buildExterior();
}
[...angles.children].forEach((b,n)=>b.onclick=()=>{angle=n;showView();});
material.onchange=()=>{updateTones();buildExterior();};
tone.onchange=()=>{savedTones[material.value]=tone.value;buildExterior();};
for(const image of images.keys())loadImage(image);
showView();
const picker=document.getElementById('finish-picker');
for(const name of Object.keys(finishes).sort())picker.add(new Option(name,name));
picker.onchange=()=>{if(picker.value){selected=picker.value;commit();}};
function commit(){
  picker.value=selected;
  paint(selected);
  for(const b of list.children){
    const active=selected===b.title;
    b.setAttribute('aria-pressed',String(active));
  }

}
for(const [name,color] of Object.entries(finishes)){
  const b=document.createElement('button');
  b.type='button';b.style.backgroundColor=color;b.title=name;b.setAttribute('aria-label',name);
  b.onfocus=()=>paint(name);
  b.onpointerenter=e=>{if(e.pointerType!=='touch')paint(name);};
  b.onblur=b.onpointerleave=()=>paint(selected);
  b.onclick=()=>{selected=name;commit();};
  list.append(b);
}

commit();
