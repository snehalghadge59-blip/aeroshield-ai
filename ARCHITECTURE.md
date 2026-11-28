# Technical Architecture & Systems Engineering — AeroShield AI

AeroShield AI is an Autonomous Urban Air Quality Defense Engine built for **Hack2Skill PromptWars Virtual — Challenge 6: Urban Air Quality Assistant**.

---

## 🏛️ System Overview

AeroShield AI moves beyond static chatbot interfaces to provide a **Multi-Agent Cognitive Architecture** that computes deterministic physics & actuary metrics locally, while querying Google Gemini 2.0 Flash (`@google/genai`) for personalized behavioral synthesis.

```mermaid
flowchart TD
    subgraph Inputs
        U1[Family Profile & Dwelling Type]
        U2[Localized PM2.5 Concentration]
        U3[Community & Society Settings]
    end

    Inputs --> Engine[AeroShield Orchestrator]

    subgraph Deterministic Math Engine
        Engine --> EPA[EPA Piecewise Linear AQI Model]
        Engine --> BE[Berkeley Earth Cigarette Actuary]
        Engine --> CR[Corsi-Rosenthal CADR Fluid Sizing]
        Engine --> TW[Diurnal Inversion Thermal Windows]
    end

    subgraph GenAI Cognitive Matrix
        Engine --> GA[Gemini 2.0 Flash Multi-Agent Synthesis]
    end

    EPA & BE & CR & TW & GA --> Schema[Deterministic JSON Schema Validator]
    Schema --> ReactiveUI[Reactive Glassmorphism Dashboard]

    subgraph Actionable Outputs
        ReactiveUI --> ICS[RFC 5545 Calendar .ICS Safe Windows]
        ReactiveUI --> Sim[Interactive Direct Impact ROI Simulator]
        ReactiveUI --> DIY[Corsi-Rosenthal Assembly Blueprint]
        ReactiveUI --> Comm[Society Anti-Smog Action Plan]
    end
```

---

## 🔬 Scientific & Mathematical Formulations

### 1. EPA AQI Piecewise Linear Interpolation
```
AQI = ((I_high - I_low) / (C_high - C_low)) * (C - C_low) + I_low
```
Implemented in `src/utils/mathEngine.ts`. Interpolates 24-hour PM2.5 breakpoints across all 6 EPA categories:
- Good (0.0–9.0 µg/m³ -> 0–50)
- Moderate (9.1–35.4 µg/m³ -> 51–100)
- Unhealthy for Sensitive Groups (35.5–55.4 µg/m³ -> 101–150)
- Unhealthy (55.5–125.4 µg/m³ -> 151–200)
- Very Unhealthy (125.5–225.4 µg/m³ -> 201–300)
- Hazardous (225.5–500.4 µg/m³ -> 301–500)

### 2. Berkeley Earth Cigarette Equivalence
```
Cigarettes / Day = PM2.5_avg (µg/m³) / 22
```
Based on research by Richard Muller and Robert Rohde (Berkeley Earth). Inhaling 22 µg/m³ over 24 hours corresponds to roughly 1 cigarette in terms of particulate mass inhaled into deep alveolar tissue.

### 3. Corsi-Rosenthal Clean Air Delivery Rate (CADR)
```
CADR = Q_fan * eta_filter * (1 - bypass_fraction)
```
- Standard 20" Box Fan: ~2,000 CFM airflow
- 4× MERV-13 Filters: ~72% single-pass efficiency for sub-micron particulate
- CADR yield: **~2,447 m³/hr**
- Cost comparison: ₹3,550 DIY vs ₹25,000 commercial HEPA unit (86% savings)

### 4. Diurnal Winter Thermal Inversion
During severe winter smog events in urban valleys (such as Delhi-NCR, Salt Lake City, and Beijing), radiative night cooling traps toxic particulates near the surface. Solar radiation (12:00–15:00) temporarily breaks the inversion lid, creating the diurnal safe ventilation window.

---

## 🔒 Security Architecture
- **Zero Local Persistence:** Secrets stored only in `sessionStorage`.
- **Zero Inline Scripting:** Strict CSP with `script-src 'self'`.
- **Prototype Pollution Immunity:** AI payloads parsed into null-prototype structures.
- **Strict Input Sanitization:** Defensive length, type, and character boundaries.

---

## ⚡ Performance & Efficiency
- Initial JavaScript bundle: **< 55 kB**
- Pure components wrapped in `React.memo`
- Dynamic code splitting with Vite & Rollup
- Offline PWA capabilities via `manifest.json` and service worker caching
