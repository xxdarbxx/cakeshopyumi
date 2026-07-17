import { supabase } from '../../../js/supabaseClient.js';
import { mountAdminShell } from '../shell.js';
import { createDataTable } from '../dataTable.js';
import { initModal } from '../modal.js';
import { logActivity } from '../activityLog.js';
import { validateForm, validators } from '../../../js/utils/validation.js';
import { showToast } from '../../../js/components/toast.js';
import { icons } from '../../../js/utils/icons.js';
import { formatDate } from '../../../js/utils/dom.js';

document.getElementById('icon-close').innerHTML = icons.close;

const modal = initModal(document.getElementById('user-modal'));
const form = document.getElementById('user-form');
let table;

async function loadRows() {
  const { data, error } = await supabase.from('profiles').select('*').order('created_at');
  if (error) { showToast('Could not load users: ' + error.message, 'error'); return; }
  table.setData(data || []);
}

function openForEdit(row) {
  form.id.value = row.id;
  form.full_name.value = row.full_name || '';
  form.role.value = row.role;
  document.getElementById('user-email').value = '(managed in Supabase Dashboard)';
  modal.open();
}

document.getElementById('save-btn').addEventListener('click', async () => {
  const isValid = validateForm(form, { full_name: [validators.required] });
  if (!isValid) return;

  const payload = { full_name: form.full_name.value.trim(), role: form.role.value };
  const { error } = await supabase.from('profiles').update(payload).eq('id', form.id.value);
  if (error) { showToast('Could not save: ' + error.message, 'error'); return; }
  await logActivity('update', 'profile', form.id.value, `Updated user "${payload.full_name}" (${payload.role})`);
  showToast('User updated.', 'success');
  modal.close();
  loadRows();
});

(async () => {
  const auth = await mountAdminShell('Users');
  if (!auth) return;

  table = createDataTable({
    root: document.getElementById('table-root'),
    columns: [
      { key: 'avatar', label: '', render: (r) => r.avatar_url ? `<img class="row-thumb" style="border-radius:50%" src="${r.avatar_url}" alt="" />` : `<span class="row-thumb" style="border-radius:50%;background:var(--gradient-brand);color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:0.75rem">${(r.full_name || '?').slice(0, 2).toUpperCase()}</span>` },
      { key: 'full_name', label: 'Name', sortable: true },
      { key: 'role', label: 'Role', sortable: true, render: (r) => `<span class="badge ${r.role === 'admin' ? 'badge-info' : ''}">${r.role}</span>` },
      { key: 'created_at', label: 'Joined', sortable: true, render: (r) => formatDate(r.created_at) },
    ],
    searchKeys: ['full_name', 'role'],
    rowActions: (row) => [{ icon: icons.edit, label: 'Edit', onClick: openForEdit }],
    emptyMessage: 'No staff accounts yet — create one in the Supabase Dashboard.',
  });

  loadRows();
})();
