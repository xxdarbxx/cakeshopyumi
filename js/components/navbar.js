import { qs, qsa } from '../utils/dom.js';

export function initNavbar() {
  const header = qs('.site-header');
  const toggle = qs('.nav-toggle');
  const navLinks = qs('.nav-links');
  if (!header) return;

  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 24);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  if (toggle && navLinks) {
    toggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(isOpen));
    });
    qsa('a', navLinks).forEach((link) => link.addEventListener('click', () => navLinks.classList.remove('is-open')));
  }

  // Scroll-spy: highlight nav link matching the section in view
  const sections = qsa('section[id]');
  const links = qsa('.nav-links a[href^="#"]');
  if (sections.length && links.length && 'IntersectionObserver' in window) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            links.forEach((l) => l.classList.toggle('is-active', l.getAttribute('href') === `#${entry.target.id}`));
          }
        });
      },
      { rootMargin: '-40% 0px -55% 0px' }
    );
    sections.forEach((s) => spy.observe(s));
  }
}
