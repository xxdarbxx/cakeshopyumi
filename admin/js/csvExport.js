/**
 * Downloads an array of plain objects as a CSV file.
 * @param {Array<Object>} rows
 * @param {string} filename
 * @param {Array<{key:string, label:string}>} [columns] - defaults to all keys of the first row
 */
export function exportToCsv(rows, filename, columns) {
  if (!rows || rows.length === 0) return;
  const cols = columns || Object.keys(rows[0]).map((key) => ({ key, label: key }));

  const escapeCell = (value) => {
    const str = String(value ?? '');
    return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
  };

  const header = cols.map((c) => escapeCell(c.label)).join(',');
  const body = rows.map((row) => cols.map((c) => escapeCell(row[c.key])).join(',')).join('\n');
  const csv = `${header}\n${body}`;

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename.endsWith('.csv') ? filename : `${filename}.csv`;
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
