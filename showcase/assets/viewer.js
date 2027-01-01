(()=>{
function E(tag,t='',c=''){let a=document.createElement(tag);a.textContent=t;a.className=c;return a}
function B(t,f){let a=E('button',t);a.onclick=f;a.type='button';return a}
document.querySelectorAll('pre').forEach((pre,i)=>{
let host=pre.closest('.diff-card')||pre,file=host.querySelector('.diff-head span')?.textContent.trim()||'sample-'+i+'.txt',raw=pre.textContent.trimEnd()
let w=E('section','','mac'),h=E('div'),tools=E('div'),p=E('div','','mpane'),l=E('div'),f=E('div'),title=E('strong',file),q=E('input'),pos=E('small'),index=0,fold=true,symbol=false,active
w.append(h,tools,p,l,f);host.replaceWith(w);p.tabIndex=0
title.append(E('small',/function /.test(raw)?'JavaScript · Diff':'Text · Sample'))
let reset=B('×',()=>{q.value='';w.className='mac';fold=true;symbol=false;draw()}),shrink=B('−',()=>w.classList.toggle('fold')),zoom=B('↗',()=>w.classList.toggle('wide')),copy=B('Copy',async()=>{try{await navigator.clipboard.writeText(raw);copy.textContent='Copied'}catch{copy.textContent='Use download'}setTimeout(()=>copy.textContent='Copy',1500)})
reset.title='Reset view';shrink.title='Collapse or restore';zoom.title='Expand or restore'
let lights=E('span');lights.append(reset,shrink,zoom);h.append(lights,title,copy)
let lines=raw.split('\n').map((v,n)=>({v,n,k:/^\s*(\/\/|#|\/\*|\*)/.test(v)?'Comments':/^\s*(\+|\[PASS\]|\[OK\]|CHECK:)/.test(v)?'Added / passed':/^\s*(-|\[FAIL\]|FORBID:)/.test(v)?'Removed / guarded':/return|DONE:|=>/.test(v)?'Output':'Context'}))
let top=B('Top',()=>p.scrollTop=0),end=B('Bottom',()=>p.scrollTop=p.scrollHeight),exact=B('Symbol',()=>{symbol=!symbol;draw()}),comments=B('',()=>{fold=!fold;draw()})
q.type='search';q.placeholder='Find in source';q.setAttribute('aria-label',q.placeholder);pos.setAttribute('aria-live','polite');exact.title='Whole symbols in active code only'
tools.append(q,pos,B('↑',()=>move(-1)),B('↓',()=>move(1)),exact,top,end)
if(lines.some(x=>x.k==='Comments'))tools.append(comments)
function nav(){top.hidden=p.scrollTop<1;end.hidden=p.scrollHeight<=p.scrollTop+p.clientHeight+1}
p.onscroll=nav;new ResizeObserver(nav).observe(p)
function go(x){if(x)p.scrollTop+=x.getBoundingClientRect().top-p.getBoundingClientRect().top-18}
function move(d){let a=[...p.querySelectorAll('mark')],n=a.length;index=n?(index+d+n)%n:0;pos.textContent=q.value?(n?index+1+'/'+n:'0/0'):lines.length+' lines';a.forEach((x,i)=>x.classList.toggle('cur',i===index));go(a[index])}
function select(r){active?.classList.remove('sel');active=active===r?null:r;active?.classList.add('sel');go(active)}
function draw(){
p.replaceChildren();l.replaceChildren();index=0;active=null;comments.textContent=fold?'Show comments':'Fold comments';exact.setAttribute('aria-pressed',symbol)
let term=q.value.replace(/[.*+?^$(){}|[\]\\]/g,'\\$&'),re=term&&new RegExp(symbol?'(?<![\\w$])'+term+'(?![\\w$])':term,'gi'),groups={}
for(let {v,n,k} of lines){
if(fold&&k==='Comments'){if(lines[n-1]?.k!==k)p.append(B('··· Show comment block',()=>comments.click()));continue}
let r=E('div'),c=E('code');r.dataset.kind=k;r.append(B(String(n+1),()=>select(r)),c);p.append(r);(groups[k]??=[]).push(r)
let z=0;if(re&&(!symbol||!['Comments','Removed / guarded'].includes(k)))for(let m of (symbol?v.split('//')[0]:v).matchAll(re)){c.append(v.slice(z,m.index),E('mark',m[0]));z=m.index+m[0].length}c.append(v.slice(z))}
for(let [k,a] of Object.entries(groups)){let b=B(k+' · '+a.length,()=>select(a[(a.indexOf(active)+1)%a.length]));b.dataset.kind=k;l.append(b)}
move(0);nav()}
q.oninput=draw;w.onkeydown=e=>{if(e.key==='Escape')reset.click();if(e.target===q&&e.key==='Enter'){e.preventDefault();move(e.shiftKey?-1:1)}if((e.ctrlKey||e.metaKey)&&e.key==='f'){e.preventDefault();q.focus()}}
document.addEventListener('click',e=>{if(!w.contains(e.target))select(null)})
let url=URL.createObjectURL(new Blob([raw],{type:'text/plain'})),link=E('a','Download'),open=E('a','Open file');link.href=open.href=url;link.download=file;open.target='_blank';f.append(open,link)
for(let ide of ['VS Code','PyCharm'])f.append(B(ide,()=>{let d=E('dialog','','help');d.append(E('h3','Open in '+ide),E('p','Download '+file+' and choose File → Open in '+ide+'. Your download path stays private.'),link.cloneNode(true),B('Close',()=>d.close()));document.body.append(d);d.onclose=()=>d.remove();d.showModal()}))
draw()
})
})();
;(()=>{
for(let btn of document.querySelectorAll('[data-info-toggle]')){
 let tip=document.getElementById(btn.getAttribute('aria-describedby'));if(!tip)continue
 document.body.append(tip);tip.classList.add('portal')
 function place(){if(tip.hidden)return;let r=btn.getBoundingClientRect(),h=tip.offsetHeight
 tip.style.left=Math.max(10,Math.min(innerWidth-tip.offsetWidth-10,r.x-80))+'px'
 tip.style.top=Math.max(8,Math.min(innerHeight-h-8,r.bottom+10+h>innerHeight?r.top-h-10:r.bottom+10))+'px'}
 document.addEventListener('click',place);window.addEventListener('scroll',place,true);window.addEventListener('resize',place)
}
let dest=document.querySelector('.hero-cta-row')
if(dest){let a=document.createElement('a');a.href='https://github.com/sudo-thoth';a.textContent='GitHub ↗';a.target='_blank';a.rel='noopener';a.className='source-link';dest.append(a)}
})()
