/**
 * [data-enter]: its children lift in, one after another, the first time it is scrolled into view.
 * Only what starts below the screen waits, so nothing already on show ever blinks. Styles: global.css.
 */
const io = new IntersectionObserver((entries) => {
  for (const { isIntersecting, target } of entries) {
    if (!isIntersecting) continue;
    target.classList.replace('enter', 'entered');
    io.unobserve(target);
  }
}, { rootMargin: '0px 0px -18% 0px' });

document.querySelectorAll('[data-enter]').forEach((el) => {
  if (el.getBoundingClientRect().top < innerHeight) return;
  el.classList.add('enter');
  io.observe(el);
});
