(() => {
  const display = document.querySelector('[data-display-practice]');
  if (display) {
    const screens = [...display.querySelectorAll('[data-display-choice]')];
    const current = display.querySelector('[data-active-display]');
    const record = display.querySelector('[data-toggle-recording]');
    const indicator = display.querySelector('[data-recording-state]');
    const panels = [...display.querySelectorAll('[data-display-panel]')];
    let selected = screens[0].dataset.displayChoice;
    let recording = false;

    function paint() {
      for (const screen of screens) {
        const active = screen.dataset.displayChoice === selected;
        screen.setAttribute('aria-pressed', String(active));
        if (active) current.textContent = 'Active display · ' + screen.textContent.trim();
      }
      for (const panel of panels) panel.hidden = selected !== 'all' && panel.dataset.displayPanel !== selected;
      record.setAttribute('aria-pressed', String(recording));
      record.textContent = recording ? 'Stop simulated recording' : 'Start simulated recording';
      indicator.dataset.indicator = recording ? 'recording' : 'idle';
      indicator.textContent = recording ? 'Recording simulation active' : 'Recording simulation off';
    }
    for (const screen of screens) {
      screen.addEventListener('click', () => { selected = screen.dataset.displayChoice; paint(); });
    }
    record.addEventListener('click', () => { recording = !recording; paint(); });
    display.querySelector('[data-display-reset]').addEventListener('click', () => {
      selected = screens[0].dataset.displayChoice;
      recording = false;
      paint();
    });
    paint();
  }

  const voice = document.querySelector('[data-voice-practice]');
  if (voice) {
    const pointer = voice.querySelector('[data-pointer-button]');
    const pointState = voice.querySelector('[data-pointer-state]');
    const listen = voice.querySelector('[data-listen-button]');
    const stop = voice.querySelector('[data-stop-button]');
    const session = voice.querySelector('[data-listening-state]');
    let pointing = false;
    let phase = 'idle';
    function paint() {
      pointState.dataset.indicator = pointing ? 'pointer' : 'idle';
      pointState.textContent = pointing ? 'Pointer visible' : 'Pointer hidden';
      pointer.setAttribute('aria-pressed', String(pointing));
      listen.disabled = phase === 'listening';
      stop.disabled = !pointing && phase !== 'listening';
      session.dataset.indicator = phase;
      session.textContent = { idle: 'Ready', listening: 'Listening simulation active', stopped: 'Practice stopped' }[phase];
    }
    pointer.addEventListener('click', () => {
      pointing = !pointing;
      if (pointing && phase === 'stopped') phase = 'idle';
      paint();
    });
    listen.addEventListener('click', () => { phase = 'listening'; paint(); stop.focus(); });
    stop.addEventListener('click', () => { pointing = false; phase = 'stopped'; paint(); listen.focus(); });
    paint();
  }
})();
