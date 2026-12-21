(() => {
  const nav = document.querySelector('.nav');
  const toggle = nav.querySelector('.nav-toggle');
  const isOpen = () => toggle.getAttribute('aria-expanded') === 'true';

  function setOpen(open) {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? 'Close' : 'Menu';
  }

  toggle.addEventListener('click', () => setOpen(!isOpen()));
  document.addEventListener('click', event => {
    if (isOpen() && (!nav.contains(event.target) || event.target.closest('a'))) setOpen(false);
  });
  document.addEventListener('focusin', event => {
    if (isOpen() && !nav.contains(event.target)) setOpen(false);
  });
  nav.addEventListener('keydown', event => {
    if (event.key === 'Escape' && isOpen()) {
      setOpen(false);
      toggle.focus();
    }
  });
  matchMedia('(max-width: 860px)').addEventListener('change', () => setOpen(false));
})();
