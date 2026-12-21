(() => {
  const dialog = document.querySelector('#education dialog');
  const map = dialog.querySelector('svg');
  const links = document.querySelectorAll('[data-city]');
  const chapters = [...document.querySelectorAll('#education article')];
  function markCurrent() {
    const current = chapters.filter(el => el.getBoundingClientRect().top < innerHeight / 2).pop() || chapters[0];
    for (const link of links) {
      if (link.dataset.city === current.id) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    }
  }
  function fitMap() {
    map.setAttribute('viewBox', innerWidth <= 760 ? '100 0 560 300' : '0 0 720 300');
  }
  document.querySelector('#open-map').onclick = () => dialog.showModal();
  document.querySelector('#close-map').onclick = () => dialog.close();
  dialog.addEventListener('click', event => {
    if (event.target.closest('[data-city]') || event.target === dialog) dialog.close();
  });
  window.addEventListener('scroll', markCurrent, {passive:true});
  window.addEventListener('resize', fitMap);
  markCurrent();
  fitMap();
})();
