import { createEl } from '../../js/utils/dom.js';
import { icons } from '../../js/utils/icons.js';

/**
 * Wires open/close behavior for a `.modal-overlay` element already in the DOM
 * (overlay click, close buttons, Escape key).
 */
export function initModal(overlayEl) {
  function open() { overlayEl.classList.add('is-open'); }
  function close() { overlayEl.classList.remove('is-open'); }

  overlayEl.addEventListener('click', (e) => {
    if (e.target === overlayEl || e.target.closest('[data-modal-close]')) close();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && overlayEl.classList.contains('is-open')) close();
  });

  return { open, close, el: overlayEl };
}

let confirmOverlay;

/**
 * Shows a reusable confirmation modal (e.g. before deleting a row).
 * @returns {Promise<boolean>} resolves true if the user confirmed
 */
export function confirmDialog({ title = 'Are you sure?', message = '', confirmLabel = 'Delete', danger = true } = {}) {
  if (!confirmOverlay) {
    confirmOverlay = createEl('div', { class: 'modal-overlay' });
    document.body.append(confirmOverlay);
  }

  return new Promise((resolve) => {
    confirmOverlay.innerHTML = `
      <div class="modal" style="max-width:420px">
        <div class="modal-header"><h3 style="font-size:1.1rem">${title}</h3><button class="btn-icon btn-ghost" data-modal-close>${icons.close}</button></div>
        <div class="modal-body"><p>${message}</p></div>
        <div class="modal-footer">
          <button class="btn btn-secondary" data-cancel>Cancel</button>
          <button class="btn ${danger ? '' : 'btn-primary'}" data-confirm style="${danger ? 'background:#dc2626;color:#fff' : ''}">${confirmLabel}</button>
        </div>
      </div>`;

    const close = (result) => {
      confirmOverlay.classList.remove('is-open');
      resolve(result);
    };

    confirmOverlay.querySelector('[data-cancel]').addEventListener('click', () => close(false));
    confirmOverlay.querySelector('[data-confirm]').addEventListener('click', () => close(true));
    confirmOverlay.addEventListener('click', (e) => { if (e.target === confirmOverlay || e.target.closest('[data-modal-close]')) close(false); }, { once: true });

    confirmOverlay.classList.add('is-open');
  });
}
