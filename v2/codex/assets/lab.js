(()=>{
let $=s=>document.querySelector(s), box=$('[data-case]'), params=new URLSearchParams(location.search)
if(box){
let k=box.dataset.case, buttons=[...box.querySelectorAll('.topics button')],log=[],i=0
function apply(a,record=false){i=a;let t=buttons[i].textContent;buttons.forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
if(k==='patriot'){$('.trim').style.stroke=['#455362','#226853','#e49057','#fff'][i];$('#out').textContent=t+' gutters and downspouts · Illustrative finish. Confirm the physical swatch before ordering.'}
if(k==='seedful'){if(record)log.unshift(t);$('#out').textContent=log.length?'Monstera · '+['Check the root zone before watering.','Check moisture again in two days.','Let the soil drain before checking again.'][i]+' Recent checks · '+log.slice(0,5).join(' / '):'Monstera · No observations yet.'}
if(k==='pax'){let area=+$('#area').value;$('#out').textContent=t+' · '+area+' sq ft. Site visit checklist — '+['appliance openings, utility positions, cabinetry','post locations, drainage, railing height','setbacks, foundation, roof connection'][i]+'. Allow '+Math.ceil(area*11/10)+' sq ft of surface material with 10% extra in this sample.'}
}
buttons.forEach((b,j)=>b.onclick=()=>apply(j,true));if($('#area'))$('#area').oninput=()=>apply(i)
$('#reset').onclick=()=>{log=[];if($('#area'))$('#area').value=200;apply(0)};apply(0)}
if(!$('#cut'))return
let cut=$('#cut');if(params.has('line')&&Number.isFinite(+params.get('line')))cut.value=params.get('line')
function plot(){let v=+cut.value,hits=0;$('#proj').textContent=v;$('#threshold').setAttribute('d','M0 '+(140-v*4)+' H360');document.querySelectorAll('[data-total]').forEach(r=>{let ok=+r.dataset.total>v;hits+=+ok;r.setAttribute('fill',ok?'#38e0bf':'#586597')});$('#hits').textContent=hits+' / 10 above';$('#share').textContent='Copy sample link'}
cut.oninput=plot;plot()
$('#share').onclick=async()=>{let u=new URL(location.href);u.hash='';u.searchParams.set('line',cut.value);try{await navigator.clipboard.writeText(u.href);$('#share').textContent='Copied ✓'}catch{prompt('Sample link',u.href)}}
let cards=[...document.querySelectorAll('.project-card')],saved=new Set(),tabs=[],group='All'
try{saved=new Set(JSON.parse(localStorage.getItem('lt-pins')||'[]'))}catch{}
function filter(g){group=g;let n=0;tabs.forEach(t=>t.setAttribute('aria-pressed',t.textContent===g));cards.forEach(c=>{c.parentElement.hidden=!(g==='All'||g===c.dataset.group||g==='Saved'&&saved.has(c.pathname));n+=+!c.parentElement.hidden});count.textContent=n?n+' projects':'Use ☆ to save a project on this device.'}
for(let g of ['All','Websites','Apps','Other Work','Saved']){let b=document.createElement('button');b.className='chip';b.textContent=g;b.onclick=()=>filter(g);tabs.push(b);$('#topics').append(b)}
let count=document.createElement('small');count.setAttribute('aria-live','polite');$('#topics').append(count)
cards.forEach(c=>{let unit=document.createElement('div'),b=document.createElement('button');unit.className='unit';c.replaceWith(unit);unit.append(c,b);b.className='saveit';b.setAttribute('aria-label','Save '+c.querySelector('h3').textContent);function update(){b.textContent=saved.has(c.pathname)?'★':'☆';b.setAttribute('aria-pressed',saved.has(c.pathname))}update();b.onclick=()=>{let id=c.pathname;if(saved.has(id))saved.delete(id);else saved.add(id);try{localStorage.setItem('lt-pins',JSON.stringify([...saved]))}catch{}update();filter(group)}});filter('All')
let dlg=document.createElement('dialog');dlg.className='tourbox';document.body.append(dlg)
let tasks={
'locklab':'Add a row with a projection below its line. Sort by delta, then run the check.',
'patriot':'Switch the finish and watch both the gutter and downspouts change.',
'seedful':'Log two different soil readings and compare the next action.',
'pax':'Choose a deck and change the area. See how the materials allowance moves.',
'thoth-ios':'Step through pairing and compare the two phones’ connection states.',
'paqmap':'Compare the route in phone and CarPlay modes.',
'bugbite':'Switch from idle to capture and look for the clipping indicator.',
'wokbeta':'Follow one entry from intake to forecast and settlement.',
'dvh-dashboard':'Compare the two plans at 40 Gy, then open the D95 calculation.',
'parking-ticket-prototype':'Follow the sample ticket from lookup to the payment screen.'
}
let ix=0;function slide(){let c=cards[ix];dlg.innerHTML='<small>PROJECT '+(ix+1)+' / '+cards.length+'</small><h2>'+c.querySelector('h3').textContent+'</h2><p>'+c.querySelector('.project-summary').textContent+'</p><p><strong>Try it</strong> · '+tasks[c.pathname.split('/').pop().split('.')[0]]+'</p><a href="'+c.href+'">Try this project ↗</a><br><br><button>Previous</button><button>Next</button><button>Close</button>';dlg.querySelectorAll('button').forEach((b,j)=>b.onclick=()=>{if(j===2)return dlg.close();ix=(ix+(j?1:-1)+cards.length)%cards.length;slide()})}$('#tour').onclick=()=>{slide();dlg.showModal()}
})();
