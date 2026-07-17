import { supabase } from '../supabaseClient.js';
import { qs, createEl, formatCurrency } from '../utils/dom.js';
import { icons, iconForIndex } from '../utils/icons.js';

const VISUAL_GRADIENTS = [
  'linear-gradient(135deg,#7c3aed,#c026d3)',
  'linear-gradient(135deg,#6d28d9,#a855f7)',
  'linear-gradient(135deg,#a855f7,#e879f9)',
  'linear-gradient(135deg,#4c1d95,#7c3aed)',
];

function productCard(product, i) {
  const card = createEl('article', { class: 'card card-hover product-card', 'data-reveal': 'up' });
  card.innerHTML = `
    <div class="product-visual" style="background:${VISUAL_GRADIENTS[i % VISUAL_GRADIENTS.length]}">
      ${product.image_url ? `<img src="${product.image_url}" alt="${product.name}" style="width:100%;height:100%;object-fit:cover" />` : iconForIndex(i)}
      ${product.is_featured ? '<span class="badge featured-badge" style="background:rgba(255,255,255,.9)">Bestseller</span>' : ''}
    </div>
    <div class="product-body">
      <h3>${product.name}</h3>
      <p>${product.description || ''}</p>
      <div class="product-footer">
        <span class="product-price">${formatCurrency(product.price)}</span>
        <button class="btn btn-ghost btn-sm" data-scroll-to="#contact">Order <span aria-hidden="true">→</span></button>
      </div>
    </div>`;
  return card;
}

export async function initProducts() {
  const grid = qs('#product-grid');
  const tabsEl = qs('#filter-tabs');
  if (!grid) return;

  const { data: categories } = await supabase.from('categories').select('*').order('sort_order');
  const { data: products, error } = await supabase
    .from('products')
    .select('*')
    .eq('is_active', true)
    .order('is_featured', { ascending: false });

  if (error || !products || products.length === 0) {
    grid.innerHTML = '<p class="state-empty">Our menu is being freshly updated — please check back shortly, or contact us for today\'s offerings.</p>';
    return;
  }

  function render(list) {
    grid.innerHTML = '';
    if (list.length === 0) {
      grid.innerHTML = '<p class="state-empty">No items in this category yet.</p>';
      return;
    }
    list.forEach((p, i) => grid.append(productCard(p, i)));
    import('../components/revealOnScroll.js').then((m) => m.initRevealOnScroll());
  }

  if (tabsEl && categories?.length) {
    const tabs = [{ id: 'all', name: 'All' }, ...categories];
    tabsEl.innerHTML = tabs
      .map((c, i) => `<button class="filter-tab${i === 0 ? ' is-active' : ''}" data-cat="${c.id}">${c.name}</button>`)
      .join('');
    tabsEl.addEventListener('click', (e) => {
      const btn = e.target.closest('.filter-tab');
      if (!btn) return;
      tabsEl.querySelectorAll('.filter-tab').forEach((t) => t.classList.remove('is-active'));
      btn.classList.add('is-active');
      const catId = btn.dataset.cat;
      render(catId === 'all' ? products : products.filter((p) => p.category_id === catId));
    });
  }

  render(products);
}
