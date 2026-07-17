/**
 * Chart.js helpers, styled consistently with the purple design system.
 * Assumes the Chart.js UMD build is loaded globally via a <script> tag.
 */
const PURPLE = '#7c3aed';
const FUCHSIA = '#c026d3';
const GRID_COLOR = 'rgba(124, 58, 237, 0.08)';

function textColor() {
  return getComputedStyle(document.documentElement).getPropertyValue('--text-secondary').trim() || '#5d5573';
}

export function lineChart(canvas, { labels, data, label = 'Value' }) {
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height || 260);
  gradient.addColorStop(0, 'rgba(124, 58, 237, 0.28)');
  gradient.addColorStop(1, 'rgba(124, 58, 237, 0)');

  return new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [{
        label,
        data,
        borderColor: PURPLE,
        backgroundColor: gradient,
        borderWidth: 2.5,
        pointRadius: 0,
        pointHoverRadius: 5,
        pointBackgroundColor: PURPLE,
        tension: 0.4,
        fill: true,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { display: false }, ticks: { color: textColor() } },
        y: { grid: { color: GRID_COLOR }, ticks: { color: textColor() }, beginAtZero: true },
      },
    },
  });
}

export function barChart(canvas, { labels, data, label = 'Value' }) {
  const ctx = canvas.getContext('2d');
  return new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [{
        label,
        data,
        backgroundColor: PURPLE,
        borderRadius: 8,
        maxBarThickness: 36,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { display: false }, ticks: { color: textColor() } },
        y: { grid: { color: GRID_COLOR }, ticks: { color: textColor() }, beginAtZero: true },
      },
    },
  });
}

export function donutChart(canvas, { labels, data }) {
  const ctx = canvas.getContext('2d');
  return new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels,
      datasets: [{
        data,
        backgroundColor: [PURPLE, FUCHSIA, '#a855f7', '#4c1d95', '#e879f9', '#9d76f7'],
        borderWidth: 0,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '68%',
      plugins: { legend: { position: 'bottom', labels: { color: textColor(), boxWidth: 10, padding: 16, font: { size: 11.5 } } } },
    },
  });
}
