(()=>{
const buttons=[...document.querySelectorAll('[data-flow]')],box=document.querySelector('.detailbox');
if(!box)return;
function activate(i){
 buttons.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)));
 let h=document.createElement('b'),p=document.createElement('p'),next=document.createElement('button');
 const t=document.querySelectorAll('.steps article')[i];
 h.textContent=buttons[i].dataset.value;
 p.textContent='0'+(i+1)+' / '+t.querySelector('h3').textContent;
 next.textContent=i===3?'Restart ↺':'Next step →';next.onclick=()=>{activate((i+1)%4);box.lastElementChild.focus({preventScroll:true})};
 box.replaceChildren(h,p,next)
}
buttons.forEach((b,i)=>b.onclick=()=>activate(i));activate(0)
})();
(()=>{
const gallery=document.querySelector('.portrait-row,.stills');if(!gallery)return;
const a=document.createElement('div');a.className='page-turn';a.innerHTML='<button aria-label="Previous screen">←</button><output>01 / 03</output><progress max="3" value="1"></progress><button aria-label="Next screen">→</button>';gallery.after(a);
const slide=()=>gallery.children[1].offsetLeft-gallery.children[0].offsetLeft;
const current=()=>Math.round(gallery.scrollLeft/slide());
a.querySelectorAll('button').forEach((btn,i)=>btn.onclick=()=>gallery.scrollTo({left:((current()+(i?1:2))%3)*slide(),behavior:document.documentElement.dataset.motion==='paused'?'instant':'smooth'}));
gallery.onscroll=()=>{a.querySelector('output').value='0'+(current()+1)+' / 03';a.querySelector('progress').value=current()+1}
})();
document.querySelectorAll('.formats button').forEach((b,i)=>b.onclick=()=>{b.closest('.nativecase').classList.toggle('large',!!i);document.querySelectorAll('.formats button').forEach(t=>t.setAttribute('aria-pressed',String(b===t)))})
