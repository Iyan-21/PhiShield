// ─── history.js — URL Scan History Module ───

const STORAGE_KEY = 'phishield_history';
const PAGE_SIZE = 7;

let scanHistory = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
let currentFilter = 'all';
let currentPage = 1;

/** Save a scan result to history (most recent first, max 100). */
function saveToHistory(result) {
  const existing = scanHistory.findIndex(h => h.url === result.url);
  if (existing !== -1) scanHistory.splice(existing, 1);
  scanHistory.unshift({ ...result });
  if (scanHistory.length > 100) scanHistory = scanHistory.slice(0, 100);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(scanHistory));
}

/** Delete a record by index. */
function deleteRecord(idx) {
  scanHistory.splice(idx, 1);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(scanHistory));
  renderHistory();
}

/** Clear all history. */
function clearHistory() {
  if (!confirm('Clear all scan history?')) return;
  scanHistory = [];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(scanHistory));
  renderHistory();
}

/** Set active risk filter. */
function setFilter(f) {
  currentFilter = f;
  currentPage = 1;
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  document.getElementById('f-' + f).classList.add('active');
  renderHistory();
}

/** Apply search + filter. */
function applyFilters() {
  currentPage = 1;
  renderHistory();
}

/** Change page. */
function changePage(dir) {
  currentPage += dir;
  renderHistory();
}

/** Get filtered & searched records. */
function getFiltered() {
  const q = document.getElementById('searchInput').value.toLowerCase();
  return scanHistory.filter(h => {
    const matchFilter = currentFilter === 'all' || h.riskLevel === currentFilter;
    const matchSearch = !q || h.url.toLowerCase().includes(q);
    return matchFilter && matchSearch;
  });
}

/** Render the full history view. */
function renderHistory() {
  const filtered = getFiltered();
  const tbody    = document.getElementById('historyBody');
  const empty    = document.getElementById('emptyState');
  const pag      = document.getElementById('pagination');

  // Stats cards
  const stats = { total: scanHistory.length, high: 0, medium: 0, low: 0 };
  scanHistory.forEach(h => stats[h.riskLevel]++);
  document.getElementById('statsRow').innerHTML = [
    { label: 'Total Scans', val: stats.total,  cls: 'total'  },
    { label: 'High Risk',   val: stats.high,   cls: 'high'   },
    { label: 'Medium Risk', val: stats.medium, cls: 'medium' },
    { label: 'Low Risk',    val: stats.low,    cls: 'low'    },
  ].map(s => `
    <div class="stat-card">
      <div class="sc-num ${s.cls}">${s.val}</div>
      <div class="sc-label">${s.label}</div>
    </div>`
  ).join('');

  if (filtered.length === 0) {
    tbody.innerHTML = '';
    empty.style.display = 'block';
    pag.style.display   = 'none';
    return;
  }

  empty.style.display = 'none';
  pag.style.display   = 'flex';

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  currentPage = Math.max(1, Math.min(currentPage, totalPages));
  const start = (currentPage - 1) * PAGE_SIZE;
  const page  = filtered.slice(start, start + PAGE_SIZE);

  tbody.innerHTML = page.map(h => {
    const idx   = scanHistory.indexOf(h);
    const color = h.riskLevel === 'high' ? 'var(--danger)' : h.riskLevel === 'medium' ? 'var(--warning)' : 'var(--safe)';
    const dt    = new Date(h.timestamp);
    const dateStr = dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    const timeStr = dt.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

    return `<tr>
      <td class="url-cell" title="${h.url}">${h.url}</td>
      <td class="score-cell" style="color:${color}">${h.score}</td>
      <td><span class="risk-badge ${h.riskLevel}">${h.riskLevel.charAt(0).toUpperCase() + h.riskLevel.slice(1)}</span></td>
      <td class="time-cell">${dateStr}<br>${timeStr}</td>
      <td class="action-cell">
        <button class="rescan-btn" onclick="rescan(${idx})">Re-scan</button>
        <button class="del-btn"    onclick="deleteRecord(${idx})">✕</button>
      </td>
    </tr>`;
  }).join('');

  document.getElementById('pageInfo').textContent =
    `Showing ${start + 1}–${Math.min(start + PAGE_SIZE, filtered.length)} of ${filtered.length}`;
  document.getElementById('prevBtn').disabled = currentPage <= 1;
  document.getElementById('nextBtn').disabled = currentPage >= totalPages;
}
