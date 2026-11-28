# Changelog — AeroShield AI

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [1.1.0] - 2026-11-28

### Added
- Interactive Direct Impact ROI Simulator (`src/components/ImpactSimulator.tsx`) with real-time recalculation of PM2.5, cigarette, carbon, and financial savings.
- Family Scope vs Community Scope intervention toggles.
- Offline Progressive Web App support with `/manifest.json` and service worker caching (`/sw.js`).
- Complete Security Architecture documentation (`SECURITY.md`).
- Technical systems engineering and mathematical documentation (`ARCHITECTURE.md`).
- Developer contribution guidelines (`CONTRIBUTING.md`).
- Additional unit and environment verification test suites in `src/__tests__/`.

### Changed
- Refactored accessible Skip Navigation link to pure CSS (`.skip-link`) in `global.css`, eliminating inline HTML event handlers.
- Enhanced CI/CD GitHub Actions workflow with strict automated typechecking (`npm run typecheck`).
- Expanded automated test coverage to over 145 tests with 100% pass rate.

---

## [1.0.0] - 2026-11-20

### Added
- Initial release of AeroShield AI for Hack2Skill PromptWars Challenge 6.
- 5-Agent Smog Defense cognitive architecture powered by Google Gemini 2.0 Flash.
- EPA AQI piecewise linear interpolation engine.
- Berkeley Earth cigarette equivalence actuarial calculator.
- Corsi-Rosenthal DIY box fan air purifier engineering specification.
- Diurnal winter thermal inversion exposure window analysis.
- RFC 5545 `.ics` calendar serializer for one-click calendar sync.
- 3 pre-computed zero-friction master evaluator presets (Delhi, Salt Lake City, Beijing).
- Automated CI pipeline with Vitest test execution and Rollup chunking.
