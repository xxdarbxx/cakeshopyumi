import { requireAuth, logout } from './auth.js';
import { initSidebar } from './sidebar.js';
import { initNotifications } from './notifications.js';
import { initTheme, bindThemeToggle } from '../../js/utils/theme.js';
import { icons } from '../../js/utils/icons.js';

const NAV_ITEMS = [
  { href: 'index.html', label: 'Overview', icon: 'dashboard' },
  { href: 'categories.html', label: 'Categories', icon: 'tag' },
  { href: 'products.html', label: 'Products', icon: 'cake' },
  { href: 'customers.html', label: 'Customers', icon: 'users' },
  { href: 'orders.html', label: 'Orders', icon: 'shoppingBag' },
  { href: 'users.html', label: 'Users', icon: 'shield' },
  { href: 'reports.html', label: 'Reports', icon: 'barChart' },
  { href: 'settings.html', label: 'Settings', icon: 'settings' },
];

/**
 * Renders the sidebar + topnav shell around a page's existing
 * `<main class="admin-content">`, guards the page behind auth, and wires
 * theme/sidebar/notifications/profile menu.
 *
 * Expected markup before calling this:
 *   <div class="admin-shell" id="admin-shell-root">
 *     <main class="admin-content">...page-specific content...</main>
 *   </div>
 *
 * @param {string} pageTitle - shown in the topnav heading
 * @returns {Promise<{user, profile}|null>} the authenticated session, or null if redirected to login
 */
export async function mountAdminShell(pageTitle) {
  const shellRoot = document.getElementById('admin-shell-root');
  const content = shellRoot.querySelector('.admin-content');
  content?.remove();

  shellRoot.innerHTML = `
    <div class="sidebar-scrim"></div>
    <aside class="admin-sidebar">
      <div class="sidebar-brand">
        <img src="../images/icons/logo-mark.svg" alt="" width="30" height="30" />
        <span class="sidebar-brand-text">Yumi's Admin</span>
      </div>
      <nav class="sidebar-nav" aria-label="Admin">
        ${NAV_ITEMS.map((item) => `<a href="${item.href}" class="sidebar-link">${icons[item.icon]}<span class="sidebar-label">${item.label}</span></a>`).join('')}
      </nav>
      <div class="sidebar-footer">
        <button class="sidebar-collapse" aria-label="Collapse sidebar">${icons.chevronLeft}</button>
      </div>
    </aside>
    <div class="admin-main">
      <header class="admin-topnav">
        <div style="display:flex;align-items:center;gap:14px">
          <button class="btn-icon btn-ghost mobile-sidebar-toggle" aria-label="Open menu">${icons.menu}</button>
          <h1 class="topnav-title">${pageTitle}</h1>
        </div>
        <div class="topnav-actions">
          <button class="theme-toggle" data-theme-toggle aria-label="Toggle dark mode">${icons.sun}${icons.moon}</button>
          <div class="notif-wrap">
            <button class="btn-icon btn-ghost notif-bell" aria-label="Notifications"></button>
            <span class="notif-dot"></span>
            <div class="notif-panel"></div>
          </div>
          <div class="profile-wrap">
            <button class="profile-btn" id="profile-btn">
              <span class="profile-avatar" id="profile-avatar">–</span>
              <span class="profile-meta"><strong id="profile-name">Loading…</strong><span id="profile-role"></span></span>
            </button>
            <div class="profile-panel" id="profile-panel">
              <a href="settings.html">${icons.settings} Settings</a>
              <button id="logout-btn">${icons.logout} Sign Out</button>
            </div>
          </div>
        </div>
      </header>
    </div>`;

  if (content) shellRoot.querySelector('.admin-main').append(content);

  initTheme();
  bindThemeToggle();
  initSidebar();

  const profilePanel = document.getElementById('profile-panel');
  document.getElementById('profile-btn').addEventListener('click', (e) => { e.stopPropagation(); profilePanel.classList.toggle('is-open'); });
  document.addEventListener('click', (e) => { if (!e.target.closest('.profile-wrap')) profilePanel.classList.remove('is-open'); });
  document.getElementById('logout-btn').addEventListener('click', logout);

  const auth = await requireAuth();
  if (!auth) return null;

  const name = auth.profile?.full_name || auth.user.email;
  document.getElementById('profile-name').textContent = name;
  document.getElementById('profile-role').textContent = auth.profile?.role === 'admin' ? 'Administrator' : 'Staff';
  document.getElementById('profile-avatar').textContent = name.slice(0, 2).toUpperCase();

  initNotifications();

  return auth;
}
