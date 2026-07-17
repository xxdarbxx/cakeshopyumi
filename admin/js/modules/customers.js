import { supabase } from '../../../js/supabaseClient.js';
import { mountAdminShell } from '../shell.js';
import { createDataTable } from '../dataTable.js';
import { initModal, confirmDialog } from '../modal.js';
import { logActivity } from '../activityLog.js';
import { validateForm, validators } from '../../../js/utils/validation.js';
import { showToast } from '../../../js/components/toast.js';
import { icons } from '../../../js/utils/icons.js';

document.getElementById('icon-plus').innerHTML = icons.plus;
document.getElementById('icon-close').innerHTML = icons.close;

const modal = initModal(document.getElementById('customer-modal'));
const form = document.getElementById('customer-form');
let table;

async function loadRows() {
  const { data, error } = await supabase.from('customers').select('*').order('created_at', { ascending: false });
  if (error) { showToast('Could not load customers: ' + error.message, 'error'); return; }
  table.setData(data || []);
}

function openForCreate() {
  form.reset();
  form.id.value = '';
  document.getElementById('modal-title').textContent = 'Add Customer';
  modal.open();
}

function openForEdit(row) {
  form.id.value = row.id;
  form.full_name.value = row.full_name;
  form.email.value = row.email || '';
  form.phone.value = row.phone || '';
  form.address.value = row.address || '';
  form.notes.value = row.notes || '';
  document.getElementById('modal-title').textContent = 'Edit Customer';
  modal.open();
}

async function handleDelete(row) {
  const ok = await confirmDialog({ message: `Delete "${row.full_name}"? Their order history will remain but lose this customer link.` });
  if (!ok) return;
  const { error } = await supabase.from('customers').delete().eq('id', row.id);
  if (error) { showToast('Could not delete: ' + error.message, 'error'); return; }
  await logActivity('delete', 'customer', row.id, `Deleted customer "${row.full_name}"`);
  showToast('Customer deleted.', 'success');
  loadRows();
}

document.getElementById('add-btn').addEventListener('click', openForCreate);

document.getElementById('save-btn').addEventListener('click', async () => {
  const isValid = validateForm(form, {
    full_name: [validators.required],
    email: [(v) => !v || validators.email(v)],
  });
  if (!isValid) return;

  const payload = {
    full_name: form.full_name.value.trim(),
    email: form.email.value.trim() || null,
    phone: form.phone.value.trim() || null,
    address: form.address.value.trim() || null,
    notes: form.notes.value.trim() || null,
  };

  const isEdit = Boolean(form.id.value);
  let entityId = form.id.value;
  let error;
  if (isEdit) {
    ({ error } = await supabase.from('customers').update(payload).eq('id', entityId));
  } else {
    const result = await supabase.from('customers').insert(payload).select().single();
    error = result.error;
    entityId = result.data?.id;
  }

  if (error) { showToast('Could not save: ' + error.message, 'error'); return; }
  await logActivity(isEdit ? 'update' : 'create', 'customer', entityId, `${isEdit ? 'Updated' : 'Created'} customer "${payload.full_name}"`);
  showToast(`Customer ${isEdit ? 'updated' : 'created'}.`, 'success');
  modal.close();
  loadRows();
});

(async () => {
  const auth = await mountAdminShell('Customers');
  if (!auth) return;

  table = createDataTable({
    root: document.getElementById('table-root'),
    columns: [
      { key: 'full_name', label: 'Name', sortable: true },
      { key: 'email', label: 'Email', render: (r) => r.email || '—' },
      { key: 'phone', label: 'Phone', render: (r) => r.phone || '—' },
      { key: 'created_at', label: 'Joined', sortable: true, render: (r) => new Date(r.created_at).toLocaleDateString('en-PH') },
    ],
    searchKeys: ['full_name', 'email', 'phone'],
    rowActions: (row) => [
      { icon: icons.edit, label: 'Edit', onClick: openForEdit },
      { icon: icons.trash, label: 'Delete', danger: true, onClick: handleDelete },
    ],
    emptyMessage: 'No customers yet.',
  });

  loadRows();
})();
