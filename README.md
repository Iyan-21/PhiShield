# PhiShield — Phishing Link Detector

A cybersecurity web application that analyzes suspicious URLs using a multi-layered heuristic engine to detect phishing attempts before they're accessed.

**Version:** 1.0  
**Authors:** Ian Abesia, Jac Gary Canete

---

## Features

### Feature 1: Multi-Layered Heuristic Analysis Engine
- **FR-HUR-01** — URL Decomposition (Protocol, Subdomain, Domain, TLD, Path/Query)
- **FR-HUR-02** — Entropy & Character Check (Punycode, excessive hyphens, @ symbols)
- **FR-HUR-03** — Typosquatting Detection via Levenshtein Distance (threshold: 1–2)
- **FR-HUR-04** — TLD Risk Analysis (flags `.xyz`, `.top`, `.tk`, `.zip`, etc.)
- **FR-HUR-05** — Total Risk Score calculation with weighted scoring:
  - Levenshtein match: +40 points
  - Insecure protocol (HTTP): +15 points
  - Suspicious TLD: +20 points
  - Obfuscated characters: +25 points

### Feature 2: URL Scan History Module
- **FR-HIS-01** — Store scan results with URL, risk score, risk level, and timestamp
- **FR-HIS-02** — History display with URL, Risk Score, Risk Level, Date & Time
- **FR-HIS-03** — Re-scan previously scanned URLs
- **FR-HIS-04** — Filter scan history by risk level (Low / Medium / High)
- **FR-HIS-05** — Pagination (7 records per page)
- **FR-HIS-06** — Re-scan function (duplicate of FR-HIS-03, per spec)

---

## Tech Stack

- Pure HTML, CSS, JavaScript — no frameworks, no build step
- localStorage for scan history persistence
- Levenshtein Distance algorithm implemented client-side
- Deployable to GitHub Pages, Netlify, or Vercel in one click

---

## How to Deploy

### Option A: GitHub Pages (Free)
1. Push this repo to GitHub
2. Go to **Settings → Pages**
3. Set source to `main` branch, root folder `/`
4. Your app is live at `https://yourusername.github.io/phishield`

### Option B: Netlify (Free, instant)
1. Go to [netlify.com](https://netlify.com) → **Add new site → Deploy manually**
2. Drag and drop the `phishield/` folder
3. Done — live URL generated instantly

### Option C: Vercel (Free)
1. Install Vercel CLI: `npm i -g vercel`
2. In the project folder: `vercel`
3. Follow the prompts — live in 30 seconds

### Option D: Local
Just open `index.html` in any browser. No server needed.

---

## Project Structure

```
phishield/
├── index.html        ← Entire application (self-contained)
└── README.md
```

---

## Non-Functional Requirements Met

| Requirement | Target | Implementation |
|-------------|--------|----------------|
| False Positive Rate | < 5% | Weighted scoring + Levenshtein threshold |
| Processing Speed | < 300ms | Client-side JS, no network calls |
| History retrieval | < 2 seconds | localStorage, instant render |
| Mobile support | Desktop + mobile | Responsive CSS grid layout |

---

## License

MIT — open source, free to use and modify.
