import { createEl } from '../utils/dom.js';

let stackEl;

function ensureStack() {
  if (!stackEl) {
    stackEl = createEl('div', { class: 'toast-stack', 'aria-live': 'polite' });
    document.body.append(stackEl);
  }
  return stackEl;
}

const ICONS = {
  success: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#22c55e" stroke-width="2"><path d="M20 6 9 17l-5-5"/></svg>',
  error: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#ef4444" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M15 9l-6 6M9 9l6 6"/></svg>',
  info: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>',
};

/**
 * Shows a transient toast notification.
 * @param {string} message
 * @param {'success'|'error'|'info'} type
 */
export function showToast(message, type = 'info', duration = 3600) {
  const stack = ensureStack();
  const toast = createEl('div', { class: `toast ${type}`, html: `${ICONS[type] || ICONS.info}<span>${message}</span>` });
  stack.append(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(8px)';
    toast.style.transition = 'opacity 200ms ease, transform 200ms ease';
    setTimeout(() => toast.remove(), 220);
  }, duration);
}
