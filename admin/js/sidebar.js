import { qs, qsa } from '../../js/utils/dom.js';

const STORAGE_KEY = 'yumi-admin-sidebar-collapsed';

export function initSidebar() {
  const shell = qs('.admin-shell');
  if (!shell) return;

  // Highlight the nav link matching the current page.
  const current = window.location.pathname.split('/').pop() || 'index.html';
  qsa('.sidebar-link').forEach((link) => {
    link.classList.toggle('is-active', link.getAttribute('href') === current);
  });

  // Desktop collapse/expand, persisted across pages.
  if (localStorage.getItem(STORAGE_KEY) === '1') shell.classList.add('is-collapsed');
  qs('.sidebar-collapse')?.addEventListener('click', () => {
    const collapsed = shell.classList.toggle('is-collapsed');
    localStorage.setItem(STORAGE_KEY, collapsed ? '1' : '0');
  });

  // Mobile slide-in sidebar.
  const openMobile = () => shell.classList.add('is-mobile-open');
  const closeMobile = () => shell.classList.remove('is-mobile-open');
  qs('.mobile-sidebar-toggle')?.addEventListener('click', openMobile);
  qs('.sidebar-scrim')?.addEventListener('click', closeMobile);
  qsa('.sidebar-link').forEach((link) => link.addEventListener('click', closeMobile));
}
