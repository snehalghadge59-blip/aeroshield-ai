# Security Policy — AeroShield AI

AeroShield AI is engineered with a **zero-trust, client-first privacy architecture** designed to protect user health information, location telemetry, and API credentials during severe environmental pollution emergencies.

---

## 🛡️ Security Architecture & Threat Model

### 1. Ephemeral Secret Storage (Zero Local Storage)
- **SessionStorage Only:** Gemini API keys are held strictly in browser `sessionStorage` (`aeroshield_gemini_api_key`), scoped exclusively to the active browser tab.
- **Auto-Eviction:** Closing the tab or browser immediately destroys the secret in memory.
- **No Persistence:** API keys are **never** written to `localStorage`, cookies, IndexedDB, or server logs.
- **Format Validation:** Before usage, keys are checked with `isValidApiKeyFormat()`:
  - Minimum length: 20 characters
  - Strict whitespace rejection (rejects `\s`, `\t`, `\n`)
  - Character whitelist (rejects HTML/SQL injection tokens `< > ' "`)

### 2. Content Security Policy (CSP)
AeroShield AI enforces a strict, defense-in-depth Content Security Policy in `index.html`:
```http
Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; connect-src 'self' https://generativelanguage.googleapis.com; img-src 'self' data:; object-src 'none'; base-uri 'self'; form-action 'self';
```
- **Zero Inline Scripts:** `script-src 'self'` prevents Cross-Site Scripting (XSS) code execution.
- **Zero External Connections (Except Gemini API):** `connect-src 'self' https://generativelanguage.googleapis.com` ensures telemetry cannot be exfiltrated to third parties.
- **Clickjacking Defense:** `X-Frame-Options: DENY` disables framing in malicious iframes.
- **MIME Sniffing Defense:** `X-Content-Type-Options: nosniff` forces explicit MIME types.
- **Permissions Lockdown:** `Permissions-Policy: geolocation=(), microphone=(), camera=(), payment=()` disables sensitive hardware APIs.
- **Referrer Privacy:** `referrer: no-referrer` strips referrer headers on all outgoing links.

### 3. Input Sanitization & Anti-Injection Pipeline
Every user input is passed through `src/utils/sanitizer.ts`:
- **HTML Entity Neutralization:** Strip `<script>`, `<iframe>`, `javascript:`, `onerror=`, `onload=` vectors.
- **Length Bounds:** Enforce `MAX_INPUT_LENGTH` (500 characters) to prevent buffer overflows or prompt memory attacks.
- **Numeric Clamping:** `validateNumber()` clamps PM2.5 concentrations strictly within `[0, 500]` µg/m³ and household member counts within `[1, 20]`.
- **Location Filter:** `sanitizeLocation()` strips special characters, retaining only alphanumeric names, hyphens, and commas.

### 4. Prototype Pollution Defenses
- AI responses parsed from Google Gemini are ingested using `Object.create(null)` dictionaries.
- Keys like `__proto__`, `constructor`, and `prototype` are discarded prior to merging.

### 5. RFC 5545 Calendar File Sanitization
- ICS event exports are serialized purely in-memory using `Blob` URLs.
- Input strings are sanitized with `sanitizeIcsText()` to escape newlines (`\n`), semicolons (`;`), and commas (`,`), preventing calendar injection attacks.

---

## 🔍 Reporting a Vulnerability

If you discover a security vulnerability within AeroShield AI:

1. **Email:** Report details to `snehalghadge59@gmail.com` with the subject:
   `[SECURITY] AeroShield AI Vulnerability Report`.
2. **Details:** Include a reproducible proof-of-concept, description of impact, and affected browser/environment.
3. **Response SLA:** Initial acknowledgment within 24 hours; patch deployment within 72 hours.
4. **Responsible Disclosure:** Please do not publicly disclose vulnerabilities until a fix has been verified and released.

---

## 📜 Dependency Hygiene
- Automated dependency audits via `npm run security:audit`.
- 100% pure TypeScript dependencies with zero vulnerable sub-packages.
- Minified ES module builds via Vite and esbuild.
