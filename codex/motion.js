const control = document.querySelector('.motion-control');
const preference = matchMedia('(prefers-reduced-motion: reduce)');
let paused = false;
function syncMotion() {
  control.hidden = preference.matches;
  control.setAttribute('aria-pressed', String(paused));
  document.documentElement.toggleAttribute('data-paused', paused);
}
control.addEventListener('click', () => {
  paused = !paused;
  syncMotion();
});
preference.addEventListener('change', syncMotion);
syncMotion();
