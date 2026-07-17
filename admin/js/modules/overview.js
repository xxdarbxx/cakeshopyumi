import { supabase } from '../../../js/supabaseClient.js';
import { qs, formatCurrency } from '../../../js/utils/dom.js';
import { renderRecentActivity } from '../activityLog.js';
import { lineChart, donutChart } from '../charts.js';

function last7Days() {
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(d);
  }
  return days;
}

export async function initOverview() {
  const [{ count: orderCount }, { count: customerCount }, { count: productCount }, { data: orders }] = await Promise.all([
    supabase.from('orders').select('*', { count: 'exact', head: true }),
    supabase.from('customers').select('*', { count: 'exact', head: true }),
    supabase.from('products').select('*', { count: 'exact', head: true }).eq('is_active', true),
    supabase.from('orders').select('total_amount, status, order_date'),
  ]);

  const totalRevenue = (orders || []).reduce((sum, o) => sum + Number(o.total_amount || 0), 0);

  qs('#stat-revenue').textContent = formatCurrency(totalRevenue);
  qs('#stat-orders').textContent = orderCount ?? 0;
  qs('#stat-customers').textContent = customerCount ?? 0;
  qs('#stat-products').textContent = productCount ?? 0;

  // Revenue trend (last 7 days)
  const days = last7Days();
  const revenueByDay = days.map((d) => {
    const key = d.toDateString();
    return (orders || [])
      .filter((o) => new Date(o.order_date).toDateString() === key)
      .reduce((sum, o) => sum + Number(o.total_amount || 0), 0);
  });
  const revenueCanvas = qs('#chart-revenue');
  if (revenueCanvas && window.Chart) {
    lineChart(revenueCanvas, {
      labels: days.map((d) => d.toLocaleDateString('en-PH', { weekday: 'short' })),
      data: revenueByDay,
      label: 'Revenue',
    });
  }

  // Orders by status
  const statusCounts = {};
  (orders || []).forEach((o) => { statusCounts[o.status] = (statusCounts[o.status] || 0) + 1; });
  const statusCanvas = qs('#chart-status');
  if (statusCanvas && window.Chart && Object.keys(statusCounts).length > 0) {
    donutChart(statusCanvas, {
      labels: Object.keys(statusCounts).map((s) => s[0].toUpperCase() + s.slice(1)),
      data: Object.values(statusCounts),
    });
  } else if (statusCanvas) {
    statusCanvas.closest('.chart-card').innerHTML = '<p class="table-empty">No orders yet to chart.</p>';
  }

  const activityContainer = qs('#recent-activity');
  if (activityContainer) renderRecentActivity(activityContainer);
}
