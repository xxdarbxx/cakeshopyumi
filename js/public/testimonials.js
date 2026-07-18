import { supabase } from '../supabaseClient.js';
import { qs } from '../utils/dom.js';
import { icons } from '../utils/icons.js';
import { initTestimonialSlider } from '../components/testimonialSlider.js';

function initials(name = '') {
  return name.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase();
}

export async function initTestimonials() {
  const root = qs('#testimonial-slider');
  if (!root) return;
  const track = qs('.testimonial-slides', root);

  const { data, error } = await supabase
    .from('testimonials')
    .select('*')
    .eq('is_published', true)
    .order('created_at', { ascending: false });

  if (error || !data || data.length === 0) {
    root.innerHTML = '<p class="state-empty">Be the first to share your experience with us!</p>';
    return;
  }

  track.innerHTML = data
    .map(
      (t) => `
    <div class="testimonial-slide">
      <div class="card testimonial-card">
        <div class="testimonial-stars">${icons.star.repeat(t.rating)}</div>
        <p class="testimonial-quote">"${t.message}"</p>
        ${t.avatar_url
          ? `<img class="testimonial-author-avatar" src="${t.avatar_url}" alt="" style="object-fit:cover" />`
          : `<div class="testimonial-author-avatar">${initials(t.customer_name)}</div>`}
        <strong>${t.customer_name}</strong>
      </div>
    </div>`
    )
    .join('');

  initTestimonialSlider(root);
}
