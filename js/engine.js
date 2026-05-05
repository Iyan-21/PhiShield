// ─── engine.js — Heuristic Analysis Engine ───

const HIGH_VALUE_TARGETS = [
  'google','paypal','microsoft','amazon','apple','facebook','instagram',
  'twitter','netflix','banking','chase','wellsfargo','citibank','linkedin',
  'dropbox','adobe','yahoo','outlook','office365','gmail','github','shopify'
];

const SUSPICIOUS_TLDS = [
  '.xyz','.top','.tk','.zip','.loan','.work','.click','.gq','.cf','.ml','.ga','.pw','.cc'
];

/**
 * Levenshtein Distance between two strings.
 * @param {string} a
 * @param {string} b
 * @returns {number}
 */
function levenshtein(a, b) {
  const m = a.length, n = b.length;
  const dp = Array.from({ length: m + 1 }, (_, i) =>
    Array.from({ length: n + 1 }, (_, j) => i === 0 ? j : j === 0 ? i : 0)
  );
  for (let i = 1; i <= m; i++)
    for (let j = 1; j <= n; j++)
      dp[i][j] = a[i-1] === b[j-1]
        ? dp[i-1][j-1]
        : 1 + Math.min(dp[i-1][j-1], dp[i-1][j], dp[i][j-1]);
  return dp[m][n];
}

/**
 * Analyze a URL and return a full heuristic result object.
 * @param {string} rawUrl
 * @returns {object|null}
 */
function analyzeURL(rawUrl) {
  let url = rawUrl.trim();
  if (!url.startsWith('http://') && !url.startsWith('https://')) url = 'http://' + url;

  let parsed;
  try { parsed = new URL(url); }
  catch (e) { return null; }

  const protocol  = parsed.protocol;
  const hostname  = parsed.hostname;
  const pathQuery = parsed.pathname + parsed.search;

  // FR-HUR-01: Decompose hostname
  const parts     = hostname.split('.');
  const tld       = '.' + parts.slice(-1)[0];
  const domain    = parts.slice(-2, -1)[0] || '';
  const subdomain = parts.slice(0, -2).join('.') || '';

  let score = 0;
  const flags = [];
  const breakdown = {
    protocol,
    subdomain: subdomain || '(none)',
    domain,
    tld,
    pathQuery: pathQuery || '/'
  };

  // FR-HUR-02: Entropy & Character Check
  const entropyFlags = [];
  if (/[^\x00-\x7F]/.test(hostname)) {
    score += 25;
    entropyFlags.push('Punycode / non-ASCII characters detected');
  }
  const hyphens = (hostname.match(/-/g) || []).length;
  if (hyphens > 2) {
    score += 15;
    entropyFlags.push(`Excessive hyphens (${hyphens}) in domain`);
  }
  if (hostname.includes('@')) {
    score += 20;
    entropyFlags.push('@ symbol in domain (credential bypass attempt)');
  }
  breakdown.entropy = entropyFlags.length ? entropyFlags.join('; ') : 'Clean';
  if (entropyFlags.length) flags.push(...entropyFlags.map(f => ({ text: f, type: 'red' })));

  // FR-HUR-03: Typosquatting Detection
  const typoMatches = [];
  for (const target of HIGH_VALUE_TARGETS) {
    const d = levenshtein(domain.toLowerCase(), target.toLowerCase());
    if (d > 0 && d <= 2 && domain.toLowerCase() !== target.toLowerCase()) {
      score += 40;
      typoMatches.push(`"${domain}" ≈ "${target}" (distance: ${d})`);
    }
  }
  breakdown.typosquat = typoMatches.length ? typoMatches.join(', ') : 'No match';
  if (typoMatches.length) flags.push(...typoMatches.map(f => ({ text: 'Typosquatting: ' + f, type: 'red' })));

  // FR-HUR-04: TLD Analysis
  const isSuspiciousTLD = SUSPICIOUS_TLDS.some(t => tld === t);
  breakdown.tldRisk = isSuspiciousTLD ? 'Suspicious' : 'Standard';
  if (isSuspiciousTLD) {
    score += 20;
    flags.push({ text: `Suspicious TLD: "${tld}" — commonly used in phishing`, type: 'red' });
  }

  // FR-HUR-05: Scoring Logic
  if (protocol === 'http:') {
    score += 15;
    flags.push({ text: 'Insecure protocol (HTTP) — no encryption', type: 'yellow' });
  } else {
    flags.push({ text: 'HTTPS protocol — encrypted connection', type: 'green' });
  }

  if (/(%[0-9a-fA-F]{2}){3,}/.test(pathQuery)) {
    score += 25;
    flags.push({ text: 'Heavily encoded path — possible obfuscation', type: 'red' });
  }
  if (pathQuery.includes('redirect') || pathQuery.includes('url=') || pathQuery.includes('goto=')) {
    score += 10;
    flags.push({ text: 'Redirect parameter detected in URL', type: 'yellow' });
  }

  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(hostname)) {
    score += 30;
    flags.push({ text: 'IP address used instead of domain name', type: 'red' });
  }

  if (rawUrl.length > 75) {
    score += 5;
    flags.push({ text: `Long URL (${rawUrl.length} chars) — can hide malicious destination`, type: 'yellow' });
  }

  if (!isSuspiciousTLD && typoMatches.length === 0 && protocol === 'https:') {
    flags.push({ text: 'No high-value brand impersonation detected', type: 'green' });
  }

  score = Math.min(score, 100);
  const riskLevel = score >= 60 ? 'high' : score >= 30 ? 'medium' : 'low';

  return {
    url: rawUrl,
    score,
    riskLevel,
    flags,
    breakdown,
    timestamp: new Date().toISOString()
  };
}
