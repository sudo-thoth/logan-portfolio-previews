const slider = document.querySelector('#dose');
const ctx = document.querySelector('#plot').getContext('2d');
const series = [
  { name: 'Region A', center: 38, color: '#bba2ff' },
  { name: 'Region B', center: 30, color: '#72f5be' }
];
const volume = (dose, center) => 100 / (1 + Math.exp((dose - center) / 7));
const x = dose => 68 + dose * 8;
const y = value => 245 - value * 2;
function draw() {
  const dose = Number(slider.value);
  document.querySelector('#threshold').value = dose + ' Gy';
  ctx.clearRect(0, 0, 660, 315);
  ctx.font = '17px system-ui';
  for (let value = 0; value <= 100; value += 25) {
    ctx.strokeStyle = '#384556';
    ctx.beginPath();
    ctx.moveTo(x(0), y(value));
    ctx.lineTo(x(70), y(value));
    ctx.stroke();
    ctx.fillStyle = '#cdd8e6';
    ctx.fillText(value + '%', 12, y(value) + 6);
  }
  for (let tick = 0; tick <= 70; tick += 10) {
    ctx.fillText(tick, x(tick) - 6, 269);
  }
  ctx.fillText('Dose (Gy)', 310, 303);
  ctx.fillText('Relative volume (%)', 68, 25);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x(dose), y(0));
  ctx.lineTo(x(dose), y(100));
  ctx.stroke();
  for (const {center, color} of series) {
    ctx.beginPath();
    ctx.lineWidth = 3;
    ctx.strokeStyle = color;
    ctx.moveTo(x(0), y(volume(0, center)));
    for (let tick = 1; tick <= 70; tick++) {
      ctx.lineTo(x(tick), y(volume(tick, center)));
    }
    ctx.stroke();
  }
  document.querySelector('#values').textContent = series.map(
    ({name, center}) => name + ' · ' + volume(dose, center).toFixed(1) + '%'
  ).join('  /  ');
}
slider.addEventListener('input', draw);
draw();
