import { icons } from '../../js/utils/icons.js';

/**
 * A small, dependency-free data table: client-side search, sort, pagination,
 * and pluggable filters. Suitable for the modest row counts a single cake
 * shop's admin data realistically has (hundreds, not millions, of rows).
 *
 * @param {Object} opts
 * @param {HTMLElement} opts.root - container to render the toolbar+table+footer into
 * @param {Array<{key:string, label:string, sortable?:boolean, render?:(row)=>string}>} opts.columns
 * @param {Array<string>} opts.searchKeys - row keys checked against the search box
 * @param {(row:Object) => Array<{icon:string, label:string, danger?:boolean, onClick:(row)=>void}>} opts.rowActions
 * @param {number} [opts.pageSize=10]
 * @param {string} [opts.emptyMessage]
 */
export function createDataTable(opts) {
  const { root, columns, searchKeys = [], rowActions, pageSize = 10, emptyMessage = 'No records found.' } = opts;

  let allRows = [];
  let filterFn = () => true;
  let searchTerm = '';
  let sortKey = null;
  let sortDir = 1;
  let page = 1;

  root.innerHTML = `
    <div class="table-toolbar">
      <div class="table-search">
        <span class="search-icon"></span>
        <input class="input" type="text" placeholder="Search..." data-role="search" />
      </div>
      <div class="table-filters" data-role="filters"></div>
    </div>
    <div class="table-wrap">
      <table class="data-table">
        <thead><tr>${columns.map((c) => `<th data-key="${c.key}">${c.label}${c.sortable ? '<span class="sort-arrow"></span>' : ''}</th>`).join('')}${rowActions ? '<th></th>' : ''}</tr></thead>
        <tbody data-role="tbody"></tbody>
      </table>
    </div>
    <div class="table-footer">
      <span class="table-count" data-role="count"></span>
      <div class="pagination" data-role="pagination"></div>
    </div>`;

  root.querySelector('.search-icon').innerHTML = icons.search;
  const tbody = root.querySelector('[data-role="tbody"]');
  const countEl = root.querySelector('[data-role="count"]');
  const paginationEl = root.querySelector('[data-role="pagination"]');
  const searchInput = root.querySelector('[data-role="search"]');

  searchInput.addEventListener('input', () => {
    searchTerm = searchInput.value.trim().toLowerCase();
    page = 1;
    render();
  });

  root.querySelectorAll('thead th[data-key]').forEach((th) => {
    const col = columns.find((c) => c.key === th.dataset.key);
    if (!col?.sortable) return;
    th.addEventListener('click', () => {
      sortDir = sortKey === col.key ? sortDir * -1 : 1;
      sortKey = col.key;
      render();
    });
  });

  function getFiltered() {
    let rows = allRows.filter(filterFn);
    if (searchTerm) {
      rows = rows.filter((row) =>
        searchKeys.some((key) => String(row[key] ?? '').toLowerCase().includes(searchTerm))
      );
    }
    if (sortKey) {
      rows = [...rows].sort((a, b) => {
        const av = a[sortKey] ?? '';
        const bv = b[sortKey] ?? '';
        if (av < bv) return -1 * sortDir;
        if (av > bv) return 1 * sortDir;
        return 0;
      });
    }
    return rows;
  }

  function render() {
    const filtered = getFiltered();
    const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
    page = Math.min(page, totalPages);
    const pageRows = filtered.slice((page - 1) * pageSize, page * pageSize);

    if (pageRows.length === 0) {
      tbody.innerHTML = `<tr><td colspan="${columns.length + (rowActions ? 1 : 0)}"><div class="table-empty">${emptyMessage}</div></td></tr>`;
    } else {
      tbody.innerHTML = pageRows
        .map(
          (row) => `
        <tr data-id="${row.id}">
          ${columns.map((c) => `<td>${c.render ? c.render(row) : (row[c.key] ?? '')}</td>`).join('')}
          ${rowActions ? `<td><div class="row-actions">${rowActions(row).map((a, i) => `<button data-action-i="${i}" class="${a.danger ? 'danger' : ''}" title="${a.label}">${a.icon}</button>`).join('')}</div></td>` : ''}
        </tr>`
        )
        .join('');

      tbody.querySelectorAll('tr').forEach((tr) => {
        const row = pageRows.find((r) => String(r.id) === tr.dataset.id);
        tr.querySelectorAll('[data-action-i]').forEach((btn) => {
          btn.addEventListener('click', () => rowActions(row)[Number(btn.dataset.actionI)].onClick(row));
        });
      });
    }

    root.querySelectorAll('thead th[data-key]').forEach((th) => {
      const arrow = th.querySelector('.sort-arrow');
      if (!arrow) return;
      arrow.textContent = th.dataset.key === sortKey ? (sortDir === 1 ? '▲' : '▼') : '';
    });

    countEl.textContent = `${filtered.length} record${filtered.length === 1 ? '' : 's'}`;
    renderPagination(totalPages);
  }

  function renderPagination(totalPages) {
    const btn = (label, targetPage, opts = {}) =>
      `<button class="page-btn${opts.active ? ' is-active' : ''}" data-page="${targetPage}" ${opts.disabled ? 'disabled' : ''}>${label}</button>`;

    let html = btn(icons.chevronLeft, page - 1, { disabled: page === 1 });
    const maxButtons = 5;
    let start = Math.max(1, page - Math.floor(maxButtons / 2));
    let end = Math.min(totalPages, start + maxButtons - 1);
    start = Math.max(1, end - maxButtons + 1);
    for (let p = start; p <= end; p++) html += btn(p, p, { active: p === page });
    html += btn(icons.chevronRight, page + 1, { disabled: page === totalPages });
    paginationEl.innerHTML = html;

    paginationEl.querySelectorAll('[data-page]').forEach((b) => {
      b.addEventListener('click', () => {
        const p = Number(b.dataset.page);
        if (p >= 1 && p <= totalPages) { page = p; render(); }
      });
    });
  }

  return {
    setData(rows) { allRows = rows; page = 1; render(); },
    setFilter(fn) { filterFn = fn; page = 1; render(); },
    refresh: render,
    get filtersRoot() { return root.querySelector('[data-role="filters"]'); },
  };
}
