// ─── app.js — App Entry Point & Navigation ───

/** Switch between Scanner and History views. */
function activateView(v) {
  document.querySelectorAll('.view').forEach(el => el.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach(el => el.classList.remove('active'));
  document.getElementById('view-' + v).classList.add('active');
  document.getElementById('tab-' + v).classList.add('active');
  if (v === 'history') renderHistory();
}

/** Called by nav tab buttons. */
function switchView(v) {
  activateView(v);
}

// Allow Enter key to trigger scan
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('urlInput').addEventListener('keydown', e => {
    if (e.key === 'Enter') runScan();
  });
});
