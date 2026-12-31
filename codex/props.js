const filter = document.querySelector('#market');
const body = document.querySelector('tbody');
const rows = Array.from(body.rows);
const sortButton = document.querySelector('#sort');
let direction = 1;
filter.addEventListener('change', () => {
  for (const row of rows) {
    row.hidden = Boolean(filter.value && row.cells[1].textContent !== filter.value);
  }
});
sortButton.addEventListener('click', () => {
  rows.sort((first, second) => direction *
    (Number(first.cells[2].textContent) - Number(second.cells[2].textContent)));
  body.append(...rows);
  sortButton.textContent = direction === 1 ? 'Sort high to low' : 'Sort low to high';
  direction *= -1;
});
