const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const root = document.documentElement;

const reveal = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('in');
      reveal.unobserve(entry.target);
    }
  },
  { rootMargin: '0px 0px -8% 0px' },
);
document.querySelectorAll('[data-reveal]').forEach((el) => reveal.observe(el));

// Each value is written on the element that uses it: on the root it would
// restyle the whole page on every scroll frame.
const bar = document.querySelector<HTMLElement>('.progress');
const rings = document.querySelectorAll<HTMLElement>('.ring .depth');

let queued = false;
const onScroll = () => {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => {
    queued = false;
    const max = root.scrollHeight - innerHeight;
    bar?.style.setProperty('--progress', String(max > 0 ? scrollY / max : 0));
    if (!reduced) rings.forEach((ring) => ring.style.setProperty('--spin', `${scrollY * -0.06}deg`));
  });
};
addEventListener('scroll', onScroll, { passive: true });
onScroll();

if (fine && !reduced) {
  document.querySelectorAll<HTMLElement>('[data-tilt]').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const box = card.getBoundingClientRect();
      const x = (e.clientX - box.left) / box.width;
      const y = (e.clientY - box.top) / box.height;
      card.style.setProperty('--ry', `${(x - 0.5) * 9}deg`);
      card.style.setProperty('--rx', `${(0.5 - y) * 9}deg`);
      card.style.setProperty('--px', `${x * 100}%`);
      card.style.setProperty('--py', `${y * 100}%`);
    });
    card.addEventListener('pointerleave', () => {
      card.style.removeProperty('--rx');
      card.style.removeProperty('--ry');
    });
  });

  document.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const box = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${(e.clientX - box.left - box.width / 2) * 0.18}px`);
      el.style.setProperty('--my', `${(e.clientY - box.top - box.height / 2) * 0.3}px`);
    });
    el.addEventListener('pointerleave', () => {
      el.style.removeProperty('--mx');
      el.style.removeProperty('--my');
    });
  });
}
