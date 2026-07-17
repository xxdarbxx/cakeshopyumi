import { supabase } from '../../../js/supabaseClient.js';
import { mountAdminShell } from '../shell.js';
import { createDataTable } from '../dataTable.js';
import { initModal, confirmDialog } from '../modal.js';
import { logActivity } from '../activityLog.js';
import { showToast } from '../../../js/components/toast.js';
import { icons } from '../../../js/utils/icons.js';
import { slugify } from '../../../js/utils/dom.js';

document.getElementById('icon-plus').innerHTML = icons.plus;
document.getElementById('icon-close').innerHTML = icons.close;

const modal = initModal(document.getElementById('category-modal'));
const form = document.getElementById('category-form');
let table;

async function loadRows() {
  const { data, error } = await supabase.from('categories').select('*').order('sort_order');
  if (error) { showToast('Could not load categories: ' + error.message, 'error'); return; }
  table.setData(data || []);
}

function openForCreate() {
  form.reset();
  form.id.value = '';
  document.getElementById('modal-title').textContent = 'Add Category';
  modal.open();
}

function openForEdit(row) {
  form.id.value = row.id;
  form.name.value = row.name;
  form.description.value = row.description || '';
  form.sort_order.value = row.sort_order;
  document.getElementById('modal-title').textContent = 'Edit Category';
  modal.open();
}

async function handleDelete(row) {
  const ok = await confirmDialog({ message: `Delete "${row.name}"? Products in this category will become uncategorized.` });
  if (!ok) return;
  const { error } = await supabase.from('categories').delete().eq('id', row.id);
  if (error) { showToast('Could not delete: ' + error.message, 'error'); return; }
  await logActivity('delete', 'category', row.id, `Deleted category "${row.name}"`);
  showToast('Category deleted.', 'success');
  loadRows();
}

document.getElementById('add-btn').addEventListener('click', openForCreate);

document.getElementById('save-btn').addEventListener('click', async () => {
  if (!form.name.value.trim()) { showToast('Category name is required.', 'error'); return; }

  const payload = {
    name: form.name.value.trim(),
    slug: slugify(form.name.value),
    description: form.description.value.trim() || null,
    sort_order: Number(form.sort_order.value) || 0,
  };

  const isEdit = Boolean(form.id.value);
  let entityId = form.id.value;
  let error;
  if (isEdit) {
    ({ error } = await supabase.from('categories').update(payload).eq('id', entityId));
  } else {
    const result = await supabase.from('categories').insert(payload).select().single();
    error = result.error;
    entityId = result.data?.id;
  }

  if (error) { showToast('Could not save: ' + error.message, 'error'); return; }
  await logActivity(isEdit ? 'update' : 'create', 'category', entityId, `${isEdit ? 'Updated' : 'Created'} category "${payload.name}"`);
  showToast(`Category ${isEdit ? 'updated' : 'created'}.`, 'success');
  modal.close();
  loadRows();
});

(async () => {
  const auth = await mountAdminShell('Categories');
  if (!auth) return;

  table = createDataTable({
    root: document.getElementById('table-root'),
    columns: [
      { key: 'name', label: 'Name', sortable: true },
      { key: 'description', label: 'Description', render: (r) => r.description ? `<span style="color:var(--text-muted)">${r.description.slice(0, 60)}${r.description.length > 60 ? '…' : ''}</span>` : '—' },
      { key: 'sort_order', label: 'Sort', sortable: true },
    ],
    searchKeys: ['name', 'description'],
    rowActions: (row) => [
      { icon: icons.edit, label: 'Edit', onClick: openForEdit },
      { icon: icons.trash, label: 'Delete', danger: true, onClick: handleDelete },
    ],
    emptyMessage: 'No categories yet — add your first one to start building the menu.',
  });

  loadRows();
})();
