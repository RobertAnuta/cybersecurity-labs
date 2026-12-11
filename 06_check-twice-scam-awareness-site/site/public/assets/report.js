// Report page: show the panel that matches the chosen situation.
(() => {
  const keys = ['work', 'personal', 'clicked', 'money'];
  const choices = [...document.querySelectorAll('.choice')];
  const panels = keys.map((k) => document.getElementById('p-' + k));
  const narrow = window.matchMedia('(max-width: 860px)');
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');

  const show = (k, scroll) => {
    const key = keys.includes(k) ? k : 'work';
    panels.forEach((p) => {
      const on = p.id === 'p-' + key;
      p.hidden = !on;
      p.classList.toggle('show', on);
    });
    choices.forEach((c) => c.setAttribute('aria-current', String(c.dataset.k === key)));
    if (scroll && narrow.matches) {
      document.getElementById('p-' + key).scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth', block: 'start' });
    }
  };

  const fromHash = () => location.hash.replace('#', '').replace(/^p-/, '');
  window.addEventListener('hashchange', () => show(fromHash(), true));
  show(fromHash(), false);
})();
