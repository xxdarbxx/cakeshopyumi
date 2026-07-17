import { initTheme, bindThemeToggle } from './utils/theme.js';
import { qsa } from './utils/dom.js';
import { initNavbar } from './components/navbar.js';
import { initRevealOnScroll } from './components/revealOnScroll.js';

// Core UI wiring runs immediately and never depends on the network —
// nav/theme/animations must keep working even if Supabase is slow or unreachable.
initTheme();
bindThemeToggle();
initNavbar();
initRevealOnScroll();

// Supabase-backed sections load lazily via dynamic import so a slow/failed
// CDN or API fetch can't block the rest of the page's interactivity.
import('./public/contactForm.js').then((m) => m.initContactForm()).catch(console.error);
import('./public/products.js').then((m) => m.initProducts()).catch(console.error);
import('./public/gallery.js').then((m) => m.initGallery()).catch(console.error);
import('./public/testimonials.js').then((m) => m.initTestimonials()).catch(console.error);
import('./public/faqs.js').then((m) => m.initFaqs()).catch(console.error);

// Smooth-scroll for in-page CTAs (e.g. "Order" buttons that jump to #contact)
qsa('[data-scroll-to]').forEach((el) => {
  el.addEventListener('click', () => {
    document.querySelector(el.dataset.scrollTo)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

// Footer year
const yearEl = document.querySelector('[data-current-year]');
if (yearEl) yearEl.textContent = new Date().getFullYear();
