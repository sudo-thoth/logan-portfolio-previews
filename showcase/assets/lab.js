(()=>{
const $=s=>document.querySelector(s), slug=document.body.dataset.case, host=$('#instrument');
const fmt=x=>Number(x).toFixed(1);
const draw=(s,v)=>'<svg viewBox="0 0 320 154" class="illustration" aria-hidden="true">'+s+'</svg>';
const line=(v,t='#9efab4')=>'<polyline stroke="'+t+'" stroke-linecap="round" stroke-linejoin="round" stroke-width="3" fill="none" points="'+v.map((n,i)=>(8+304*i/(v.length-1))+','+(140-n)).join(' ')+'"/>';
const wave=(n,c,w=0)=>Array.from({length:n},(_,i)=>'<rect x="'+(i*318/n+1)+'" y="'+(77-(w+Math.abs(Math.sin(i*.71)*Math.cos(i/11))*50))+'" rx="2" width="'+(310/n-1)+'" height="'+(2*w+Math.abs(Math.sin(i*.71)*Math.cos(i/11))*100)+'" fill="'+c+'"/>').join('');
const chart=(i=0)=>draw([28,56,84,112,140].map(y=>'<path d="M6 '+y+'H314" stroke="#ffffff22"/>').join('')+line([20,61,48,84,50,75,89,112,81,126].slice(i), 'var(--tint)')+line([42,52,34,63,27,38,60,76,63,90].slice(i),'#8498bc'));
const map=alt=>draw('<path d="M0 5L320 128M-15 33L319 155M0 68L230 154M2 111L130 155M138 0L89 154M74 0L44 154M292 0L240 154M12 152L22 0M189 154L235 5" stroke="#485879" stroke-width="7"/><path d="M187 -5Q160 120 320 84" fill="none" stroke="#155577" stroke-width="18"/><path d="'+(alt?'M52 116L70 32L270 108L294 26':'M52 116L59 90L178 138L217 35L285 62L294 26')+'" fill="none" stroke="var(--tint)" stroke-width="6" stroke-linejoin="round"/><circle cx="294" cy="26" r="7" fill="#fff"/><path fill="white" d="M41 131L54 102L62 134L52 128Z"/>');
const card=(a,b)=>'<div class="field"><span>'+a+'</span><b>'+b+'</b></div>';
const action=(k,t)=>'<button type="button" data-cmd="'+k+'">'+t+'</button>';
const graphic=(id,i=0)=>i===2 && id==='route'?draw('<path d="M38 117Q62 11 159 72T280 26" stroke="var(--tint)" stroke-width="4" stroke-dasharray="8 6" fill="none"/>'+[[38,117],[159,72],[280,26]].map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="10" stroke="white" stroke-width="3" fill="#152139"/>').join('')):i===1&&id==='thoth'?draw('<g stroke="var(--tint)" fill="none" stroke-width="4"><rect x="55" y="12" width="67" height="125" rx="14"/><rect x="198" y="12" width="67" height="125" rx="14"/><path stroke-dasharray="6 6" d="M123 70H198"/></g>'):i===2&&['thoth','bug'].includes(id)?chart(2):({route:map(i===1),thoth:draw(wave(54,'var(--tint)',3)),plant:draw('<path d="M160 151 Q122 51 216 19" fill="none" stroke="#bcf692" stroke-width="5"/><path d="M152 118Q73 119 62 43Q154 37 152 118M158 86Q149 10 252 11Q238 92 158 86" fill="#67bd8d"/><path d="M100 67L155 123M157 85L219 36" stroke="#a7fd94" stroke-width="3"/>'),fantasy:draw(['#a5acff','#66ddd0'].map((c,k)=>'<rect x="12" y="'+(33+52*k)+'" width="'+(k?230-i*4:248)+'" height="34" rx="8" fill="'+c+'"/>').join('')),bug:draw(wave(40,'#ff8476',4)),locklab:chart(i)})[id]||chart(i);
for(const lab of document.querySelectorAll('[data-mobile]')){
 const content=lab.querySelector('.device-content'), id=lab.dataset.mobile;
 function inject(){if(!content.querySelector('.illustration'))content.querySelector('h3')?.insertAdjacentHTML('afterend',graphic(id,Array.from(lab.querySelectorAll('[data-screen]')).findIndex(b=>b.dataset.screen===content.querySelector('h3').textContent)))}
 inject();new MutationObserver(inject).observe(content,{childList:true});
 const strip=$('.portrait-row');
 if(strip)Array.from(lab.querySelectorAll('[data-screen]')).slice(0,3).forEach((b,i)=>{
 b.click();const clone=lab.querySelector('.device-shell').cloneNode(true);
 clone.setAttribute('inert','');clone.setAttribute('aria-hidden','true');clone.querySelectorAll('[id]').forEach(n=>n.removeAttribute('id'));
 clone.querySelector('h3').insertAdjacentHTML('afterend',graphic(id,i));
 const fig=document.createElement('figure');fig.append(clone);fig.insertAdjacentHTML('beforeend','<figcaption>0'+(i+1)+' &nbsp; '+b.dataset.screen+'</figcaption>');strip.append(fig)
 });lab.querySelector('[data-device-reset]').click()
}
if(!host)return;
let q={},room=12,done='', log=[];
let practicing=false, reference=false;
const reversible=['cutout','luma'].includes(slug);
const undo=[], redo=[];
const snapshot=()=>({q:{...q},log:[...log],done});
function remember(){
 if(!reversible)return;
 undo.push(snapshot());
 redo.length=0;
}
function restore(from,to){
 if(!from.length)return;
 to.push(snapshot());
 ({q,log,done}=from.pop());
 reference=false;
}
function previewControls(original,edited){
 return '<div class="practice-controls" role="group" aria-label="Preview edits">'+
  '<button type="button" class="preview-mode" data-cmd="original" aria-pressed="'+reference+'"><span class="edit-thumb" aria-hidden="true">'+original+'</span>Original</button>'+
  '<button type="button" class="preview-mode" data-cmd="edited" aria-pressed="'+!reference+'"><span class="edit-thumb" aria-hidden="true">'+edited+'</span>Edits</button>'+
  '<button type="button" data-cmd="undo" '+(undo.length?'':'disabled')+'>Undo</button>'+
  '<button type="button" data-cmd="redo" '+(redo.length?'':'disabled')+'>Redo</button></div>';
}
const check=(id,label)=>'<label><input type="checkbox" data-flag="'+id+'" '+(q[id]?'checked':'')+'> '+label+'</label>';
const slider=(id,min,max,n,suffix)=>'<label>'+id+' <output>'+(q[id]??n)+suffix+'</output><input aria-label="'+id+'" type="range" data-slide="'+id+'" min="'+min+'" max="'+max+'" value="'+(q[id]??n)+'"></label>';
const cases={
tracksmith(){
 const a=q.alt?'Night Drive · Live':'Night Drive',m=['Artwork','Audio','Title'].filter(k=>q[k]);
 return [draw(wave(70,'var(--tint)',4))+card('Incoming','Night Drive · 3:42')+card('Library',a+' · '+(q.alt?'4:51':'3:43')),action('alt','Switch candidate')+action('match',q.match?'Undo confirmation':'Confirm match')+'<p>Choose what to replace</p>'+['Title','Audio','Artwork'].map(k=>check(k,k)).join('')+action('commit','Apply to sample')+card('Review',done|| (q.match?m.length+' fields selected':'Awaiting confirmation'))+log.map(t=>card('History',t)).join('')]
},
vibeforge(){
 return ['<div class="proto '+(q.dark?'midnight':'')+'"><strong>'+(q.team?'Team planner':'Daily notes')+'</strong>'+['Brief','Review','Handoff'].map((t,i)=>card(t,q.team?['Design','Engineering','QA'][i]:'0'+(i+1))).join('')+'</div>',check('team','Collaborative workspace')+check('dark','Dark interface')+action('save','Save revision')+log.map((v,i)=>action('rev'+i,'Restore v'+(i+1)+' · '+(v.team?'Team':'Notes')+' / '+(v.dark?'dark':'light'))).join('')+card('Local versions',log.length)]
},
medquery(){
 const records=[['A01',33,1],['A02',52,3],['A03',48,2],['A04',61,1],['A05',26,4]];
 const rows=records.filter(r=>r[1]>=(q.Age??45)&&(!q.repeat||r[2]>1));
 return [slider('Age',18,65,45,'+ years')+check('repeat','More than one visit')+card('Plan','age ≥ '+(q.Age??45)+(q.repeat?' AND visits > 1':''))+action('run','Run sample query'),q.run?card('Synthetic matches',rows.length)+rows.map(r=>action('row'+r[0],r[0]+' · age '+r[1]+' · visits '+r[2])).join('')+(done?card('Source','Sample encounter log / '+done):''):'Review the filter before running the query.']
},
exportmind(){
 const data=['Discuss routing with [name]','Sketch a map legend','Email [name] the beta build'];
 return [data.map((x,i)=>card('0'+(i+1),q.mask&& (i===0||q.all)?x.replace('[name]','••••'):x)).join(''),card('Selection','[name]')+check('mask','Mask the first match')+check('all','Apply to similar text')+card('Tokens hidden',q.mask?(q.all?2:1):0)+'<p>The original sample stays intact. Clear the checkbox to compare.</p>']
},
livilens(){
 const a=q.bird?['Northern cardinal','Red crest','Woodland edge']:['Belted kingfisher','Blue crest','Riverbank'];
 return [(q.location?map(q.bird):draw('<path d="M12 136L300 113" stroke="#876f56" stroke-width="7"/><path d="M52 124L104 86Q129 71 145 42L146 7L181 25L206 52L268 57L205 68Q207 135 151 128L116 111L61 144Z" fill="'+(q.bird?'#fe675e':'#589bce')+'"/><circle cx="187" cy="45" r="5"/><path d="M148 60L205 69L190 86L139 79Z" fill="#fff"/>'))+card('Guide',a[0]),action('bird','Switch species')+action('location',q.location?'Show field plate':'Show sample map')+card('Field mark',a[1])+card('Habitat',a[2])+action('sight','Log observation')+log.map(v=>card('Sighting',v)).join('')]
},
luma(){
 const frame=marked=>'<span class="markup preview-frame">'+map(false)+(marked?'<i></i>':'')+'</span>';
 const marked=!reference&&q.ink;
 return [frame(marked)+card('Frame',marked?'Turn flagged':'Original'),
 previewControls(frame(false),frame(q.ink))+action('ink','Toggle ink annotation')+action('saveframe','Save to report')+
 log.map((v,i)=>card('Frame '+(i+1),v)).join('')+'<p>The original remains available while you review annotations.</p>']
},
cutout(){
 const frame=(mask,scale)=>'<span class="cut '+(mask?'alpha':'')+'"><span style="width:'+scale+'%">'+graphic('plant')+'</span></span>';
 const edited=frame(q.mask,q.Scale??80);
 const original=frame(false,80);
 return [reference?original:edited,
 previewControls(original,edited)+check('mask','Preview transparent background')+slider('Scale',35,100,q.Scale??80,'%')+
 card('Preview',reference?'Original leaf':'Current edits')+'<p>Use the checkerboard to inspect the edge. Original shows the unedited sample.</p>']
},
'voice-lab'(){
 const start=q.Offset??35;
 return [draw('<rect x="12" y="33" width="150" height="33" rx="7" fill="#a0abff"/><rect x="'+(12+start*2)+'" y="85" width="100" height="33" rx="7" fill="#70e1bc"/><rect x="'+(12+start*2)+'" y="30" width="'+Math.max(0,150-start*2)+'" height="93" fill="#ff858565"/>')+card('Turn A','0 – 750 ms')+card('Turn B',start*10+' – '+(start*10+500)+' ms'),slider('Offset',25,100,35,' × 10 ms')+card('Overlap',Math.max(0,750-start*10)+' ms')+card('Silence',Math.max(0,start*10-750)+' ms')+'<p>Slide the second voice past the end of the first turn.</p>']
},
wumpus(){
 if(!practicing)return [
  card('Practice lobby','Hunt the Wumpus')+card('Players','Solo practice'),
  '<p>Enter the existing sample cave. Use its clues to move or take a shot.</p>'+action('begin','Start practice')
 ];
 return ['<div class="cave">'+Array.from({length:25},(_,i)=>'<i class="'+(room===i?'you':'')+'">'+(room===i?'◆':i===8&&done?'W':'·')+'</i>').join('')+'</div>',card('Clue',done||([3,7,9,13].includes(room)?'You hear breathing nearby':'Start one step east of center. Listen north.'))+check('shoot','Shoot on next move')+['North','East','South','West'].map((s,i)=>action('move'+i,s)).join('')+action('lobby','Return to practice lobby')]
},
sundara(){
 return ['<div class="sunset"><strong>S U N D A R A</strong><small>'+(q.sent?'Thank you for subscribing':'Coming soon')+'</small></div>',action('valid',q.valid?'Use incomplete address':'Use sample address')+card('Address',q.valid?'reader@example.test':'reader@')+action('subscribe','Subscribe in demo')+card('Form',done||'Ready')+'<p>This preview sends no data.</p>']
},
'brother-app'(){
 const i=q.page||0;return ['<img class="bro" src="../assets/brother-'+['today','calendar','settings'][i]+'.webp" alt="Sample planning screen">',['Today','Calendar','Settings'].map((n,i)=>action('page'+i,n)).join('')+check('task','Finish a sample task')+card('Sample tasks remaining',q.task?1:2)+'<p>The task counter is a separate exercise. The screenshots preserve the original app interface.</p>']
}};
function render(){
 let [l,r]=cases[slug]();host.innerHTML='<div>'+l+'</div><div>'+r+'</div>'; 
}
host.addEventListener('click',e=>{
 const b=e.target.closest('[data-cmd]');if(!b)return;const k=b.dataset.cmd;
 if(k==='original'||k==='edited'){reference=k==='original';}
 else if(k==='undo'){restore(undo,redo);}
 else if(k==='redo'){restore(redo,undo);}
 else if(k==='begin'||k==='lobby'){
  practicing=k==='begin';q={};room=12;done='';
 }
 else if(k.startsWith('move')){if(done)return;let d=+k[4],next=room+[-5,1,5,-1][d];if(next<0||next>24||(Math.abs(next%5-room%5)>1))return;
 if(q.shoot)done=next===8?'You found the Wumpus!':'Missed. Try again.';else if(next===8)done='The Wumpus found you.';else room=next}
 else if(k==='save')log.push({...q});
 else if(k.startsWith('rev'))q={...log[+k.slice(3)]};
 else if(k.startsWith('row'))done=k.slice(3);
 else if(k.startsWith('page'))q.page=+k[4];
 else if(k==='sight')log.push(q.bird?'Cardinal':'Kingfisher');
 else if(k==='saveframe'){remember();log.push(!reference&&q.ink?'With annotation':'Original');}
 else if(k==='ink'){remember();q.ink=!q.ink;reference=false;}
 else if(k==='commit'){const fields=['Title','Audio','Artwork'].filter(x=>q[x]);done=!q.match?'Confirm a match first':!fields.length?'Select fields first':'Applied';if(done==='Applied'){log.push((q.alt?'Live':'Studio')+' · '+fields.join(', '));q={}}}
 else if(k==='subscribe'){q.sent=q.valid;done=q.valid?'Confirmed':'Check the address'}
 else{done='';q[k]=k==='run'||!q[k];if(k==='alt')q.match=false;if(k==='valid')q.sent=false}
 render();
 const nextFocus={begin:'move0',lobby:'begin'}[k]||k;
 const focused=host.querySelector('[data-cmd="'+nextFocus+'"]:not(:disabled)');
 (focused||host.querySelector('[data-cmd="edited"]'))?.focus({preventScroll:true});
});
host.addEventListener('keydown',e=>{
 if(!e.target.matches('.preview-mode')||!['ArrowLeft','ArrowRight'].includes(e.key))return;
 e.preventDefault();
 host.querySelector(e.target.dataset.cmd==='original'?'[data-cmd="edited"]':'[data-cmd="original"]').click();
});
host.addEventListener('change',e=>{
 const {flag,slide}=e.target.dataset;
 if(!flag&&!slide)return;
 const key=flag||slide;
 remember();reference=false;
 q[key]=flag?e.target.checked:+e.target.value;
 q.run=false;
 if(slug!=='wumpus')done='';
 render();
 host.querySelector('[data-'+(flag?'flag':'slide')+'="'+key+'"]')?.focus({preventScroll:true});
});
$('#clearSample').onclick=()=>{
 q={};room=12;log=[];done='';practicing=false;reference=false;undo.length=0;redo.length=0;render();
};
render();
})();
