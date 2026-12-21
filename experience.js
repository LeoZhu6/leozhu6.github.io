const filters = document.querySelector('.filters');
const buttons = filters.querySelectorAll('button');
const entries = [...document.querySelectorAll('.chronicle article')];

function filterExperience(kind) {
  for (const button of buttons) {
    button.setAttribute('aria-pressed', String(kind === button.dataset.filter));
  }
  let count = 0;
  for (const entry of entries) {
    entry.hidden = kind !== 'all' && entry.dataset.kind !== kind;
    if (!entry.hidden) count++;
  }
  filters.querySelector('output').textContent = count + ' entries';
}
for (const button of buttons) {
  button.addEventListener('click', () => filterExperience(button.dataset.filter));
}
for (const link of document.querySelectorAll('.contact-sheet a')) {
  link.addEventListener('click', () => {
    if (document.querySelector(link.hash).hidden) filterExperience('all');
  });
}
window.addEventListener('hashchange', () => {
  const target = document.getElementById(location.hash.slice(1));
  if (entries.includes(target) && target.hidden) {
    filterExperience('all');
    target.scrollIntoView();
  }
});
filterExperience('all');
filters.hidden = false;
