import { supabase } from '../supabaseClient.js';
import { qs, createEl } from '../utils/dom.js';
import { icons, iconForIndex } from '../utils/icons.js';

const VISUAL_GRADIENTS = [
  'linear-gradient(135deg,#6d28d9,#c026d3)',
  'linear-gradient(135deg,#a855f7,#7c3aed)',
  'linear-gradient(135deg,#c026d3,#e879f9)',
];
const ASPECTS = [1, 1.3, 0.8, 1.1];

function openLightbox(item) {
  const overlay = qs('#lightbox');
  const content = qs('.lightbox-content', overlay);
  content.style.background = item.background;
  content.innerHTML = `<button class="lightbox-close" data-close-lightbox>${icons.close}</button>${item.imageUrl ? `<img src="${item.imageUrl}" alt="${item.caption || ''}" style="width:100%;height:100%;object-fit:cover;border-radius:inherit" />` : item.icon}<span class="lightbox-caption">${item.caption || ''}</span>`;
  overlay.classList.add('is-open');
}

export async function initGallery() {
  const grid = qs('#gallery-grid');
  if (!grid) return;

  const { data: images, error } = await supabase.from('gallery').select('*').order('sort_order');

  if (error || !images || images.length === 0) {
    grid.innerHTML = '<p class="state-empty">Gallery photos are being curated — check back soon!</p>';
    return;
  }

  grid.innerHTML = '';
  images.forEach((img, i) => {
    const background = VISUAL_GRADIENTS[i % VISUAL_GRADIENTS.length];
    const icon = iconForIndex(i);
    const el = createEl('div', { class: 'gallery-item', 'data-reveal': 'scale' });
    el.style.setProperty('--ar', ASPECTS[i % ASPECTS.length]);
    el.innerHTML = `
      <div class="gallery-visual" style="background:${background}">
        ${img.image_url ? `<img src="${img.image_url}" alt="${img.caption || ''}" style="width:100%;height:100%;object-fit:cover" />` : icon}
      </div>
      ${img.caption ? `<div class="gallery-caption">${img.caption}</div>` : ''}`;
    el.addEventListener('click', () => openLightbox({ background, icon, caption: img.caption, imageUrl: img.image_url }));
    grid.append(el);
  });

  const overlay = qs('#lightbox');
  overlay?.addEventListener('click', (e) => {
    if (e.target === overlay || e.target.closest('[data-close-lightbox]')) overlay.classList.remove('is-open');
  });

  import('../components/revealOnScroll.js').then((m) => m.initRevealOnScroll());
}
