(() => {
  const clean=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const button=(name,key)=>'<button type="button" data-job="'+key+'">'+name+'</button>';
  const badge=name=>'<span class="result-badge">'+clean(name)+'</span>';
  const panel=(headline,body)=>'<section class="desk-card"><h3>'+headline+'</h3>'+body+'</section>';
  const records=[
    ['Q-01','Do duplicate temperature samples stay distinct?','Collect','pass','C-01 · Two readings share a timestamp','ingest_reading','test_repeated_timestamp',14,15,'Preserve both readings and record sequence order.'],
    ['Q-02','Does calibration retain the original device units?','Calibration','pass','C-02 · Value supplied in °F','convert_temperature','test_preserve_input_units',19,22,'Store the incoming unit and expose the converted value as a separate field.'],
    ['Q-03','When does a cold-storage exception get flagged?','Review','fail','C-03 · Three samples cross the fictional limit','flag_excursion','test_consecutive_breach',12,18,'The sample expectation is a review flag on the third out-of-range reading.'],
    ['Q-04','Can a reviewer trace an alert back to evidence?','Review','pass','C-04 · Alert has two linked samples','build_evidence_links','test_trace_alert_samples',9,10,'The row must link back to the source readings.'],
    ['Q-05','How does the import handle a missing sensor ID?','Collect','pending','C-05 · Device field absent','validate_sensor','test_missing_sensor_id',4,11,'Keep the input available for review and report the missing field.'],
    ['Q-06','How are recalibrations applied to historical readings?','Calibration','pending','C-06 · Coefficient changes between batches','select_calibration','test_calibration_effective_time',13,20,'Choose the coefficient effective at the recorded sample time.']
  ];
  function testing(host){
    let active='', filter='', query='', notes={};
    const params=new URLSearchParams(location.hash.slice(1));
    if(records.some(r=>r[0]===params.get('question')))active=params.get('question');
    const detail=()=>{
      const r=records.find(row=>row[0]===active);
      if(!r)return '';
      const [id,title,tag,status,condition,fn,test,covered,total,hint]=r;
      const reference=(name,key)=>'<button type="button" data-reference="'+key+'"><code>'+name+'</code></button>';
      return panel(id+' · '+title,'<p>'+badge(status)+' <button data-tag="'+tag+'">'+tag+'</button></p>'
        +'<div class="desk-grid"><div><h4>Test conditions</h4><p>'+condition+'</p><h4>Evidence</h4><p>'+reference(test,'test')+' exercises '+reference(fn,'function')+'.</p><p data-detail-hint aria-live="polite"></p><details><summary>Review hint</summary><p>'+hint+'</p></details></div>'
        +'<div><h4>Source coverage</h4><p>'+covered+' covered / '+total+' coverable lines · '+Math.round(100*covered/total)+'%</p><h4>Review notes</h4>'
        +(notes[id]??[]).map(n=>'<p class="desk-card">'+clean(n)+'</p>').join('')
        +'<label for="dashboard-note">Add a sample note</label><textarea id="dashboard-note" maxlength="400"></textarea>'+button('Save sample note','note')+'<p>Notes remain in this preview session.</p></div></div>');
    };
    const table=()=>{
      const filtered=records.filter(r=>(!filter||r[2]===filter||r[3]===filter)&&r.join(' ').toLowerCase().includes(query.toLowerCase()));
      host.querySelector('[data-test-rows]').innerHTML=filtered.length?filtered.map(r=>'<tr><td><button data-record="'+r[0]+'">'+r[0]+'</button></td><td>'+r[1]+'</td><td><button data-tag="'+r[2]+'">'+r[2]+'</button></td><td>'+badge(r[3])+'</td><td>'+Math.round(100*r[6]/r[7])+'%</td></tr>').join(''):'<tr><td colspan="5">No matching questions.</td></tr>';
      host.querySelector('[data-test-detail]').innerHTML=detail();
      host.querySelector('[data-question-count]').textContent=filtered.length+' questions';
      host.querySelector('#dashboard-filter').value=filter;
    };
    host.innerHTML='<div class="desk-actions"><label>Search <input data-question-search type="search" placeholder="Question, test, or tag"></label><label>Filter <select id="dashboard-filter"><option value="">All</option><option>Collect</option><option>Calibration</option><option>Review</option><option>pass</option><option>fail</option><option>pending</option></select></label>'+button('Reset','reset')+'<span data-question-count aria-live="polite"></span></div><div class="table-clip" tabindex="0" aria-label="Scrollable question table"><table><thead><tr><th>Question</th><th>Behavior</th><th>Tag</th><th>Latest run</th><th>Coverage</th></tr></thead><tbody data-test-rows></tbody></table></div><div data-test-detail></div>';
    const open=id=>{
      active=id;
      history.replaceState(null,'',active?'#question='+active:location.pathname+location.search);
      table();
    };
    host.addEventListener('input',e=>{if(e.target.matches('[data-question-search]')){query=e.target.value;table();}});
    host.addEventListener('change',e=>{if(e.target.id==='dashboard-filter'){filter=e.target.value;table();}});
    host.addEventListener('click',e=>{
      const b=e.target.closest('button');if(!b)return;
      if(b.dataset.record){open(b.dataset.record);const heading=host.querySelector('[data-test-detail] h3');heading.tabIndex=-1;heading.focus();}
      if(b.dataset.tag){filter=b.dataset.tag;table();}
      if(b.dataset.reference){
        const row=records.find(r=>r[0]===active), isTest=b.dataset.reference==='test';
        host.querySelector('[data-detail-hint]').textContent=isTest
          ? row[6]+' is the declared test identifier. Its latest sample run is '+row[3]+'.'
          : row[5]+' is the referenced function. '+row[7]+' of '+row[8]+' coverable lines were exercised in the sample function.';
      }
      if(b.dataset.job==='note'){
        const note=host.querySelector('#dashboard-note').value.trim();if(!note)return;
        (notes[active]??=[]).push(note);table();host.querySelector('#dashboard-note').focus();
      }
      if(b.dataset.job==='reset'){query='';filter='';notes={};host.querySelector('[data-question-search]').value='';open('');}
    });
    table();
  }
  function lab(host){
    host.innerHTML='<div class="desk-actions"><label>Reference shape <select data-shape><option>Sphere</option><option>Ellipsoid</option><option>Box</option></select></label><label>Grid spacing <select data-spacing><option value="2">2 mm</option><option value="4">4 mm</option><option value="8">8 mm</option></select></label><label>Rotation <input aria-label="Rotate shape" data-yaw type="range" min="0" max="360" value="30"></label></div><div class="desk-grid"><div class="show-canvas"><canvas data-shape-canvas role="img" aria-label="Rotatable sample geometry"></canvas></div><div class="show-canvas"><canvas data-vol-canvas role="img" aria-label="Cumulative dose volume chart"></canvas></div></div><div class="desk-card" data-lab-result aria-live="polite"></div>';
    const draw=()=>{
      const shape=host.querySelector('[data-shape]').value,step=Number(host.querySelector('[data-spacing]').value),ang=Number(host.querySelector('[data-yaw]').value)*Math.PI/180;
      const radii=shape==='Ellipsoid'?[26,19,14]:[22,22,22], points=[];
      for(let x=-30+step/2;x<30;x+=step)for(let y=-30+step/2;y<30;y+=step)for(let z=-30+step/2;z<30;z+=step){
        const v=[x,y,z].map((n,i)=>n/radii[i]);
        if((shape==='Box'?Math.max(...v.map(Math.abs)):v.reduce((s,n)=>s+n*n,0))<=1){
          points.push({x,y,z,dose:37+.38*x-.11*y+.16*z});
        }
      }
      const product=radii.reduce((a,b)=>a*b), truth=(shape==='Box'?8:4*Math.PI/3)*product;
      const measured=points.length*step**3;
      host.querySelector('[data-lab-result]').textContent='Reference '+(truth/1000).toFixed(2)+' cm³ · Voxel estimate '+(measured/1000).toFixed(2)+' cm³ · Difference '+((measured-truth)/truth*100).toFixed(1)+'%';
      const render=(selector,fn)=>{
        const can=host.querySelector(selector);can.width=500;can.height=290;const g=can.getContext('2d');fn(g);
      };
      render('[data-shape-canvas]',g=>{
        const c=Math.cos(ang),s=Math.sin(ang);
        const coords=points.map(p=>({x:p.x*c+p.z*s,z:p.z*c-p.x*s,y:p.y})).sort((a,b)=>a.z-b.z);
        for(const p of coords){
          g.fillStyle='hsla('+(194+p.z*2)+',85%,70%,.66)';
          g.beginPath();g.arc(250+p.x*4.4,145+p.y*4+p.z*1.28,1.2+step/4,0,Math.PI*2);g.fill();
        }
        g.fillStyle='#c8e1ff';g.font='15px system-ui';g.fillText(shape+' · sampled grid',15,27);
      });
      render('[data-vol-canvas]',g=>{
        const left=50, top=40, width=420, height=200;
        g.fillStyle='#d4e6ff';g.font='14px system-ui';g.fillText('Volume (%)',50,23);g.fillText('Dose (Gy)',210,275);
        for(const v of [0,25,50,75,100]){
          const y=top+height*(1-v/100);g.fillStyle='#b0c7e7';g.fillText(v,13,y+4);
          g.fillStyle='#354c70';g.fillRect(left,y,width,1);
        }
        [0,20,40,60].forEach(d=>{g.fillStyle='#b0c7e7';g.fillText(d,left+width*d/60-5,258);});
        g.save();g.beginPath();g.rect(left,top,width,height);g.clip();
        g.beginPath();
        for(let d=0;d<=60;d++){const v=points.reduce((n,p)=>n+(p.dose>=d),0)/points.length;
          const x=left+width*d/60,y=top+height*(1-v);if(d===0)g.moveTo(x,y);else g.lineTo(x,y);}
        g.lineWidth=3;g.strokeStyle='#7ae6fc';g.stroke();g.restore();
      });
    };
    host.addEventListener('input',draw);draw();
  }
  const steps={
    engine:[['Collect','Provider A: 19.5 points at 10:00','Provider B: 19.5 points at 10:02'],['Normalize','Avery Miles · Game G-12 · Full game · Points','Source records retain time, line and provenance'],['Compare','Two like-for-like sample rows','Source C has no matching listing'],['Publish','Comparison snapshot · Sample mode','Rows remain available after sorting']],
    research:[['Freeze inputs','Run snapshot · before the event','Source A captured at 10:00 · Source B at 10:02'],['Forecast','Fictional selection · 19.5 points','Opening quote and event identity recorded'],['Settle','Final tally · 22 points','Verification record linked after the event'],['Evaluate','One synthetic observation','Sample denominator 1 · outcome linked']],
    fantasy:[['Matchup','Harbor Owls 112.4 · Cedar Foxes 106.8','Fictional Week 6'],['My team','Harbor Owls · 4–2','QB Riley Jones · WR Sam Avery'],['League poll','Move the sample draft to Sunday?','One vote per demo member']],
    control:[['Host overview','Worker healthy · Queue paused','Last heartbeat 12 seconds ago'],['Drive dependencies','Sample Archive volume · 1 dependent task','Export worker must finish before eject'],['Action status','Sample commands are local simulations','No changes are sent to a live host']]
  };
  function flow(host,kind){
    const entries=steps[kind];let active=0, changed=false;
    const render=()=>{
      const entry=entries[active];
      host.innerHTML='<div class="desk-actions">'+entries.map(([name],i)=>'<button data-step="'+i+'" aria-pressed="'+(i===active)+'">'+name+'</button>').join('')+button('Reset','reset')+'</div>'+
        panel(entry[0],'<p>'+entry[1]+'</p><p>'+entry[2]+'</p>')+
        (kind==='fantasy'&&active===2?button(changed?'Undo sample vote':'Cast sample vote','change')+(changed?badge('Vote recorded'):''):
          kind==='control'&&active===1?button('Simulate task finishing','change')+(changed?badge('No remaining sample dependencies'):''):'');
    };
    host.addEventListener('click',e=>{
      const b=e.target.closest('button');if(!b)return;
      if(b.dataset.step!==undefined)active=Number(b.dataset.step);
      if(b.dataset.job==='reset'){active=0;changed=false;}
      if(b.dataset.job==='change')changed=!changed;
      render();
      if(b.dataset.step!==undefined)host.querySelector('[data-step="'+active+'"]').focus();
      if(b.dataset.job)host.querySelector('[data-job="'+b.dataset.job+'"]')?.focus();
    });
    render();
  }
  document.querySelectorAll('[data-desk]').forEach(host=>{
    const kind=host.dataset.desk;
    if(kind==='testing')testing(host);
    else if(kind==='lab')lab(host);
    else if(steps[kind])flow(host,kind);
  });
})();
