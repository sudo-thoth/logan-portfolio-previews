(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (!reduced.matches && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('reveal-ready');
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) {
        entry.target.dataset.reveal = 'shown';
        observer.unobserve(entry.target);
      }
    }, {rootMargin:'0px 0px 36px 0px'});
    document.querySelectorAll('main .section > .container > h2, .flow-steps li, .mac-shell').forEach(el => {
      el.dataset.reveal='pending';
      observer.observe(el);
    });
  }
  const item=(title,info,featured=false)=>'<div class="sample-box '+(featured?'hero-box':'')+'"><strong>'+title+'</strong><small>'+info+'</small></div>';
  const action=(title,key)=>'<button type="button" data-action="'+key+'">'+title+'</button>';
  const stories={
    locklab:{
      Spotlight:s=>item('Spotlight · Props','League and market filters · Sample slate',true)+item('Avery Miles · Points','Over 19.5 · 3 sources')+item('Devin Park · Assists','Under 6.5 · 2 sources')+action('Compare available lines','Compare'),
      Compare:s=>item('Avery Miles · Points','Fictional market comparison',true)+(s.sorted?item('Source B','21.5 points')+item('Source A','19.5 points'):item('Source A','19.5 points')+item('Source B','21.5 points'))+action('Reverse sort','sort'),
      History:s=>item('Recent sample history','Filter by result')+item('Avery Miles','22 points · Settled')+item('Devin Park','Assists · Awaiting result'),
      Coverage:s=>item('Source coverage','2 of 3 feeds returned a matching sample market',true)+item('Source A','Market available')+item('Source B','Market available')+item('Source C','No matching market')
    },
    thoth:{
      'Thought Stream':s=>item('Thought Stream','Capture and revisit ideas from the phone',true)+item('Draft release checklist','Sample note · 9:18 AM')+item('Compare vaccine fridge logger designs','Sample project thought')+action('Add sample thought','capture')+(s.captured?item('Review dashboard filters','New sample thought'): ''),
      Pairing:s=>item(s.paired?'Demo phone linked':'Connect a companion','Practice linking using the displayed sample code',true)+item('Sample code','4 8 2 1')+action(s.paired?'Disconnect sample phone':'Confirm pairing','pair'),
      Workspace:s=>item('Workspace','Recent synthetic project records',true)+item('Release checklist','Draft task · Awaiting review')+item('Validation notebook','Source linked'),
      Brain:s=>item('Workspace Brain','Source, project, memory and activity relationships',true)+ '<a href="thoth-brain.html">Open the interactive brain</a>'
    },
    route:{
      'Route guidance':s=>item('Turn right in 0.4 mi',s.alternate?'Bay Avenue · 12 min':'Harbor Avenue · 9 min',true)+item('Sample map','Origin → Marina → Destination')+action('Explore alternatives','Alternatives'),
      Alternatives:s=>item('Harbor route','9 min · 3.2 mi')+item('Bay route','12 min · 4.1 mi')+action(s.alternate?'Use Harbor route':'Use Bay route','route'),
      Trip:s=>item('Trip itinerary','Synthetic navigation session',true)+item('Start','Library plaza')+item('Finish',s.alternate?'Bay viewpoint':'Marina gate')
    },
    bug:{
      'Report review':s=>item('Draft report','Sample project · Screen transition',true)+item('Summary',s.captured?'The filter resets after returning to the results.':'Open the sample dictation panel to add transcript text.')+action('Review dictation','Dictation'),
      Dictation:s=>item('Dictation',s.captured?'1 sample transcript saved':'Ready to insert a sample transcript',true)+action('Add sample transcript','capture'),
      Projects:s=>item('Projects','Assign the draft')+item('Demo app','Active sample project')+item('Review queue',s.captured?'1 draft with transcript':'1 empty draft')
    },
    plant:{
      Today:s=>item('Today',s.watered?'Check-in complete':'2 sample care reminders',true)+item('Pothos','Check soil')+item('ZZ plant','Check light')+action(s.watered?'Undo check-in':'Mark pothos checked','water'),
      'Soil log':s=>item('Pothos · Soil observation',s.wet?'Moist':'Dry to the touch',true)+action('Toggle sample observation','soil'),
      Reminders:s=>item('Care reminders','No real notifications are scheduled',true)+item('Pothos','Check soil tomorrow')+item('ZZ plant','Review light on Saturday'),
      Stories:s=>item('Plant stories','A sample care timeline',true)+item('Pothos','New leaf appeared in the first week')+(s.watered?item('Care logged','Soil check completed'):'')
    },
    fantasy:{
      Matchup:s=>item('Week 6','Harbor Owls 112.4 · Cedar Foxes 106.8',true)+item('Projected to play','1 starter left for Cedar')+action('Open my team','My team'),
      'My team':s=>item('Harbor Owls','Sample roster',true)+item('QB · Riley Jones','Starter')+item('WR · Sam Avery',s.lineup?'Starter':'Bench')+action('Toggle sample lineup','lineup'),
      Polls:s=>item('League poll','Move draft to Sunday?',true)+action(s.voted?'Undo sample vote':'Vote yes','vote'),
      Standings:s=>item('Division standings','Fictional Week 6',true)+item('Harbor Owls','4 wins · 2 losses')+item('Cedar Foxes','3 wins · 3 losses')
    }
  };
  const toggles={sort:'sorted',capture:'captured',pair:'paired',route:'alternate',water:'watered',soil:'wet',lineup:'lineup',vote:'voted'};
  for(const lab of document.querySelectorAll('[data-mobile]')){
    const views=stories[lab.dataset.mobile], body=lab.querySelector('.device-content'), shell=lab.querySelector('.device-shell');
    const starting=Object.keys(views)[0];
    let screen=starting, state={};
    const render=()=>{
      body.innerHTML='<h3>'+screen+'</h3>'+views[screen](state);
      body.scrollTop=0;
      lab.querySelectorAll('[data-screen]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.screen===screen)));
    };
    lab.addEventListener('click',event=>{
      const button=event.target.closest('button');
      if(!button) return;
      const {screen:next,device,action:key}=button.dataset;
      if(next) {screen=next;render();}
      if(device){shell.dataset.format=device;lab.querySelectorAll('[data-device]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));}
      if(key in views) {screen=key;render();}
      if(key in toggles){state[toggles[key]]=!state[toggles[key]];render();body.querySelector('[data-action="'+key+'"]')?.focus();}
      if(button.hasAttribute('data-device-reset')){state={};screen=starting;render();}
    });
    render();
  }
})();
