import { supabase } from '../../../js/supabaseClient.js';
import { mountAdminShell } from '../shell.js';
import { createDataTable } from '../dataTable.js';
import { initModal, confirmDialog } from '../modal.js';
import { logActivity } from '../activityLog.js';
import { showToast } from '../../../js/components/toast.js';
import { icons } from '../../../js/utils/icons.js';
import { formatCurrency, formatDate, escapeHtml } from '../../../js/utils/dom.js';

document.getElementById('icon-plus').innerHTML = icons.plus;
document.getElementById('icon-close').innerHTML = icons.close;
document.getElementById('icon-add-item').innerHTML = icons.plus;

const STATUS_BADGE = { pending: 'badge-warning', confirmed: 'badge-info', preparing: 'badge-info', ready: 'badge-success', completed: 'badge-success', cancelled: 'badge-danger' };

const modal = initModal(document.getElementById('order-modal'));
const form = document.getElementById('order-form');
const itemsList = document.getElementById('order-items-list');
const totalEl = document.getElementById('order-total');
let table, customers = [], products = [], items = [];

async function loadLookups() {
  const [{ data: c }, { data: p }] = await Promise.all([
    supabase.from('customers').select('*').order('full_name'),
    supabase.from('products').select('*').eq('is_active', true).order('name'),
  ]);
  customers = c || [];
  products = p || [];
  document.getElementById('ord-customer').innerHTML = '<option value="">Walk-in / no profile</option>' + customers.map((c) => `<option value="${c.id}">${escapeHtml(c.full_name)}</option>`).join('');
}

function renderItems() {
  itemsList.innerHTML = items
    .map(
      (item, i) => `
    <div class="order-item-row" data-i="${i}">
      <select class="select item-product">
        <option value="">Custom item</option>
        ${products.map((p) => `<option value="${p.id}" ${p.id === item.product_id ? 'selected' : ''}>${escapeHtml(p.name)}</option>`).join('')}
      </select>
      <input class="input item-qty" type="number" min="1" value="${item.quantity}" />
      <input class="input item-price" type="number" step="0.01" min="0" value="${item.unit_price}" />
      <span class="subtotal-cell">${formatCurrency(item.quantity * item.unit_price)}</span>
      <button type="button" class="btn-icon btn-ghost remove-item" title="Remove">${icons.trash}</button>
    </div>`
    )
    .join('');

  itemsList.querySelectorAll('.order-item-row').forEach((rowEl) => {
    const i = Number(rowEl.dataset.i);

    // Quantity/price only patch this row's subtotal + the grand total in place,
    // rather than calling the full renderItems() rebuild — rebuilding on every
    // keystroke would destroy and recreate the input the user is actively
    // typing in, kicking focus out after each character.
    const updateRowTotals = () => {
      rowEl.querySelector('.subtotal-cell').textContent = formatCurrency(items[i].quantity * items[i].unit_price);
      totalEl.textContent = formatCurrency(items.reduce((sum, it) => sum + it.quantity * it.unit_price, 0));
    };

    rowEl.querySelector('.item-product').addEventListener('change', (e) => {
      const product = products.find((p) => p.id === e.target.value);
      items[i].product_id = e.target.value || null;
      if (product) items[i].unit_price = Number(product.price);
      renderItems();
    });
    rowEl.querySelector('.item-qty').addEventListener('input', (e) => { items[i].quantity = Number(e.target.value) || 1; updateRowTotals(); });
    rowEl.querySelector('.item-price').addEventListener('input', (e) => { items[i].unit_price = Number(e.target.value) || 0; updateRowTotals(); });
    rowEl.querySelector('.remove-item').addEventListener('click', () => { items.splice(i, 1); renderItems(); });
  });

  totalEl.textContent = formatCurrency(items.reduce((sum, it) => sum + it.quantity * it.unit_price, 0));
}

document.getElementById('add-item-btn').addEventListener('click', () => {
  items.push({ product_id: null, quantity: 1, unit_price: 0 });
  renderItems();
});

async function loadRows() {
  const { data, error } = await supabase.from('orders').select('*, customers(full_name)').order('order_date', { ascending: false });
  if (error) { showToast('Could not load orders: ' + error.message, 'error'); return; }
  table.setData(data || []);
}

function todayStr() { return new Date().toISOString().slice(0, 10); }

function openForCreate() {
  form.reset();
  form.id.value = '';
  form.order_date.value = todayStr();
  items = [];
  renderItems();
  document.getElementById('modal-title').textContent = 'Add Order';
  modal.open();
}

async function openForEdit(row) {
  form.id.value = row.id;
  form.customer_id.value = row.customer_id || '';
  form.status.value = row.status;
  form.order_date.value = row.order_date?.slice(0, 10) || todayStr();
  form.fulfillment_date.value = row.fulfillment_date || '';
  form.notes.value = row.notes || '';

  const { data: existingItems } = await supabase.from('order_items').select('*').eq('order_id', row.id);
  items = (existingItems || []).map((it) => ({ product_id: it.product_id, quantity: it.quantity, unit_price: Number(it.unit_price) }));
  renderItems();

  document.getElementById('modal-title').textContent = `Edit Order ${row.order_number}`;
  modal.open();
}

async function handleDelete(row) {
  const ok = await confirmDialog({ message: `Delete order ${row.order_number}? This also removes its line items.` });
  if (!ok) return;
  await supabase.from('order_items').delete().eq('order_id', row.id);
  const { error } = await supabase.from('orders').delete().eq('id', row.id);
  if (error) { showToast('Could not delete: ' + error.message, 'error'); return; }
  await logActivity('delete', 'order', row.id, `Deleted order ${row.order_number}`);
  showToast('Order deleted.', 'success');
  loadRows();
}

document.getElementById('add-btn').addEventListener('click', openForCreate);

document.getElementById('save-btn').addEventListener('click', async () => {
  const totalAmount = items.reduce((sum, it) => sum + it.quantity * it.unit_price, 0);
  const isEdit = Boolean(form.id.value);

  const payload = {
    customer_id: form.customer_id.value || null,
    status: form.status.value,
    order_date: form.order_date.value || todayStr(),
    fulfillment_date: form.fulfillment_date.value || null,
    notes: form.notes.value.trim() || null,
    total_amount: totalAmount,
  };
  if (!isEdit) payload.order_number = 'ORD-' + Date.now().toString(36).toUpperCase();

  const saveBtn = document.getElementById('save-btn');
  saveBtn.disabled = true;
  saveBtn.textContent = 'Saving…';

  let orderId = form.id.value;
  let error;
  if (isEdit) {
    ({ error } = await supabase.from('orders').update(payload).eq('id', orderId));
  } else {
    const result = await supabase.from('orders').insert(payload).select().single();
    error = result.error;
    orderId = result.data?.id;
  }

  if (!error && orderId) {
    await supabase.from('order_items').delete().eq('order_id', orderId);
    if (items.length > 0) {
      const itemRows = items.map((it) => ({
        order_id: orderId,
        product_id: it.product_id || null,
        quantity: it.quantity,
        unit_price: it.unit_price,
        subtotal: it.quantity * it.unit_price,
      }));
      ({ error } = await supabase.from('order_items').insert(itemRows));
    }
  }

  saveBtn.disabled = false;
  saveBtn.textContent = 'Save Order';

  if (error) { showToast('Could not save: ' + error.message, 'error'); return; }
  await logActivity(isEdit ? 'update' : 'create', 'order', orderId, `${isEdit ? 'Updated' : 'Created'} order`);
  showToast(`Order ${isEdit ? 'updated' : 'created'}.`, 'success');
  modal.close();
  loadRows();
});

(async () => {
  const auth = await mountAdminShell('Orders');
  if (!auth) return;

  await loadLookups();

  table = createDataTable({
    root: document.getElementById('table-root'),
    columns: [
      { key: 'order_number', label: 'Order #', sortable: true },
      { key: 'customer', label: 'Customer', render: (r) => r.customers?.full_name || 'Walk-in' },
      { key: 'order_date', label: 'Date', sortable: true, render: (r) => formatDate(r.order_date) },
      { key: 'status', label: 'Status', sortable: true, render: (r) => `<span class="badge ${STATUS_BADGE[r.status] || 'badge-info'}">${r.status}</span>` },
      { key: 'total_amount', label: 'Total', sortable: true, render: (r) => formatCurrency(r.total_amount) },
    ],
    searchKeys: ['order_number', 'status'],
    rowActions: (row) => [
      { icon: icons.edit, label: 'Edit', onClick: openForEdit },
      { icon: icons.trash, label: 'Delete', danger: true, onClick: handleDelete },
    ],
    emptyMessage: 'No orders yet.',
  });

  const statusFilterHtml = `<select class="select" id="status-filter" style="max-width:180px">
    <option value="">All statuses</option>
    <option value="pending">Pending</option><option value="confirmed">Confirmed</option>
    <option value="preparing">Preparing</option><option value="ready">Ready</option>
    <option value="completed">Completed</option><option value="cancelled">Cancelled</option>
  </select>`;
  table.filtersRoot.innerHTML = statusFilterHtml;
  document.getElementById('status-filter').addEventListener('change', (e) => {
    const val = e.target.value;
    table.setFilter((row) => !val || row.status === val);
  });

  loadRows();
})();
