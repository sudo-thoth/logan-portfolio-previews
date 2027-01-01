(() => {
  const clusters=[
    ['Sources','#66f0ff','Sample voice note → transcript → revision-bound source excerpt. Each dot can refer back to its originating record.'],
    ['Projects','#68f2a8','Sample release project groups a checklist, test note, and reviewed action while retaining their individual origins.'],
    ['Memory','#c495ff','A working-memory record can preserve useful context and its source. Revisions and review status govern later organization.'],
    ['Activity','#ffd392','Pulses illustrate a capture, lookup, proposed tag, or result. They represent observable events in the sample workflow.']
  ];
  const hosts=[...document.querySelectorAll('[data-brain],[data-desk="brain"]')];
  if(!hosts.length) return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  hosts.forEach(host=>{
    const compact=host.hasAttribute('data-brain');
    host.innerHTML='<div class="show-canvas"><canvas role="img" aria-label="Rotating holographic brain with cyan, green, purple, and amber node clusters"></canvas><span class="brain-label">THOTH · Sample workspace graph</span></div>';
    if(!compact){
      const panel=document.createElement('div');
      panel.className='brain-controls';
      panel.innerHTML='<div class="desk-actions">'+clusters.map((c,i)=>'<button data-cluster="'+i+'" aria-pressed="'+(i===0)+'">'+c[0]+'</button>').join('')+'<button data-rotate>Pause rotation</button><button data-turn>Rotate 45°</button></div><div class="desk-card" aria-live="polite" data-cluster-info></div>';
      host.append(panel);
    }
    const canvas=host.querySelector('canvas'), context=canvas.getContext('2d');
    if(!context) return;
    let selected=compact?-1:0, angle=.55, paused=reduced.matches, visible=true, previous=0, lastFrame="";
    let rng=463;
    const random=()=>((rng=Math.imul(rng,1664525)+1013904223|0)>>>0)/4294967296;
    const dots=[];
    for(const side of [-1,1]){
      for(let i=0;i<650;i++){
        const v=random()*2-1, t=random()*Math.PI*2, f=Math.sqrt(1-v*v);
        const ripple=.89+.07*Math.sin(15*t+8*v)+.035*Math.cos(37*t-9*v);
        const x=side*(.055+.49*Math.abs(Math.cos(t)*f)*ripple);
        const y=.54*v*ripple+.11*Math.sin(t);
        const z=.8*Math.sin(t)*f*ripple;
        dots.push({x,y,z,group:(z>.16?0:z<-.21?2:y>0?1:3),size:random()});
      }
    }
    for(let i=0;i<75;i++){
      const t=random()*Math.PI*2, depth=random();
      dots.push({x:.15*Math.cos(t)*(1-depth*.7),y:-.44-depth*.35,z:-.08+.14*Math.sin(t),group:3,size:random()});
    }
    if (Array.isArray(window.thothAtlasPoints)) {
      dots.length=0;
      for (const [x,y,z] of window.thothAtlasPoints) {
        dots.push({x:x*.59,y:y*.59,z:z*.59,group:(z>.28?0:z<-.32?2:y>0?1:3),size:random()});
      }
    }
    const edges=[];
    for(let i=0;i<dots.length;i+=3){
      let cell=null, min=.014;
      for(let j=i+1;j<dots.length;j++){
        const a=dots[i],b=dots[j], d=(a.x-b.x)**2+(a.y-b.y)**2+(a.z-b.z)**2;
        if(d<min){min=d;cell=j;}
      }
      if(cell!==null) edges.push([i,cell]);
    }
    const update=()=>{
      const description=host.querySelector('[data-cluster-info]');
      if(description) description.textContent=clusters[selected][2];
      const rotate=host.querySelector('[data-rotate]');
      if(rotate) rotate.textContent=paused?'Resume rotation':'Pause rotation';
      host.querySelectorAll('[data-cluster]').forEach(button=>button.setAttribute('aria-pressed',String(Number(button.dataset.cluster)===selected)));
    };
    host.addEventListener('click',e=>{
      const b=e.target.closest('button');
      if(!b) return;
      if(b.hasAttribute('data-cluster')) selected=Number(b.dataset.cluster);
      if(b.hasAttribute('data-rotate')) paused=!paused;
      if(b.hasAttribute('data-turn')) angle+=Math.PI/4;
      update();
    });
    if('IntersectionObserver' in window) new IntersectionObserver(entries=>visible=entries[0].isIntersecting).observe(canvas);
    const draw=(time)=>{
      requestAnimationFrame(draw);
      if(!visible || document.hidden){previous=time;return;}
      if(time-previous<38) return;
      if(!paused && document.documentElement.dataset.motion!=='paused') angle+=Math.min(time-previous,45)*.00048;
      previous=time;
      const bounds=canvas.getBoundingClientRect(), dpr=Math.min(devicePixelRatio,2);
      const width=Math.round(bounds.width*dpr), height=Math.round(bounds.height*dpr);
      if(!width||!height) return;
      const frameKey=[angle,selected,width,height].join(":");
      if(frameKey===lastFrame) return;
      lastFrame=frameKey;
      if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
      const w=width/dpr,h=height/dpr;
      context.setTransform(dpr,0,0,dpr,0,0);context.clearRect(0,0,w,h);
      const scale=Math.min(w*.43,h*.53), c=Math.cos(angle),s=Math.sin(angle);
      const cy=h*.49;
      context.strokeStyle='#81d8ee29';context.lineWidth=.7;
      for(const r of [.22,.34,.46]){
        context.beginPath();context.ellipse(w*.5,h*.80,w*r,h*.074,0,0,Math.PI*2);context.stroke();
      }
      const coords=dots.map(p=>{
        const x=c*p.x+s*p.z, depth=-s*p.x+c*p.z, y=p.y+depth*.25;
        const perspective=1+depth*.24;
        return {x:w*.5+x*scale*perspective,y:cy-y*scale*perspective,d:depth,p};
      });
      context.lineWidth=.48;
      for(const [i,j] of edges){
        const a=coords[i],b=coords[j];
        context.globalAlpha=a.p.group===selected?.65:.33;
        context.strokeStyle=clusters[a.p.group][1];
        context.beginPath();context.moveTo(a.x,a.y);context.lineTo(b.x,b.y);context.stroke();
      }
      coords.sort((a,b)=>a.d-b.d);
      for(const v of coords){
        const highlighted=selected<0||selected===v.p.group, pulse=(!paused&&document.documentElement.dataset.motion!=='paused')?Math.sin(v.p.size*24+angle*4):0;
        context.globalAlpha=Math.min(1,(highlighted?.73:.3)+v.d*.25+pulse*.12);
        context.fillStyle=clusters[v.p.group][1];
        const r=.6+v.p.size*(highlighted?1.55:.65);
        if(highlighted&&v.p.size>.976){
          const glow=context.createRadialGradient(v.x,v.y,0,v.x,v.y,9);
          glow.addColorStop(0,clusters[v.p.group][1]);glow.addColorStop(1,'transparent');
          context.fillStyle=glow;context.fillRect(v.x-9,v.y-9,18,18);
          context.fillStyle=clusters[v.p.group][1];
        }
        context.beginPath();context.arc(v.x,v.y,r,0,Math.PI*2);context.fill();
      }
      context.globalAlpha=1;
    };
    update();requestAnimationFrame(draw);
  });
})();
