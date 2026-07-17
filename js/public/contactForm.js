import { supabase } from '../supabaseClient.js';
import { qs } from '../utils/dom.js';
import { validators, validateForm } from '../utils/validation.js';
import { showToast } from '../components/toast.js';

export function initContactForm() {
  const form = qs('#contact-form');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    // honeypot anti-spam: hidden field real users never fill in
    if (form.querySelector('[name="company"]')?.value) return;

    const isValid = validateForm(form, {
      name: [validators.required],
      email: [validators.required, validators.email],
      message: [validators.required, validators.minLength(10)],
    });
    if (!isValid) return;

    const submitBtn = form.querySelector('[type="submit"]');
    const originalLabel = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending…';

    const payload = {
      name: form.name.value.trim(),
      email: form.email.value.trim(),
      phone: form.phone.value.trim() || null,
      subject: form.subject.value.trim() || null,
      message: form.message.value.trim(),
    };

    const { error } = await supabase.from('messages').insert(payload);

    submitBtn.disabled = false;
    submitBtn.textContent = originalLabel;

    if (error) {
      showToast('Something went wrong sending your message. Please try again or call us directly.', 'error');
      return;
    }

    showToast("Thanks! We've received your message and will get back to you soon.", 'success');
    form.reset();
  });
}
