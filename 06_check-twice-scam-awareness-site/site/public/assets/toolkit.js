// Employer checklist: counts ticks on the page. Nothing is stored or sent.
// "Not applicable" takes a check out of the total, so small firms aren't marked down for things they don't have.
(() => {
  const items = [...document.querySelectorAll('.ck-list li')];
  if (!items.length) return;
  const count = document.querySelector('.ck-count');
  const total = document.querySelector('.ck-total');
  const fill = document.querySelector('.ck-fill');
  const pair = (li) => ({ main: li.querySelector('input:not([data-na])'), na: li.querySelector('input[data-na]') });
  const update = () => {
    let done = 0;
    let all = 0;
    items.forEach((li) => {
      const { main, na } = pair(li);
      const off = na && na.checked;
      main.disabled = off;
      if (off) main.checked = false;
      li.classList.toggle('is-na', !!off);
      if (!off) { all += 1; if (main.checked) done += 1; }
    });
    count.textContent = done;
    if (total) total.textContent = all;
    fill.style.setProperty('--p', String(all ? done / all : 0));
  };
  items.forEach((li) => li.querySelectorAll('input').forEach((b) => b.addEventListener('change', update)));
  document.querySelector('[data-ck-reset]')?.addEventListener('click', () => {
    items.forEach((li) => li.querySelectorAll('input').forEach((b) => { b.checked = false; }));
    update();
  });
  update();
})();
