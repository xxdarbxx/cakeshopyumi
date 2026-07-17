import { supabase } from '../supabaseClient.js';
import { qs } from '../utils/dom.js';
import { icons } from '../utils/icons.js';
import { initFaqAccordion } from '../components/faqAccordion.js';

export async function initFaqs() {
  const list = qs('#faq-list');
  if (!list) return;

  const { data, error } = await supabase
    .from('faqs')
    .select('*')
    .eq('is_published', true)
    .order('sort_order');

  if (error || !data || data.length === 0) {
    list.innerHTML = '<p class="state-empty">FAQs are coming soon — feel free to reach out with any questions!</p>';
    return;
  }

  list.innerHTML = data
    .map(
      (f) => `
    <div class="faq-item">
      <button class="faq-question">${f.question}<span class="chevron">${icons.chevronDown}</span></button>
      <div class="faq-answer"><div class="faq-answer-inner">${f.answer}</div></div>
    </div>`
    )
    .join('');

  initFaqAccordion(list);
}
