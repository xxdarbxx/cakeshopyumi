import { supabase } from '../../../js/supabaseClient.js';
import { mountAdminShell } from '../shell.js';
import { exportToCsv } from '../csvExport.js';
import { barChart } from '../charts.js';
import { showToast } from '../../../js/components/toast.js';
import { icons } from '../../../js/utils/icons.js';
import { formatCurrency } from '../../../js/utils/dom.js';

['icon-dl-1', 'icon-dl-2', 'icon-dl-3'].forEach((id) => { document.getElementById(id).innerHTML = icons.download; });
document.getElementById('icon-stat-1').innerHTML = icons.barChart;
document.getElementById('icon-stat-2').innerHTML = icons.shoppingBag;
document.getElementById('icon-stat-3').innerHTML = icons.checkCircle;
document.getElementById('icon-stat-4').innerHTML = icons.users;

async function exportOrders() {
  const { data, error } = await supabase.from('orders').select('order_number, status, total_amount, order_date, fulfillment_date, notes').order('order_date', { ascending: false });
  if (error || !data?.length) { showToast('No orders to export.', 'error'); return; }
  exportToCsv(data, 'orders', [
    { key: 'order_number', label: 'Order #' }, { key: 'status', label: 'Status' },
    { key: 'total_amount', label: 'Total' }, { key: 'order_date', label: 'Order Date' },
    { key: 'fulfillment_date', label: 'Fulfillment Date' }, { key: 'notes', label: 'Notes' },
  ]);
}

async function exportCustomers() {
  const { data, error } = await supabase.from('customers').select('full_name, email, phone, address, created_at').order('full_name');
  if (error || !data?.length) { showToast('No customers to export.', 'error'); return; }
  exportToCsv(data, 'customers', [
    { key: 'full_name', label: 'Name' }, { key: 'email', label: 'Email' }, { key: 'phone', label: 'Phone' },
    { key: 'address', label: 'Address' }, { key: 'created_at', label: 'Joined' },
  ]);
}

async function exportProducts() {
  const { data, error } = await supabase.from('products').select('name, price, is_active, is_featured, created_at').order('name');
  if (error || !data?.length) { showToast('No products to export.', 'error'); return; }
  exportToCsv(data, 'products', [
    { key: 'name', label: 'Name' }, { key: 'price', label: 'Price' },
    { key: 'is_active', label: 'Active' }, { key: 'is_featured', label: 'Featured' }, { key: 'created_at', label: 'Created' },
  ]);
}

document.getElementById('export-orders').addEventListener('click', exportOrders);
document.getElementById('export-customers').addEventListener('click', exportCustomers);
document.getElementById('export-products').addEventListener('click', exportProducts);

(async () => {
  const auth = await mountAdminShell('Reports');
  if (!auth) return;

  const [{ data: orders }, { data: orderItems }, { data: customers }] = await Promise.all([
    supabase.from('orders').select('*'),
    supabase.from('order_items').select('*, products(name)'),
    supabase.from('customers').select('id, orders(id)'),
  ]);

  const allOrders = orders || [];
  const totalRevenue = allOrders.reduce((sum, o) => sum + Number(o.total_amount || 0), 0);
  const completed = allOrders.filter((o) => o.status === 'completed').length;
  const avgOrder = allOrders.length ? totalRevenue / allOrders.length : 0;
  const returning = (customers || []).filter((c) => (c.orders || []).length > 1).length;

  document.getElementById('stat-total-revenue').textContent = formatCurrency(totalRevenue);
  document.getElementById('stat-avg-order').textContent = formatCurrency(avgOrder);
  document.getElementById('stat-completed').textContent = completed;
  document.getElementById('stat-repeat').textContent = returning;

  // Revenue by month (last 6 months)
  const months = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date();
    d.setMonth(d.getMonth() - i, 1);
    months.push(d);
  }
  const monthlyRevenue = months.map((m) =>
    allOrders
      .filter((o) => { const od = new Date(o.order_date); return od.getFullYear() === m.getFullYear() && od.getMonth() === m.getMonth(); })
      .reduce((sum, o) => sum + Number(o.total_amount || 0), 0)
  );
  const monthlyCanvas = document.getElementById('chart-monthly');
  if (window.Chart) {
    barChart(monthlyCanvas, {
      labels: months.map((m) => m.toLocaleDateString('en-PH', { month: 'short', year: '2-digit' })),
      data: monthlyRevenue,
      label: 'Revenue',
    });
  }

  // Top products by revenue
  const revenueByProduct = {};
  (orderItems || []).forEach((it) => {
    const name = it.products?.name || 'Custom item';
    revenueByProduct[name] = (revenueByProduct[name] || 0) + Number(it.subtotal || 0);
  });
  const top = Object.entries(revenueByProduct).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const topCanvas = document.getElementById('chart-top-products');
  if (window.Chart && top.length > 0) {
    barChart(topCanvas, { labels: top.map((t) => t[0]), data: top.map((t) => t[1]), label: 'Revenue' });
  } else if (topCanvas) {
    topCanvas.closest('.chart-card').innerHTML = '<p class="table-empty">No order items yet to chart.</p>';
  }
})();
