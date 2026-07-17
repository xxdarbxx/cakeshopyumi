import { supabase } from '../../js/supabaseClient.js';
import { qs } from '../../js/utils/dom.js';
import { icons } from '../../js/utils/icons.js';

function timeAgo(dateStr) {
  const diff = (Date.now() - new Date(dateStr).getTime()) / 1000;
  if (diff < 60) return 'Just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

const TYPE_ICON = { info: icons.bell, success: icons.checkCircle, warning: icons.alertCircle, order: icons.shoppingBag };

export async function initNotifications() {
  const wrap = qs('.notif-wrap');
  const bell = qs('.notif-bell');
  const panel = qs('.notif-panel');
  const dot = qs('.notif-dot');
  if (!wrap) return;

  bell.innerHTML = icons.bell;
  bell.addEventListener('click', (e) => {
    e.stopPropagation();
    panel.classList.toggle('is-open');
  });
  document.addEventListener('click', (e) => { if (!wrap.contains(e.target)) panel.classList.remove('is-open'); });

  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(10);

  if (error || !data || data.length === 0) {
    panel.innerHTML = '<div class="notif-panel-head">Notifications</div><div class="notif-empty">You\'re all caught up!</div>';
    dot?.remove();
    return;
  }

  const hasUnread = data.some((n) => !n.is_read);
  if (!hasUnread) dot?.remove();

  panel.innerHTML = `
    <div class="notif-panel-head">Notifications</div>
    ${data
      .map(
        (n) => `
      <div class="notif-item${n.is_read ? '' : ' is-unread'}">
        <div class="notif-icon">${TYPE_ICON[n.type] || icons.bell}</div>
        <div>
          <div class="notif-title">${n.title}</div>
          ${n.message ? `<div class="activity-text">${n.message}</div>` : ''}
          <div class="notif-time">${timeAgo(n.created_at)}</div>
        </div>
      </div>`
      )
      .join('')}`;
}
