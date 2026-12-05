const carousel = document.querySelector('#featured-projects');
const track = document.querySelector('#project-slides');
const slides = Array.from(track.children);
const projectLinks = document.querySelectorAll('.projects-heading nav a');
const controls = carousel.querySelector('.feature-controls');
const rotation = document.querySelector('#rotation');
const position = document.querySelector('#slide-position');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let rotating = !reducedMotion.matches;
let inView = false;
let hovered = false;
let timer;

function currentSlide() {
  return Math.max(0, Math.min(slides.length - 1, Math.round(track.scrollLeft / track.clientWidth)));
}

function updatePosition() {
  const current = currentSlide();
  position.textContent = `Featured project ${current + 1} of ${slides.length}`;
  slides.forEach((slide, index) => { slide.inert = index !== current; });
}

function showSlide(index, animate = true) {
  const wrapped = (index + slides.length) % slides.length;
  track.scrollTo({
    left: wrapped * track.clientWidth,
    behavior: animate && !reducedMotion.matches ? 'smooth' : 'instant'
  });
}

function scheduleRotation() {
  clearTimeout(timer);
  if (rotating && inView && !hovered && !document.hidden) {
    timer = setTimeout(() => {
      showSlide(currentSlide() + 1);
      scheduleRotation();
    }, 9000);
  }
}

function setRotation(enabled) {
  rotating = enabled;
  rotation.textContent = enabled ? 'Pause' : 'Play';
  rotation.setAttribute('aria-label', enabled ? 'Pause slideshow' : 'Play slideshow');
  position.setAttribute('aria-live', enabled ? 'off' : 'polite');
  scheduleRotation();
}

function step(direction) {
  setRotation(false);
  showSlide(currentSlide() + direction);
}

function syncProject() {
  const target = document.getElementById(location.hash.slice(1));
  const panel = target?.closest('.project-panel');
  for (const link of projectLinks) {
    if (panel && link.hash === '#' + panel.id) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
  if (panel) {
    const index = slides.findIndex(slide => slide.querySelector('.button').hash === '#' + panel.id);
    if (index >= 0) showSlide(index, false);
    setRotation(false);
  }
}

document.querySelector('#previous-slide').addEventListener('click', () => step(-1));
document.querySelector('#next-slide').addEventListener('click', () => step(1));
rotation.addEventListener('click', () => setRotation(!rotating));
track.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    step(event.key === 'ArrowLeft' ? -1 : 1);
  }
});
track.addEventListener('scroll', () => {
  if (!slides[currentSlide()].inert) return;
  updatePosition();
}, { passive: true });
track.addEventListener('pointerdown', () => setRotation(false), { passive: true });
track.addEventListener('wheel', event => {
  if (event.deltaX || event.shiftKey) setRotation(false);
}, { passive: true });
carousel.addEventListener('focusin', event => {
  if (event.target !== rotation || rotation.matches(':focus-visible')) setRotation(false);
});
carousel.addEventListener('pointerenter', event => {
  hovered = event.pointerType === 'mouse';
  scheduleRotation();
});
carousel.addEventListener('pointerleave', () => {
  hovered = false;
  scheduleRotation();
});
new IntersectionObserver(([entry]) => {
  inView = entry.isIntersecting;
  scheduleRotation();
}).observe(carousel);
reducedMotion.addEventListener('change', () => {
  if (reducedMotion.matches) setRotation(false);
});
document.addEventListener('visibilitychange', scheduleRotation);
window.addEventListener('hashchange', syncProject);

controls.hidden = false;
setRotation(rotating);
syncProject();
updatePosition();
