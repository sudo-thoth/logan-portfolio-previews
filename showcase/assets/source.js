(()=>{
const box=document.querySelector('.sv');if(!box)return;
const select=q=>box.querySelector(q),expand=select('[data-expand]'),frame=select('iframe'),holder=box.parentNode;
function toggle(){
 const active=box.classList.toggle('expanded');
 if(!frame){if(active)document.body.append(box);else holder.querySelector('.guide').after(box)}
 expand.textContent=active?'Close ×':'Expand ↗';expand.focus({preventScroll:true})
}
expand.onclick=toggle;
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&box.classList.contains('expanded'))toggle()});
if(frame){select('[data-reload]').onclick=()=>frame.src=frame.src;return}
const list=[...box.querySelectorAll('[data-shot]')],img=select('img'),stage=select('.svstage');
let idx=0,start=null;
function size(){img.classList.toggle('tall',img.naturalHeight>img.naturalWidth*1.45)}
img.onload=size;
function show(i){
 idx=(i+list.length)%list.length;const btn=list[idx];
 list.forEach(b=>b.setAttribute('aria-pressed',String(btn===b)));
 select('[data-full]').href=img.src=btn.dataset.url;img.alt=btn.textContent;
 select('.svpage').textContent=String(idx+1).padStart(2,'0')+' / '+String(list.length).padStart(2,'0');
 if(img.complete)size()
}
list.forEach((b,i)=>b.onclick=()=>show(i));
document.querySelectorAll('[data-jump]').forEach(b=>b.onclick=()=>{show(+b.dataset.jump);box.scrollIntoView({block:'center'});list[idx].focus({preventScroll:true})});
box.querySelectorAll('[data-next]').forEach(b=>b.onclick=()=>show(idx+1));select('[data-prev]').onclick=()=>show(idx-1);
box.onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();show(idx+(e.key==='ArrowRight'?1:-1))}};
stage.ontouchstart=e=>start=e.touches.length===1?e.touches[0].clientX:null;
stage.ontouchend=e=>{if(start===null)return;let diff=e.changedTouches[0].clientX-start;if(Math.abs(diff)>60)show(idx-Math.sign(diff));start=null};show(0)
})();
