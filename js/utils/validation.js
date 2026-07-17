export const validators = {
  required: (value) => (value && String(value).trim().length > 0) || 'This field is required.',
  email: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) || 'Enter a valid email address.',
  phone: (value) => /^[0-9+\-\s()]{7,}$/.test(value) || 'Enter a valid phone number.',
  minLength: (min) => (value) => (value && value.length >= min) || `Must be at least ${min} characters.`,
  positiveNumber: (value) => (Number(value) > 0) || 'Must be a positive number.',
};

const formsWithLiveClearing = new WeakSet();

/**
 * Validates a form's fields against a rule map and toggles .has-error/.field-error
 * on wrapping elements with [data-field] matching each key. On first call, also
 * wires each field to clear its own error as soon as the user edits it again,
 * so a stale "required" message can't linger after they've already typed a value.
 * @param {HTMLFormElement} form
 * @param {Record<string, Array<Function>>} rules
 * @returns {boolean} true if the whole form is valid
 */
export function validateForm(form, rules) {
  if (!formsWithLiveClearing.has(form)) {
    formsWithLiveClearing.add(form);
    for (const name of Object.keys(rules)) {
      const input = form.querySelector(`[name="${name}"]`);
      const wrapper = form.querySelector(`[data-field="${name}"]`);
      input?.addEventListener('input', () => wrapper?.classList.remove('has-error'));
    }
  }

  let isValid = true;
  for (const [name, checks] of Object.entries(rules)) {
    const input = form.querySelector(`[name="${name}"]`);
    const wrapper = form.querySelector(`[data-field="${name}"]`);
    if (!input) continue;
    let message = '';
    for (const check of checks) {
      const result = check(input.value);
      if (result !== true) { message = result; break; }
    }
    if (message) {
      isValid = false;
      wrapper?.classList.add('has-error');
      const errorEl = wrapper?.querySelector('.field-error');
      if (errorEl) errorEl.textContent = message;
    } else {
      wrapper?.classList.remove('has-error');
    }
  }
  return isValid;
}
