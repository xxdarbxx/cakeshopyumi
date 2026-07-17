/**
 * Wires up a simple, dependency-free slide-based carousel.
 * @param {HTMLElement} root - element containing .testimonial-slides, .testimonial-nav, arrows
 */
export function initTestimonialSlider(root) {
  const track = root.querySelector('.testimonial-slides');
  const slides = Array.from(root.querySelectorAll('.testimonial-slide'));
  const nav = root.querySelector('.testimonial-nav');
  const prevBtn = root.querySelector('.testimonial-arrow.prev');
  const nextBtn = root.querySelector('.testimonial-arrow.next');
  if (!track || slides.length === 0) return;

  let index = 0;
  let timer;

  nav.innerHTML = slides.map((_, i) => `<button class="testimonial-dot${i === 0 ? ' is-active' : ''}" data-i="${i}" aria-label="Go to testimonial ${i + 1}"></button>`).join('');
  const dots = Array.from(nav.querySelectorAll('.testimonial-dot'));

  function render() {
    track.style.transform = `translateX(-${index * 100}%)`;
    dots.forEach((dot, i) => dot.classList.toggle('is-active', i === index));
  }

  function go(i) {
    index = (i + slides.length) % slides.length;
    render();
  }

  function startAutoplay() {
    stopAutoplay();
    timer = setInterval(() => go(index + 1), 6000);
  }
  function stopAutoplay() { if (timer) clearInterval(timer); }

  prevBtn?.addEventListener('click', () => { go(index - 1); startAutoplay(); });
  nextBtn?.addEventListener('click', () => { go(index + 1); startAutoplay(); });
  dots.forEach((dot) => dot.addEventListener('click', () => { go(Number(dot.dataset.i)); startAutoplay(); }));
  root.addEventListener('mouseenter', stopAutoplay);
  root.addEventListener('mouseleave', startAutoplay);

  render();
  if (slides.length > 1) startAutoplay();
}
