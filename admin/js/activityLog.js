import { supabase } from '../../js/supabaseClient.js';
import { icons } from '../../js/utils/icons.js';

/**
 * Records an admin action. Call this after a successful create/update/delete
 * so the Overview page's "Recent Activity" feed and audit trail stay accurate.
 */
export async function logActivity(action, entityType, entityId, description) {
  const { data: { user } } = await supabase.auth.getUser();
  await supabase.from('activity_logs').insert({
    user_id: user?.id,
    action,
    entity_type: entityType,
    entity_id: String(entityId ?? ''),
    description,
  });
}

function timeAgo(dateStr) {
  const diff = (Date.now() - new Date(dateStr).getTime()) / 1000;
  if (diff < 60) return 'Just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

const ACTION_ICON = { create: icons.plus, update: icons.edit, delete: icons.trash };

export async function renderRecentActivity(container, limit = 8) {
  const { data, error } = await supabase
    .from('activity_logs')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error || !data || data.length === 0) {
    container.innerHTML = '<p class="table-empty">No activity yet — actions you take in the dashboard will show up here.</p>';
    return;
  }

  container.innerHTML = data
    .map(
      (log) => `
    <div class="activity-item">
      <div class="activity-icon">${ACTION_ICON[log.action] || icons.activity}</div>
      <div>
        <div class="activity-text">${log.description || `${log.action} ${log.entity_type}`}</div>
        <div class="activity-time">${timeAgo(log.created_at)}</div>
      </div>
    </div>`
    )
    .join('');
}
