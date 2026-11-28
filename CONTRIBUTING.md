# Contributing to AeroShield AI

We welcome contributions to enhance AeroShield AI's smog defense algorithms, scientific models, and accessibility features.

---

## 🛠️ Development Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/snehalghadge59-blip/aeroshield-ai.git
   cd aeroshield-ai
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Run local dev server:**
   ```bash
   npm run dev
   ```

4. **Run full verification suite:**
   ```bash
   npm run lint        # Oxlint static analysis
   npm run typecheck   # TypeScript strict type checking
   npm test            # Vitest 145+ automated tests
   npm run build       # Production bundle verification
   ```

---

## 📋 Quality Guidelines

- **Strict TypeScript:** All code must pass `tsc -b --noEmit` without any `any` casts.
- **JSDoc Documentation:** Every exported function, type, and React component must have complete `@param`, `@returns`, and `@description` tags.
- **Security Boundaries:** Never persist sensitive API keys outside of `sessionStorage`. All user inputs must pass through `sanitizeInput()`.
- **Accessibility:** Maintain WCAG 2.1 AA compliance with semantic landmarks, keyboard focus outlines, and appropriate ARIA roles.
- **Test Coverage:** New features or math models must be accompanied by unit tests in `src/__tests__/`.
