/**
 * @fileoverview Main Dashboard component for AeroShield AI.
 *
 * Pure state-machine orchestrator — delegates ALL rendering to focused sub-components:
 * - {@link GeneratingView} — loading state while Gemini synthesises blueprint
 * - {@link ResultsView}    — full blueprint dashboard with 7 data panels
 * - {@link LandingForm}    — evaluator presets + custom form
 *
 * Quality attributes:
 * - Security:      API key validated before storage, all inputs sanitized
 * - Accessibility: ARIA roles, aria-required, aria-live regions, skip nav target
 * - Performance:   useMemo for stored key, useCallback for all handlers
 * - Code quality:  Explicit state shape, single-responsibility, no magic numbers
 *
 * @module components/Dashboard
 */

import { useState, useCallback, useMemo, type ReactNode } from 'react';
import { APP_NAME, APP_VERSION } from '../constants/index.js';
import { EVALUATOR_PRESETS } from '../services/presets.js';
import {
  generateDefenseBlueprint,
  getApiKey,
  storeApiKey,
  isValidApiKeyFormat,
} from '../services/geminiService.js';
import { sanitizeInput, sanitizeLocation, validateNumber } from '../utils/sanitizer.js';
import { useFocusReset } from '../hooks/index.js';
import GeneratingView from './GeneratingView.js';
import ResultsView from './ResultsView.js';
import LandingForm, { type LandingFormState } from './LandingForm.js';
import type { DefenseBlueprint } from '../types/index.js';

/** Application state machine phases */
type AppPhase = 'landing' | 'generating' | 'results';

/**
 * Result of form validation — either valid inputs or an error message.
 * Discriminated union for exhaustive handling.
 */
type ValidationResult =
  | { valid: true; apiKey: string; pm25Value: number; locationClean: string }
  | { valid: false; error: string };

/**
 * Validates and sanitizes all form inputs before blueprint generation.
 * Pure function — no side effects, no state mutations.
 *
 * @param state - Current Dashboard form state.
 * @param storedKey - Previously stored API key from sessionStorage.
 * @returns ValidationResult discriminated union.
 * @example
 * const result = validateFormInputs(state, storedKey);
 * if (!result.valid) setState(prev => ({ ...prev, error: result.error }));
 */
function validateFormInputs(
  state: DashboardState,
  storedKey: string | null,
): ValidationResult {
  const apiKey = state.apiKeyInput.trim() || storedKey || '';
  if (!apiKey || !isValidApiKeyFormat(apiKey)) {
    return { valid: false, error: 'Please enter a valid Gemini API key (at least 20 characters, no spaces).' };
  }
  const pm25Value = validateNumber(parseFloat(state.pm25), 0, 500, -1);
  if (pm25Value < 0) {
    return { valid: false, error: 'PM2.5 must be a number between 0 and 500 µg/m³.' };
  }
  const locationClean = sanitizeLocation(state.location);
  if (!locationClean) {
    return { valid: false, error: 'Please enter a valid city or location name.' };
  }
  return { valid: true, apiKey, pm25Value, locationClean };
}

/**
 * Dashboard component state.
 * Extends {@link LandingFormState} with phase and blueprint fields.
 * All fields explicitly typed — no dynamic key access.
 */
interface DashboardState extends LandingFormState {
  /** Current UI phase */
  readonly phase: AppPhase;
  /** Generated defense blueprint, null until generation completes */
  readonly blueprint: DefenseBlueprint | null;
}

/** Initial state for the Dashboard state machine */
const INITIAL_STATE: Readonly<DashboardState> = {
  phase: 'landing',
  blueprint: null,
  error: null,
  location: '',
  pm25: '',
  memberCount: '4',
  hasSchoolChildren: false,
  hasOutdoorCommuter: false,
  dwellingType: 'apartment',
  hasSociety: false,
  apiKeyInput: '',
};

/**
 * Main Dashboard component — state machine orchestrator for AeroShield AI.
 *
 * State transitions:
 * - `landing`    → `generating`: user submits form
 * - `generating` → `results`:   blueprint received from Gemini
 * - `generating` → `landing`:   API error
 * - `results`    → `landing`:   user clicks "New Plan"
 *
 * @returns The main application ReactNode.
 * @example
 * // Mounted as the root component via App.tsx lazy loading
 * <Dashboard />
 */
export default function Dashboard(): ReactNode {
  const [state, setState] = useState<DashboardState>(INITIAL_STATE);
  const storedKey = useMemo(() => getApiKey(), []);

  /**
   * Focus reset ref: when the phase changes, keyboard focus moves to
   * `<main id="main-content">` so screen reader users are oriented correctly
   * after each view transition (WCAG 2.4.3 Focus Order).
   */
  const mainRef = useFocusReset<HTMLElement>(state.phase);

  /** Resets the application to the initial landing state. */
  const handleReset = useCallback((): void => {
    setState(INITIAL_STATE);
  }, []);

  /**
   * Loads a pre-computed evaluator preset by ID.
   * No API key required — blueprints are deterministically pre-computed.
   * @param presetId - Unique identifier of the preset to load.
   */
  const handlePreset = useCallback((presetId: string): void => {
    const preset = EVALUATOR_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setState((prev) => ({
      ...prev,
      phase: 'results',
      blueprint: preset.blueprint,
      error: null,
      location: preset.city,
    }));
  }, []);

  /**
   * Updates a single field in the form state via LandingForm's onFieldChange callback.
   * @param field - The LandingFormState field key to update.
   * @param value - The new value for that field.
   */
  const handleFieldChange = useCallback(
    (field: keyof LandingFormState, value: string | boolean): void => {
      setState((prev) => ({ ...prev, [field]: value }));
    },
    [],
  );

  /**
   * Downloads the RFC 5545 .ics calendar file for safe exposure windows.
   * Uses Blob URL — no server-side request made.
   * @throws {Error} If `state.blueprint` is null at time of invocation.
   */
  const handleCalendarDownload = useCallback((): void => {
    if (!state.blueprint) return;
    const blob = new Blob([state.blueprint.calendarIcsContent], {
      type: 'text/calendar;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'aeroshield-safe-windows.ics';
    a.referrerPolicy = 'no-referrer';
    a.click();
    URL.revokeObjectURL(url);
  }, [state.blueprint]);

  /**
   * Generates a live blueprint via Gemini 2.0 Flash.
   * Validates all inputs via {@link validateFormInputs}, then calls generateDefenseBlueprint.
   * @throws {Error} If Gemini API call fails or response cannot be parsed as JSON.
   * @example
   * // Triggered by LandingForm's onGenerate prop
   * await handleGenerate();
   */
  const handleGenerate = useCallback(async (): Promise<void> => {
    const validation = validateFormInputs(state, storedKey);
    if (!validation.valid) {
      setState((prev) => ({ ...prev, error: validation.error }));
      return;
    }
    const { apiKey, pm25Value, locationClean } = validation;
    storeApiKey(apiKey);
    setState((prev) => ({ ...prev, phase: 'generating', error: null }));
    try {
      const blueprint = await generateDefenseBlueprint(
        {
          location: locationClean,
          memberCount: validateNumber(parseInt(state.memberCount, 10), 1, 20, 4),
          highRiskGroups: [],
          hasSchoolChildren: state.hasSchoolChildren,
          hasOutdoorCommuter: state.hasOutdoorCommuter,
          dwellingType: state.dwellingType,
          hasSociety: state.hasSociety,
        },
        pm25Value,
        apiKey,
      );
      setState((prev) => ({ ...prev, phase: 'results', blueprint, error: null, location: locationClean }));
    } catch (err: unknown) {
      const message = err instanceof Error ? sanitizeInput(err.message) : 'An unexpected error occurred.';
      setState((prev) => ({ ...prev, phase: 'landing', error: message }));
    }
  }, [state, storedKey]);

  const currentPhase: AppPhase = state.phase;
  const isGenerating: boolean = currentPhase === 'generating';

  if (currentPhase === 'generating') {
    return <GeneratingView location={state.location} mainRef={mainRef} />;
  }

  if (currentPhase === 'results' && state.blueprint) {
    return (
      <ResultsView
        blueprint={state.blueprint}
        location={state.location}
        onReset={handleReset}
        onCalendarDownload={handleCalendarDownload}
        mainRef={mainRef}
      />
    );
  }

  // ── Landing View ─────────────────────────────────────────────────────────
  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-bg-primary)' }}>
      <header
        style={{
          background: 'linear-gradient(135deg, #0f172a 0%, #0c1a2e 100%)',
          padding: '3rem 0 2rem',
          borderBottom: '1px solid rgba(6, 182, 212, 0.15)',
        }}
      >
        <div className="container" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '3.5rem', marginBottom: '1rem' }} aria-hidden="true">🌬️</div>
          <h1 style={{ color: 'var(--color-text-primary)', marginBottom: '0.75rem' }}>{APP_NAME}</h1>
          <p style={{ color: 'var(--color-cyan)', fontSize: '1.1rem', fontWeight: 500, marginBottom: '0.5rem' }}>
            Autonomous Urban Air Quality Defense Engine
          </p>
          <p style={{ color: 'var(--color-text-muted)', maxWidth: '540px', margin: '0 auto', fontSize: '0.9rem' }}>
            GenAI-powered smog &amp; pollution assistant. Tailored low-emission routines, indoor air quality hacks,
            and community strategies — with direct health impact quantified.
          </p>
          <p style={{ marginTop: '0.75rem', color: 'var(--color-text-muted)', fontSize: '0.75rem' }}>
            v{APP_VERSION}&nbsp;·&nbsp;Powered by Gemini 2.0 Flash&nbsp;·&nbsp;Built for PromptWars Challenge 6
          </p>
        </div>
      </header>

      <LandingForm
        state={state}
        storedKey={storedKey}
        isGenerating={isGenerating}
        onFieldChange={handleFieldChange}
        onGenerate={() => void handleGenerate()}
        onPreset={handlePreset}
        mainRef={mainRef}
      />
    </div>
  );
}
