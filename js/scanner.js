// ─── scanner.js — Scanner UI & Result Display ───

let lastResult = null;

/** Helper: delay in ms. */
function delay(ms) {
  return new Promise(r => setTimeout(r, ms));
}

/** Main scan flow. */
async function runScan() {
  const urlVal = document.getElementById('urlInput').value.trim();
  if (!urlVal) { alert('Please enter a URL to scan.'); return; }

  document.getElementById('scanBtn').disabled = true;
  document.getElementById('resultArea').classList.remove('visible');
  document.getElementById('urlDecomp').style.display = 'none';

  const anim   = document.getElementById('scanningAnim');
  const status = document.getElementById('scanStatus');
  anim.classList.add('visible');

  const steps = [
    'Decomposing URL structure...',
    'Running entropy & character check...',
    'Checking typosquatting database...',
    'Analyzing TLD risk profile...',
    'Calculating total risk score...',
  ];
  for (const step of steps) {
    status.textContent = step;
    await delay(400);
  }

  const result = analyzeURL(urlVal); // from engine.js
  anim.classList.remove('visible');

  if (!result) {
    alert('Invalid URL format. Please include the full URL.');
    document.getElementById('scanBtn').disabled = false;
    return;
  }

  lastResult = result;
  showResult(result);
  document.getElementById('scanBtn').disabled = false;
}

/** Render scan result into the UI. */
function showResult(r) {
  // URL decomposition
  const decompEl    = document.getElementById('urlDecomp');
  const decompParts = document.getElementById('urlDecompParts');
  decompEl.style.display = 'block';
  decompParts.innerHTML = `
    <span class="url-part protocol">${r.breakdown.protocol}</span>
    ${r.breakdown.subdomain !== '(none)' ? `<span class="url-part subdomain">${r.breakdown.subdomain}.</span>` : ''}
    <span class="url-part domain">${r.breakdown.domain}</span>
    <span class="url-part tld">${r.breakdown.tld}</span>
    <span class="url-part path">${r.breakdown.pathQuery}</span>
  `;

  // Gauge
  const arc          = document.getElementById('gaugeArc');
  const circumference = 264;
  const offset       = circumference - (r.score / 100) * circumference;
  const gaugeColor   = r.riskLevel === 'high' ? '#ff4d6d' : r.riskLevel === 'medium' ? '#ffb347' : '#00e5a0';
  arc.style.strokeDashoffset = offset;
  arc.style.stroke = gaugeColor;

  let displayed = 0;
  const numEl   = document.getElementById('scoreNum');
  numEl.style.color = gaugeColor;
  const counter = setInterval(() => {
    displayed = Math.min(displayed + 2, r.score);
    numEl.textContent = displayed;
    if (displayed >= r.score) clearInterval(counter);
  }, 16);

  // Summary
  document.getElementById('scannedUrl').textContent = r.url;
  const badge = document.getElementById('riskBadge');
  badge.textContent = r.riskLevel.charAt(0).toUpperCase() + r.riskLevel.slice(1) + ' Risk';
  badge.className   = 'risk-badge ' + r.riskLevel;

  // Breakdown cards
  const grid  = document.getElementById('breakdownGrid');
  const items = [
    { label: 'Protocol',      val: r.breakdown.protocol === 'https:' ? 'HTTPS ✓' : 'HTTP ✗',             cls: r.breakdown.protocol === 'https:' ? 'ok' : 'bad' },
    { label: 'TLD Risk',      val: r.breakdown.tldRisk,                                                    cls: r.breakdown.tldRisk === 'Suspicious' ? 'bad' : 'ok' },
    { label: 'Typosquatting', val: r.breakdown.typosquat === 'No match' ? 'None detected' : 'Detected!',  cls: r.breakdown.typosquat === 'No match' ? 'ok' : 'bad' },
    { label: 'Entropy',       val: r.breakdown.entropy === 'Clean' ? 'Clean' : 'Flagged',                 cls: r.breakdown.entropy === 'Clean' ? 'ok' : 'bad' },
  ];
  grid.innerHTML = items.map(i =>
    `<div class="breakdown-card">
      <div class="bc-label">${i.label}</div>
      <div class="bc-val ${i.cls}">${i.val}</div>
    </div>`
  ).join('');

  // Flags
  const flagsEl = document.getElementById('flagsList');
  flagsEl.innerHTML = r.flags.map(f => {
    const icon = f.type === 'red' ? '⚠' : f.type === 'yellow' ? '◐' : '✓';
    return `<div class="flag-item flag-${f.type}"><span class="flag-icon">${icon}</span><span>${f.text}</span></div>`;
  }).join('');

  document.getElementById('resultArea').classList.add('visible');
}

/** Save current result to history. */
function saveScan() {
  if (!lastResult) return;
  saveToHistory(lastResult); // from history.js
  const btn = document.querySelector('.save-btn');
  btn.textContent = '✓ Saved to History';
  btn.style.color       = 'var(--safe)';
  btn.style.borderColor = 'var(--safe)';
  setTimeout(() => {
    btn.textContent = '+ Save to History';
    btn.style.color = '';
    btn.style.borderColor = '';
  }, 2000);
}

/** Re-scan a URL from history. */
function rescan(idx) {
  const h = scanHistory[idx];
  document.getElementById('urlInput').value = h.url;
  activateView('scanner');
  runScan();
}
