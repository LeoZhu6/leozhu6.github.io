const photos = [...document.querySelectorAll('.print')];
const viewer = document.querySelector('#viewer');
const image = viewer.querySelector('img');
const [dismiss, previous, next] = viewer.querySelectorAll('button');
let current = 0;
function displayPhoto(index) {
  current = (index + photos.length) % photos.length;
  const photo = photos[current];
  image.src = photo.href;
  image.alt = photo.querySelector('img').alt;
  viewer.querySelector('p').textContent = (current + 1) + ' / ' + photos.length + ' — ' + photo.textContent.trim();
}
photos.forEach((photo, index) => photo.addEventListener('click', event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || !viewer.showModal) return;
  event.preventDefault();
  displayPhoto(index);
  viewer.showModal();
}));
dismiss.onclick = () => viewer.close();
previous.onclick = () => displayPhoto(current - 1);
next.onclick = () => displayPhoto(current + 1);
viewer.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft') previous.click();
  if (event.key === 'ArrowRight') next.click();
});
viewer.addEventListener('click', event => {
  if (event.target === viewer) viewer.close();
});
let start;
image.ontouchstart = event => { start = event.touches.length === 1 ? event.touches[0].clientX : null; };
image.ontouchend = event => {
  if (start === null) return;
  const delta = event.changedTouches[0].clientX - start;
  if (Math.abs(delta) > 50) displayPhoto(current - Math.sign(delta));
};
