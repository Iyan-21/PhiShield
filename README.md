# PhiShield — Phishing Link Detector

A cybersecurity web application that analyzes suspicious URLs using a multi-layered heuristic engine.

**Version:** 1.0  
**Authors:** Ian Abesia, Jac Gary Canete

---

## File Structure

```
PhiShield/
├── index.html          ← Main HTML (markup only)
├── README.md
├── css/
│   └── style.css       ← All styles & CSS variables
└── js/
    ├── engine.js       ← Heuristic Analysis Engine (FR-HUR-01 to FR-HUR-05)
    ├── history.js      ← URL Scan History Module (FR-HIS-01 to FR-HIS-06)
    ├── scanner.js      ← Scanner UI & result display logic
    └── app.js          ← App entry point & navigation
```

---

## Features

### Feature 1: Multi-Layered Heuristic Analysis Engine (`js/engine.js`)
- **FR-HUR-01** — URL Decomposition (Protocol, Subdomain, Domain, TLD, Path/Query)
- **FR-HUR-02** — Entropy & Character Check (Punycode, excessive hyphens, @ symbols)
- **FR-HUR-03** — Typosquatting Detection via Levenshtein Distance (threshold: 1–2)
- **FR-HUR-04** — TLD Risk Analysis (flags `.xyz`, `.top`, `.tk`, `.zip`, etc.)
- **FR-HUR-05** — Weighted risk scoring:
  - Levenshtein match: +40 points
  - Insecure protocol (HTTP): +15 points
  - Suspicious TLD: +20 points
  - Obfuscated characters: +25 points

### Feature 2: URL Scan History Module (`js/history.js`)
- **FR-HIS-01** — Store scan results with URL, risk score, risk level, and timestamp
- **FR-HIS-02** — History display table
- **FR-HIS-03** — Re-scan previously scanned URLs
- **FR-HIS-04** — Filter by risk level (Low / Medium / High)
- **FR-HIS-05** — Pagination (7 records per page)
- **FR-HIS-06** — Re-scan function

---

## How to Deploy

### GitHub Pages (Free)
1. Push this repo to GitHub
2. Go to **Settings → Pages → Branch: main → Save**
3. Live at `https://yourusername.github.io/PhiShield`

### Netlify (Free, instant)
1. Go to [netlify.com](https://netlify.com) → **Add new site → Deploy manually**
2. Drag and drop the `PhiShield/` folder
3. Done — live URL generated instantly

### Local
Open `index.html` in any browser. No server needed.

---

## Tech Stack

- Pure HTML, CSS, JavaScript — no frameworks, no build step
- `localStorage` for scan history persistence
- Levenshtein Distance algorithm (client-side)

---

## License

MIT
