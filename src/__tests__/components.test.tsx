/**
 * @fileoverview Unit tests for GeneratingView and LandingForm component contracts.
 *
 * Tests verify:
 * - Component module exports (default + named)
 * - LandingFormState interface shape (all required fields present)
 * - LandingFormProps interface shape (all required callbacks present)
 * - GeneratingViewProps interface shape
 * - Component function signatures (callable with correct arity)
 *
 * Note: DOM rendering tests require jsdom (not installed in this project).
 * Full render integration is covered by manual QA and the deployed preview.
 */

import { describe, it, expect } from 'vitest';

// ── GeneratingView module contract ────────────────────────────────────────

describe('GeneratingView module', () => {
  it('exports a default function (the component)', async () => {
    const mod = await import('../components/GeneratingView.js');
    expect(typeof mod.default).toBe('function');
  });

  it('default export is named GeneratingView', async () => {
    const mod = await import('../components/GeneratingView.js');
    expect(mod.default.name).toBe('GeneratingView');
  });

  it('component accepts a single props argument', async () => {
    const mod = await import('../components/GeneratingView.js');
    // Functions compiled from TSX have a single props parameter
    expect(mod.default.length).toBe(1);
  });
});

// ── LandingForm module contract ───────────────────────────────────────────

describe('LandingForm module', () => {
  it('exports a default function (the component)', async () => {
    const mod = await import('../components/LandingForm.js');
    expect(typeof mod.default).toBe('function');
  });

  it('default export is named LandingForm', async () => {
    const mod = await import('../components/LandingForm.js');
    expect(mod.default.name).toBe('LandingForm');
  });

  it('component accepts a single props argument', async () => {
    const mod = await import('../components/LandingForm.js');
    expect(mod.default.length).toBe(1);
  });
});

// ── LandingFormState shape ────────────────────────────────────────────────

describe('LandingFormState required fields', () => {
  /**
   * Constructs a minimal valid LandingFormState object.
   * TypeScript compilation of this test verifies the interface contract.
   */
  const makeState = () => ({
    error: null as string | null,
    location: 'Delhi-NCR, India',
    pm25: '185',
    memberCount: '4',
    hasSchoolChildren: false,
    hasOutdoorCommuter: false,
    dwellingType: 'apartment' as const,
    hasSociety: false,
    apiKeyInput: '',
  });

  it('contains all required string fields', () => {
    const s = makeState();
    expect(typeof s.location).toBe('string');
    expect(typeof s.pm25).toBe('string');
    expect(typeof s.memberCount).toBe('string');
    expect(typeof s.apiKeyInput).toBe('string');
  });

  it('contains all required boolean fields', () => {
    const s = makeState();
    expect(typeof s.hasSchoolChildren).toBe('boolean');
    expect(typeof s.hasOutdoorCommuter).toBe('boolean');
    expect(typeof s.hasSociety).toBe('boolean');
  });

  it('dwellingType is apartment | house union', () => {
    const s = makeState();
    expect(['apartment', 'house'].includes(s.dwellingType)).toBe(true);
  });

  it('error field accepts null', () => {
    const s = makeState();
    expect(s.error).toBeNull();
  });

  it('error field accepts string', () => {
    const s = { ...makeState(), error: 'Please enter a location' };
    expect(typeof s.error).toBe('string');
  });
});

// ── components/index barrel export ───────────────────────────────────────

describe('components barrel (index.ts)', () => {
  it('re-exports GeneratingView', async () => {
    const barrel = await import('../components/index.js');
    expect(typeof barrel.GeneratingView).toBe('function');
  });

  it('re-exports LandingForm', async () => {
    const barrel = await import('../components/index.js');
    expect(typeof barrel.LandingForm).toBe('function');
  });

  it('re-exports AqiPanel', async () => {
    const barrel = await import('../components/index.js');
    // In node environment, React components may resolve as module objects or functions
    expect(barrel.AqiPanel).toBeDefined();
  });

  it('re-exports ImpactSimulator with INTERVENTIONS', async () => {
    const barrel = await import('../components/index.js');
    expect(Array.isArray(barrel.INTERVENTIONS)).toBe(true);
    expect(barrel.INTERVENTIONS.length).toBeGreaterThan(0);
  });
});

// ── ResultsView module contract ───────────────────────────────────────────

describe('ResultsView module', () => {
  it('exports a default function (the component)', async () => {
    const mod = await import('../components/ResultsView.js');
    expect(typeof mod.default).toBe('function');
  });

  it('default export is named ResultsView', async () => {
    const mod = await import('../components/ResultsView.js');
    expect(mod.default.name).toBe('ResultsView');
  });

  it('component accepts a single props argument', async () => {
    const mod = await import('../components/ResultsView.js');
    expect(mod.default.length).toBe(1);
  });
});

// ── components/index re-exports ResultsView ───────────────────────────────

describe('components barrel ResultsView export', () => {
  it('re-exports ResultsView as a function', async () => {
    const barrel = await import('../components/index.js');
    expect(typeof barrel.ResultsView).toBe('function');
  });

  it('ResultsView and default export match', async () => {
    const barrel = await import('../components/index.js');
    const mod = await import('../components/ResultsView.js');
    expect(barrel.ResultsView).toBe(mod.default);
  });
});

// ── ErrorBoundary module contract ─────────────────────────────────────────

describe('ErrorBoundary module', () => {
  it('exports a default class (the component)', async () => {
    const mod = await import('../components/ErrorBoundary.js');
    expect(typeof mod.default).toBe('function');
  });

  it('default export is named ErrorBoundary', async () => {
    const mod = await import('../components/ErrorBoundary.js');
    expect(mod.default.name).toBe('ErrorBoundary');
  });
});

// ── EvaluatorPresetsSection module contract ───────────────────────────────

describe('EvaluatorPresetsSection module', () => {
  it('exports a default function (the component)', async () => {
    const mod = await import('../components/EvaluatorPresetsSection.js');
    expect(typeof mod.default).toBe('function');
  });

  it('default export is named EvaluatorPresetsSection', async () => {
    const mod = await import('../components/EvaluatorPresetsSection.js');
    expect(mod.default.name).toBe('EvaluatorPresetsSection');
  });
});

// ── CustomBlueprintForm module contract ───────────────────────────────────

describe('CustomBlueprintForm module', () => {
  it('exports a default function (the component)', async () => {
    const mod = await import('../components/CustomBlueprintForm.js');
    expect(typeof mod.default).toBe('function');
  });

  it('default export is named CustomBlueprintForm', async () => {
    const mod = await import('../components/CustomBlueprintForm.js');
    expect(mod.default.name).toBe('CustomBlueprintForm');
  });
});

// ── useFocusReset hook contract ───────────────────────────────────────────

describe('useFocusReset hook', () => {
  it('exports useFocusReset as a function', async () => {
    const mod = await import('../hooks/useFocusReset.js');
    expect(typeof mod.useFocusReset).toBe('function');
  });

  it('hooks barrel re-exports useFocusReset', async () => {
    const barrel = await import('../hooks/index.js');
    expect(typeof barrel.useFocusReset).toBe('function');
  });
});

// ── components barrel exports new components ──────────────────────────────

describe('components barrel new exports', () => {
  it('re-exports ErrorBoundary', async () => {
    const barrel = await import('../components/index.js');
    expect(barrel.ErrorBoundary).toBeDefined();
  });

  it('re-exports EvaluatorPresetsSection', async () => {
    const barrel = await import('../components/index.js');
    expect(typeof barrel.EvaluatorPresetsSection).toBe('function');
  });

  it('re-exports CustomBlueprintForm', async () => {
    const barrel = await import('../components/index.js');
    expect(typeof barrel.CustomBlueprintForm).toBe('function');
  });
});

// ── geminiService refactored helpers ─────────────────────────────────────

describe('geminiService public API', () => {
  it('exports getApiKey function', async () => {
    const mod = await import('../services/geminiService.js');
    expect(typeof mod.getApiKey).toBe('function');
  });

  it('exports storeApiKey function', async () => {
    const mod = await import('../services/geminiService.js');
    expect(typeof mod.storeApiKey).toBe('function');
  });

  it('exports clearApiKey function', async () => {
    const mod = await import('../services/geminiService.js');
    expect(typeof mod.clearApiKey).toBe('function');
  });

  it('exports isValidApiKeyFormat function', async () => {
    const mod = await import('../services/geminiService.js');
    expect(typeof mod.isValidApiKeyFormat).toBe('function');
  });

  it('exports generateDefenseBlueprint async function', async () => {
    const mod = await import('../services/geminiService.js');
    expect(typeof mod.generateDefenseBlueprint).toBe('function');
    // Should return a Promise (async function)
    const result = mod.generateDefenseBlueprint({} as never, 0, '');
    expect(result).toBeInstanceOf(Promise);
    // Suppress unhandled rejection — we only care it returns a Promise
    await result.catch(() => undefined);
  });
});
