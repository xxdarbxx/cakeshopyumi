import { supabase } from '../../../js/supabaseClient.js';
import { mountAdminShell } from '../shell.js';
import { createDataTable } from '../dataTable.js';
import { initModal, confirmDialog } from '../modal.js';
import { logActivity } from '../activityLog.js';
import { uploadImage, initDropzone } from '../uploads.js';
import { showToast } from '../../../js/components/toast.js';
import { icons } from '../../../js/utils/icons.js';
import { slugify, formatCurrency, escapeHtml } from '../../../js/utils/dom.js';
import { STORAGE_BUCKETS } from '../../../js/config.js';

document.getElementById('icon-plus').innerHTML = icons.plus;
document.getElementById('icon-close').innerHTML = icons.close;
document.getElementById('icon-upload').innerHTML = icons.upload;

const modal = initModal(document.getElementById('product-modal'));
const form = document.getElementById('product-form');
const categorySelect = document.getElementById('prod-category');
let table, categories = [], pendingImageFile, pendingImageUrl;

initDropzone(
  document.getElementById('image-dropzone'),
  document.getElementById('image-input'),
  document.getElementById('image-preview'),
  (file) => { pendingImageFile = file; }
);

async function loadCategories() {
  const { data } = await supabase.from('categories').select('*').order('sort_order');
  categories = data || [];
  categorySelect.innerHTML = '<option value="">Uncategorized</option>' + categories.map((c) => `<option value="${c.id}">${escapeHtml(c.name)}</option>`).join('');
}

async function loadRows() {
  const { data, error } = await supabase.from('products').select('*, categories(name)').order('created_at', { ascending: false });
  if (error) { showToast('Could not load products: ' + error.message, 'error'); return; }
  table.setData(data || []);
}

function resetImagePreview(url) {
  const preview = document.getElementById('image-preview');
  pendingImageFile = null;
  pendingImageUrl = url || null;
  if (url) { preview.src = url; preview.style.display = 'block'; }
  else { preview.style.display = 'none'; preview.src = ''; }
}

function openForCreate() {
  form.reset();
  form.id.value = '';
  form.is_active.checked = true;
  resetImagePreview(null);
  document.getElementById('modal-title').textContent = 'Add Product';
  modal.open();
}

function openForEdit(row) {
  form.id.value = row.id;
  form.name.value = row.name;
  form.category_id.value = row.category_id || '';
  form.description.value = row.description || '';
  form.price.value = row.price;
  form.is_featured.checked = row.is_featured;
  form.is_active.checked = row.is_active;
  resetImagePreview(row.image_url);
  document.getElementById('modal-title').textContent = 'Edit Product';
  modal.open();
}

async function handleDelete(row) {
  const ok = await confirmDialog({ message: `Delete "${row.name}"? This cannot be undone.` });
  if (!ok) return;
  const { error } = await supabase.from('products').delete().eq('id', row.id);
  if (error) { showToast('Could not delete: ' + error.message, 'error'); return; }
  await logActivity('delete', 'product', row.id, `Deleted product "${row.name}"`);
  showToast('Product deleted.', 'success');
  loadRows();
}

document.getElementById('add-btn').addEventListener('click', openForCreate);

document.getElementById('save-btn').addEventListener('click', async () => {
  if (!form.name.value.trim() || !form.price.value) { showToast('Name and price are required.', 'error'); return; }

  const saveBtn = document.getElementById('save-btn');
  saveBtn.disabled = true;
  saveBtn.textContent = 'Saving…';

  let imageUrl = pendingImageUrl;
  if (pendingImageFile) {
    try {
      imageUrl = await uploadImage(pendingImageFile, STORAGE_BUCKETS.products, 'products');
    } catch (err) {
      showToast('Image upload failed: ' + err.message, 'error');
      saveBtn.disabled = false;
      saveBtn.textContent = 'Save Product';
      return;
    }
  }

  const payload = {
    name: form.name.value.trim(),
    slug: slugify(form.name.value) + '-' + Date.now().toString(36),
    category_id: form.category_id.value || null,
    description: form.description.value.trim() || null,
    price: Number(form.price.value),
    image_url: imageUrl,
    is_featured: form.is_featured.checked,
    is_active: form.is_active.checked,
  };

  const isEdit = Boolean(form.id.value);
  if (isEdit) delete payload.slug; // keep the original slug stable on edit

  let entityId = form.id.value;
  let error;
  if (isEdit) {
    ({ error } = await supabase.from('products').update(payload).eq('id', entityId));
  } else {
    const result = await supabase.from('products').insert(payload).select().single();
    error = result.error;
    entityId = result.data?.id;
  }

  saveBtn.disabled = false;
  saveBtn.textContent = 'Save Product';

  if (error) { showToast('Could not save: ' + error.message, 'error'); return; }
  await logActivity(isEdit ? 'update' : 'create', 'product', entityId, `${isEdit ? 'Updated' : 'Created'} product "${payload.name}"`);
  showToast(`Product ${isEdit ? 'updated' : 'created'}.`, 'success');
  modal.close();
  loadRows();
});

(async () => {
  const auth = await mountAdminShell('Products');
  if (!auth) return;

  await loadCategories();

  table = createDataTable({
    root: document.getElementById('table-root'),
    columns: [
      { key: 'image_url', label: '', render: (r) => r.image_url ? `<img class="row-thumb" src="${r.image_url}" alt="" />` : `<span class="row-thumb" style="background:var(--gradient-brand);display:flex;align-items:center;justify-content:center;color:#fff">${icons.cake}</span>` },
      { key: 'name', label: 'Name', sortable: true },
      { key: 'category', label: 'Category', render: (r) => r.categories?.name || '—' },
      { key: 'price', label: 'Price', sortable: true, render: (r) => formatCurrency(r.price) },
      { key: 'is_featured', label: 'Featured', render: (r) => r.is_featured ? '<span class="badge badge-info">Featured</span>' : '' },
      { key: 'is_active', label: 'Status', render: (r) => r.is_active ? '<span class="badge badge-success">Active</span>' : '<span class="badge badge-danger">Hidden</span>' },
    ],
    searchKeys: ['name', 'description'],
    rowActions: (row) => [
      { icon: icons.edit, label: 'Edit', onClick: openForEdit },
      { icon: icons.trash, label: 'Delete', danger: true, onClick: handleDelete },
    ],
    emptyMessage: 'No products yet — add your first cake, cupcake, or pastry.',
  });

  loadRows();
})();
