const carousel = document.querySelector('.sample-carousel');
const track = carousel.querySelector('.sample-track');
const samples = Array.from(track.querySelectorAll('.guide-preview'));
const controls = carousel.querySelector('.sample-controls');
const position = controls.querySelector('#sample-position');
const rotation = controls.querySelector('#sample-rotation');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let selected = 0;
let rotating = true;
let inView = false;
let hovering = false;
let timer;
let scrollTimer;

function scheduleRotation() {
  clearTimeout(timer);
  const automatic = rotating && !reducedMotion.matches;
  position.setAttribute('aria-live', automatic ? 'off' : 'polite');
  rotation.hidden = reducedMotion.matches;
  rotation.textContent = rotating ? 'Pause rotation' : 'Resume rotation';
  if (automatic && inView && !hovering && !document.hidden) {
    timer = setTimeout(() => move(1), 7000);
  }
}

function select(index) {
  selected = index;
  const hadLinkFocus = samples.includes(document.activeElement);
  samples.forEach((sample, i) => { sample.inert = i !== index; });
  if (hadLinkFocus) samples[index].focus({ preventScroll: true });
  position.textContent = `${index + 1} of ${samples.length}`;
}

function move(step) {
  clearTimeout(scrollTimer);
  const next = selected + step;
  const wraps = next < 0 || next >= samples.length;
  select((next + samples.length) % samples.length);
  track.scrollTo({
    left: selected * track.clientWidth,
    behavior: wraps || reducedMotion.matches ? 'instant' : 'smooth'
  });
  scheduleRotation();
}

function browse(step) {
  rotating = false;
  move(step);
}

controls.querySelector('#previous-sample').addEventListener('click', () => browse(-1));
controls.querySelector('#next-sample').addEventListener('click', () => browse(1));
rotation.addEventListener('click', () => {
  rotating = !rotating;
  scheduleRotation();
});
carousel.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    browse(event.key === 'ArrowLeft' ? -1 : 1);
  }
});

// Native scrolling also lets visitors swipe through every sample without JavaScript.
track.addEventListener('scroll', () => {
  clearTimeout(timer);
  clearTimeout(scrollTimer);
  scrollTimer = setTimeout(() => {
    const offset = Math.round(track.scrollLeft / track.clientWidth);
    const index = Math.max(0, Math.min(offset, samples.length - 1));
    if (index !== selected) select(index);
    scheduleRotation();
  }, 120);
}, { passive: true });
track.addEventListener('pointerdown', () => {
  rotating = false;
  scheduleRotation();
});
carousel.addEventListener('focusin', event => {
  if (event.target.matches(':focus-visible')) {
    rotating = false;
    scheduleRotation();
  }
});
carousel.addEventListener('pointerenter', event => {
  hovering = event.pointerType === 'mouse';
  scheduleRotation();
});
carousel.addEventListener('pointerleave', () => {
  hovering = false;
  scheduleRotation();
});
new IntersectionObserver(([entry]) => {
  inView = entry.isIntersecting;
  scheduleRotation();
}).observe(carousel);
document.addEventListener('visibilitychange', scheduleRotation);
reducedMotion.addEventListener('change', scheduleRotation);

select(0);
controls.hidden = false;
scheduleRotation();
