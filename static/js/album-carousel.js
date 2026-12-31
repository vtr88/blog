document.querySelectorAll('.album-carousel').forEach((carousel) => {
  const track = carousel.querySelector('.album-carousel__track');
  const slides = Array.from(track.children);
  const controls = carousel.querySelector('.album-carousel__controls');
  const buttons = controls.querySelectorAll('button');
  const position = controls.querySelector('.album-carousel__position');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0;
  let drag = null;
  let dragged = false;

  const update = () => {
    current = Math.max(0, Math.min(slides.length - 1, Math.round(track.scrollLeft / track.clientWidth)));
    position.textContent = `${slides.length - current} / ${slides.length}`;
    buttons[0].disabled = current === 0;
    buttons[1].disabled = current === slides.length - 1;
  };
  const go = (index, instant = false) => {
    const target = Math.max(0, Math.min(slides.length - 1, index));
    track.scrollTo({ left: target * track.clientWidth, behavior: instant || reducedMotion.matches ? 'instant' : 'smooth' });
  };
  buttons.forEach((button) => button.addEventListener('click', () => go(current + Number(button.dataset.direction))));
  track.addEventListener('scroll', update, { passive: true });
  document.addEventListener('keydown', (event) => {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.target.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"]), [role="textbox"]')) return;
    const bounds = carousel.getBoundingClientRect();
    if (bounds.bottom <= 0 || bounds.top >= window.innerHeight) return;
    if ((event.key === 'Home' || event.key === 'End') && event.target !== track) return;
    const destinations = { ArrowLeft: current - 1, ArrowRight: current + 1, Home: 0, End: slides.length - 1 };
    if (!(event.key in destinations)) return;
    event.preventDefault();
    go(destinations[event.key]);
  });
  track.addEventListener('pointerdown', (event) => {
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    dragged = false;
    drag = { x: event.clientX, left: track.scrollLeft };
  });
  track.addEventListener('pointermove', (event) => {
    if (!drag) return;
    const distance = event.clientX - drag.x;
    if (Math.abs(distance) > 5) {
      dragged = true;
      track.setPointerCapture(event.pointerId);
      track.classList.add('is-dragging');
    }
    if (dragged) track.scrollLeft = drag.left - distance;
  });
  const release = () => {
    if (!drag) return;
    drag = null;
    track.classList.remove('is-dragging');
    if (dragged) go(Math.round(track.scrollLeft / track.clientWidth));
  };
  track.addEventListener('pointerup', release);
  track.addEventListener('pointercancel', release);
  track.addEventListener('pointerleave', () => { if (!dragged) drag = null; });
  track.addEventListener('click', (event) => { if (dragged) { event.preventDefault(); dragged = false; } }, true);
  let width = track.clientWidth;
  new ResizeObserver(() => {
    if (width !== track.clientWidth) {
      width = track.clientWidth;
      go(current, true);
    }
  }).observe(track);
  controls.hidden = false;
  update();
});
