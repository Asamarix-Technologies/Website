const carousel = document.querySelector('#featured-projects');
const track = document.querySelector('#project-slides');
const slides = Array.from(track.children);
const projectLinks = document.querySelectorAll('.projects-heading nav a');
const sectionLinks = document.querySelectorAll('.case-contents a');
const controls = carousel.querySelector('.feature-controls');
const position = document.querySelector('#slide-position');
const rotation = document.querySelector('#project-rotation');
let rotating = true;
let hoveringSlide = false;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let inView = false;
let pointerDown = false;
let openedSlide;
let timer;

function currentSlide() {
  return Math.max(0, Math.min(slides.length - 1, Math.round(track.scrollLeft / track.clientWidth)));
}

function updatePosition() {
  if (!track.clientWidth) return;
  const current = currentSlide();
  const selected = slides[current];
  const moveFocus = slides.includes(document.activeElement) && document.activeElement !== selected;
  selected.inert = false;
  if (moveFocus) selected.focus({ preventScroll: true });
  position.textContent = `${current + 1} of ${slides.length}`;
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
  const keyboardFocus = carousel.contains(document.activeElement) && document.activeElement.matches(':focus-visible');
  const automatic = rotating && !reducedMotion.matches;
  rotation.hidden = reducedMotion.matches;
  rotation.textContent = rotating ? 'Pause rotation' : 'Resume rotation';
  position.setAttribute('aria-live', automatic && !keyboardFocus ? 'off' : 'polite');
  if (automatic && inView && track.clientWidth && !pointerDown && !hoveringSlide &&
      (!keyboardFocus || document.activeElement === rotation) && !document.hidden) {
    timer = setTimeout(() => {
      showSlide(currentSlide() + 1);
      scheduleRotation();
    }, 7000);
  }
}

function step(direction) {
  rotating = false;
  showSlide(currentSlide() + direction);
  scheduleRotation();
}

function markCurrent(links, id) {
  for (const link of links) {
    if (id && link.hash === '#' + id) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}

function syncProject() {
  const target = document.getElementById(location.hash.slice(1));
  const panel = target?.closest('.project-panel');
  const section = target?.closest('.case-sections > section') ?? panel?.querySelector('.case-sections > section');
  const directLink = target && Array.from(projectLinks).some(link => link.hash === '#' + target.id);
  markCurrent(projectLinks, directLink ? target.id : panel?.id);
  markCurrent(sectionLinks, section?.getAttribute('aria-labelledby'));
  if (panel) {
    openedSlide = slides.findIndex(slide => slide.hash === '#' + panel.id);
  } else if (openedSlide >= 0) {
    showSlide(openedSlide, false);
    openedSlide = undefined;
  }
  updatePosition();
  scheduleRotation();
}

document.querySelector('#previous-slide').addEventListener('click', () => step(-1));
rotation.addEventListener('click', () => {
  rotating = !rotating;
  scheduleRotation();
});
track.addEventListener('pointerenter', event => {
  hoveringSlide = event.pointerType === 'mouse';
  scheduleRotation();
});
track.addEventListener('pointerleave', () => {
  hoveringSlide = false;
  scheduleRotation();
});
document.querySelector('#next-slide').addEventListener('click', () => step(1));
track.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    step(event.key === 'ArrowLeft' ? -1 : 1);
  }
});
track.addEventListener('scroll', updatePosition, { passive: true });
track.addEventListener('scrollend', scheduleRotation);
carousel.addEventListener('pointerdown', () => {
  pointerDown = true;
  scheduleRotation();
});
function releasePointer() {
  if (!pointerDown) return;
  pointerDown = false;
  scheduleRotation();
}
window.addEventListener('pointerup', releasePointer);
window.addEventListener('pointercancel', releasePointer);
window.addEventListener('blur', releasePointer);
carousel.addEventListener('focusin', scheduleRotation);
carousel.addEventListener('focusout', () => queueMicrotask(scheduleRotation));
new IntersectionObserver(([entry]) => {
  inView = entry.isIntersecting;
  scheduleRotation();
}).observe(carousel);
reducedMotion.addEventListener('change', scheduleRotation);
document.addEventListener('visibilitychange', scheduleRotation);
window.addEventListener('popstate', syncProject);
window.addEventListener('hashchange', syncProject);

controls.hidden = false;
syncProject();
