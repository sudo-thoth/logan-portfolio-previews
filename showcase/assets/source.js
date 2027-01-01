(() => {
  document.querySelectorAll('.sv').forEach(initializeViewer);
  const visualizer = document.querySelector('.original-visualizer-frame');
  if (visualizer) {
    let resize;
    const fit = () => {
      resize?.disconnect();
      const root = visualizer.contentDocument?.querySelector('.visualizer-root');
      if (!root) return;
      const update = () => { visualizer.style.height = Math.ceil(root.getBoundingClientRect().height) + 'px'; };
      update();
      if ('ResizeObserver' in window) {
        resize = new ResizeObserver(update);
        resize.observe(root);
      }
    };
    visualizer.addEventListener('load', fit);
    fit();
  }

  function initializeViewer(box) {
    const select = query => box.querySelector(query);
    const expand = select('[data-expand]');
    if (!expand) return;

    const frame = select('iframe');
    const position = document.createComment('screen viewer position');
    box.before(position);
    function toggleExpanded() {
      const active = box.classList.toggle('expanded');
      if (!frame) {
        if (active) document.body.append(box);
        else position.after(box);
      }
      expand.setAttribute('aria-expanded', String(active));
      expand.textContent = active ? 'Close ×' : 'Expand ↗';
      expand.focus({ preventScroll: true });
    }
    expand.setAttribute('aria-expanded', 'false');
    expand.addEventListener('click', toggleExpanded);
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && box.classList.contains('expanded')) toggleExpanded();
    });

    if (frame) {
      select('[data-reload]')?.addEventListener('click', () => { frame.src = frame.src; });
      return;
    }

    const buttons = [...box.querySelectorAll('[data-shot]')];
    const stage = select('.svstage');
    const image = select('.svstage img');
    const full = select('[data-full]');
    const page = select('.svpage');
    if (!buttons.length || !stage || !image || !full || !page) return;
    const imageButton = image.closest('button');
    for (const button of buttons) {
      const thumb = document.createElement('img');
      thumb.className = 'svthumb';
      thumb.alt = '';
      thumb.width = 52;
      thumb.height = 42;
      thumb.loading = 'lazy';
      thumb.decoding = 'async';
      thumb.src = button.dataset.url;
      thumb.addEventListener('error', () => { thumb.hidden = true; }, { once: true });
      button.prepend(thumb);
    }

    const feedback = document.createElement('div');
    feedback.className = 'svfeedback';
    feedback.hidden = true;
    const status = document.createElement('p');
    status.setAttribute('role', 'status');
    const retry = document.createElement('button');
    retry.type = 'button';
    retry.dataset.retryShot = '';
    retry.textContent = 'Retry capture';
    feedback.append(status, retry);
    stage.append(feedback);

    let index = 0;
    let start = null;
    let attempt = 0;
    let request = 0;

    function loadCurrent({ retrying = false } = {}) {
      const token = ++request;
      const button = buttons[index];
      const url = new URL(button.dataset.url, document.baseURI);
      if (retrying) url.searchParams.set('capture-retry', String(++attempt));
      image.onload = () => {
        if (token !== request) return;
        stage.removeAttribute('aria-busy');
        image.classList.toggle('tall', image.naturalHeight > image.naturalWidth * 1.45);
        feedback.hidden = true;
        status.textContent = '';
        if (document.activeElement === retry) button.focus();
        if (imageButton) imageButton.hidden = false;
        else image.hidden = false;
      };
      image.onerror = () => {
        if (token !== request) return;
        stage.removeAttribute('aria-busy');
        status.textContent = button.textContent.trim() + ' could not load.';
        feedback.hidden = false;
        if (imageButton) imageButton.hidden = true;
        else image.hidden = true;
      };
      stage.setAttribute('aria-busy', 'true');
      image.loading = 'eager';
      image.alt = button.textContent.trim();
      image.src = url.href;
      if (image.complete) {
        if (image.naturalWidth) image.onload();
        else image.onerror();
      }
    }

    const show = (next) => {
      index = (next + buttons.length) % buttons.length;
      const current = buttons[index];
      buttons.forEach(button => {
        button.setAttribute('aria-pressed', String(button === current));
        button.tabIndex = button === current ? 0 : -1;
      });
      full.href = current.dataset.url;
      page.textContent = String(index + 1).padStart(2, '0') + ' / ' + String(buttons.length).padStart(2, '0');
      loadCurrent();
    };
    retry.addEventListener('click', () => loadCurrent({ retrying: true }));
    buttons.forEach((button, i) => button.addEventListener('click', () => show(i)));
    box.querySelectorAll('[data-next]').forEach(button => {
      button.addEventListener('click', () => show(index + 1));
    });
    select('[data-prev]')?.addEventListener('click', () => show(index - 1));
    document.querySelectorAll('[data-jump]').forEach(button => {
      button.addEventListener('click', () => {
        const target = Number(button.dataset.jump);
        if (!Number.isInteger(target) || target < 0 || target >= buttons.length) return;
        show(target);
        box.scrollIntoView({ block: 'center' });
        buttons[index].focus({ preventScroll: true });
      });
    });
    box.addEventListener('keydown', event => {
      const onThumbnail = buttons.includes(event.target);
      let next;
      if (event.key === 'ArrowRight' || (onThumbnail && event.key === 'ArrowDown')) next = index + 1;
      else if (event.key === 'ArrowLeft' || (onThumbnail && event.key === 'ArrowUp')) next = index - 1;
      else if (onThumbnail && event.key === 'Home') next = 0;
      else if (onThumbnail && event.key === 'End') next = buttons.length - 1;
      else return;
      event.preventDefault();
      show(next);
      if (onThumbnail) buttons[index].focus();
    });
    stage.addEventListener('touchstart', event => {
      start = event.touches.length === 1 ? event.touches[0].clientX : null;
    }, { passive: true });
    stage.addEventListener('touchend', event => {
      if (start === null) return;
      const change = event.changedTouches[0].clientX - start;
      if (Math.abs(change) > 60) show(index - Math.sign(change));
      start = null;
    }, { passive: true });
    show(0);
  }
})();
