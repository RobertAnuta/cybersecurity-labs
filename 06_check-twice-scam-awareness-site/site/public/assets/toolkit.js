// Employer checklist: counts ticks on the page. Nothing is stored or sent.
(() => {
  const boxes = [...document.querySelectorAll('.ck-list input[type=checkbox]')];
  if (!boxes.length) return;
  const count = document.querySelector('.ck-count');
  const fill = document.querySelector('.ck-fill');
  const update = () => {
    const done = boxes.filter((b) => b.checked).length;
    count.textContent = done;
    fill.style.setProperty('--p', String(done / boxes.length));
  };
  boxes.forEach((b) => b.addEventListener('change', update));
  document.querySelector('[data-ck-reset]')?.addEventListener('click', () => { boxes.forEach((b) => { b.checked = false; }); update(); });
  update();
})();
