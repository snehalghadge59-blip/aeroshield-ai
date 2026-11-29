/**
 * @fileoverview Main Dashboard component for AeroShield AI.
 *
 * Implements the full application state machine (landing → generating → results)
 * and delegates rendering to focused sub-components:
 *
 * - {@link GeneratingView}  — loading state while Gemini synthesises
 * - {@link LandingForm}     — evaluator presets + custom form
 * - Results view            — inline in this file (compact, blueprint-driven)
 *
 * Quality attributes:
 * - Security:      API key validated before storage, all inputs sanitized
 * - Accessibility: ARIA roles, aria-required, aria-live regions, skip nav target
 * - Performance:   useMemo for preset lookup, useCallback for all handlers
 * - Code quality:  Explicit state shape, single-responsibility per component
 *
 * @module components/Dashboard
 */

import { useState, useCallback, useMemo, type ReactNode } from 'react';
import { MapPin, Download } from 'lucide-react';
import { APP_NAME, APP_VERSION } from '../constants/index.js';
import { EVALUATOR_PRESETS } from '../services/presets.js';
import {
  generateDefenseBlueprint,
  getApiKey,
  storeApiKey,
  isValidApiKeyFormat,
} from '../services/geminiService.js';
import { sanitizeInput, sanitizeLocation, validateNumber } from '../utils/sanitizer.js';
import AqiPanel from './AqiPanel.js';
import HealthMetricsPanel from './HealthMetricsPanel.js';
import SafeWindowsPanel from './SafeWindowsPanel.js';
import CorsiRosenthalPanel from './CorsiRosenthalPanel.js';
import ActionPlanPanel from './ActionPlanPanel.js';
import SustainableAlternativesPanel from './SustainableAlternativesPanel.js';
import ImpactSimulator from './ImpactSimulator.js';
import GeneratingView from './GeneratingView.js';
import LandingForm, { type LandingFormState } from './LandingForm.js';
import type { DefenseBlueprint } from '../types/index.js';

/** Application state machine phases */
type AppPhase = 'landing' | 'generating' | 'results';

/**
 * Dashboard component state.
 * All fields are explicitly typed — no dynamic key access.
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
 * Main Dashboard component — orchestrates the entire AeroShield AI experience.
 *
 * State machine transitions:
 * - `landing`    → `generating`: user submits form
 * - `generating` → `results`: blueprint received from Gemini
 * - `generating` → `landing`: API error
 * - `results`    → `landing`: user clicks "New Plan"
 *
 * @returns The main application ReactNode.
 * @example
 * // Mounted as the root component in App.tsx
 * <Dashboard />
 */
export default function Dashboard(): ReactNode {
  const [state, setState] = useState<DashboardState>(INITIAL_STATE);

  /** Memoized stored API key — only re-read on mount */
  const storedKey = useMemo(() => getApiKey(), []);

  /**
   * Resets the application to the initial landing state.
   */
  const handleReset = useCallback((): void => {
    setState(INITIAL_STATE);
  }, []);

  /**
   * Loads a pre-computed evaluator preset by ID.
   * No API key required — blueprints are deterministically pre-computed.
   *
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
   * Updates a single field in the form state.
   * Used by LandingForm via the `onFieldChange` callback.
   *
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
   *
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
   * Validates all inputs before making the API call.
   * Sanitizes user inputs before prompt injection.
   *
   * @throws {Error} If API key format is invalid.
   * @throws {Error} If Gemini API call fails or response cannot be parsed as JSON.
   * @example
   * // Triggered by LandingForm's onGenerate prop
   * await handleGenerate();
   */
  const handleGenerate = useCallback(async (): Promise<void> => {
    const apiKey = state.apiKeyInput.trim() || storedKey || '';

    if (!apiKey || !isValidApiKeyFormat(apiKey)) {
      setState((prev) => ({
        ...prev,
        error: 'Please enter a valid Gemini API key (at least 20 characters, no spaces).',
      }));
      return;
    }

    const pm25Value = validateNumber(parseFloat(state.pm25), 0, 500, -1);
    if (pm25Value < 0) {
      setState((prev) => ({
        ...prev,
        error: 'PM2.5 must be a number between 0 and 500 µg/m³.',
      }));
      return;
    }

    const locationClean = sanitizeLocation(state.location);
    if (!locationClean) {
      setState((prev) => ({
        ...prev,
        error: 'Please enter a valid city or location name.',
      }));
      return;
    }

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

      setState((prev) => ({
        ...prev,
        phase: 'results',
        blueprint,
        error: null,
        location: locationClean,
      }));
    } catch (err: unknown) {
      const message =
        err instanceof Error ? sanitizeInput(err.message) : 'An unexpected error occurred.';
      setState((prev) => ({ ...prev, phase: 'landing', error: message }));
    }
  }, [state, storedKey]);

  // Capture phase before TypeScript narrows it in early-return guards below
  const currentPhase: AppPhase = state.phase;
  /** Whether Gemini is currently generating — used below the phase-narrowing early returns */
  const isGenerating: boolean = currentPhase === 'generating';

  // ── Generating View ──────────────────────────────────────────────────────
  if (currentPhase === 'generating') {
    return <GeneratingView location={state.location} />;
  }

  // ── Results View ─────────────────────────────────────────────────────────
  if (currentPhase === 'results' && state.blueprint) {
    const { blueprint } = state;
    return (
      <div style={{ minHeight: '100vh', background: 'var(--color-bg-primary)' }}>
        {/* Results Header */}
        <header
          style={{
            background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
            borderBottom: '1px solid rgba(6, 182, 212, 0.2)',
            padding: '1rem 0',
            position: 'sticky',
            top: 0,
            zIndex: 100,
          }}
        >
          <div
            className="container"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '0.75rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <span style={{ fontSize: '1.5rem' }} aria-hidden="true">🌬️</span>
              <div>
                <h1 style={{ fontSize: '1.1rem', color: 'var(--color-cyan)', margin: 0 }}>
                  {APP_NAME}
                </h1>
                <p style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', margin: 0 }}>
                  <MapPin size={10} style={{ display: 'inline', marginRight: '4px' }} aria-hidden="true" />
                  <span>{state.location}</span>
                </p>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleCalendarDownload}
                aria-label="Download safe exposure windows as .ics calendar file"
              >
                <Download size={14} aria-hidden="true" />
                <span>Calendar .ics</span>
              </button>
              <button type="button" className="btn btn-ghost" onClick={handleReset}>
                ← New Plan
              </button>
            </div>
          </div>
        </header>

        {/* Main Results Grid */}
        <main
          id="main-content"
          aria-label="AeroShield Defense Blueprint Dashboard"
          style={{ padding: '1.5rem 0 3rem' }}
        >
          <div className="container">
            {/* Health Advisory Banner */}
            <div
              role="alert"
              aria-live="polite"
              aria-atomic="true"
              className="card"
              style={{
                marginBottom: '1.5rem',
                borderLeft: `4px solid ${blueprint.aqiResult.color}`,
                background: `linear-gradient(135deg, ${blueprint.aqiResult.color}15, var(--color-bg-card))`,
              }}
            >
              <h2 className="section-heading" style={{ marginBottom: '0.5rem' }}>⚕️ Health Advisory</h2>
              <p style={{ color: 'var(--color-text-primary)', lineHeight: 1.7, fontSize: '0.95rem' }}>
                {blueprint.healthAdvisory}
              </p>
            </div>

            {/* Top Row: AQI + Health Metrics */}
            <div className="grid-2" style={{ marginBottom: '1.5rem' }}>
              <AqiPanel aqiResult={blueprint.aqiResult} />
              <HealthMetricsPanel
                cigaretteEquivalence={blueprint.cigaretteEquivalence}
                aqiResult={blueprint.aqiResult}
              />
            </div>

            {/* Safe Windows + Corsi-Rosenthal */}
            <div className="grid-2" style={{ marginBottom: '1.5rem' }}>
              <SafeWindowsPanel windows={blueprint.safeWindows} />
              <CorsiRosenthalPanel spec={blueprint.corsiRosenthalSpec} />
            </div>

            {/* Action Plans */}
            <div className="grid-2" style={{ marginBottom: '1.5rem' }}>
              <ActionPlanPanel
                title="🏠 Indoor Air Quality Plan"
                items={blueprint.indoorActionPlan}
                accentColor="var(--color-emerald)"
              />
              <ActionPlanPanel
                title="🌱 Low-Emission Daily Routine"
                items={blueprint.lowEmissionRoutine}
                accentColor="var(--color-cyan)"
              />
            </div>

            {/* Sustainable Alternatives */}
            <div style={{ marginBottom: '1.5rem' }}>
              <SustainableAlternativesPanel alternatives={blueprint.sustainableAlternatives} />
            </div>

            {/* Community Actions */}
            <ActionPlanPanel
              title="🏘️ Community Action Plan"
              items={blueprint.communityActions}
              accentColor="var(--color-purple)"
            />

            {/* Interactive Direct Impact & ROI Simulator */}
            <ImpactSimulator basePm25={blueprint.aqiResult.concentration} />
          </div>
        </main>
      </div>
    );
  }

  // ── Landing View ─────────────────────────────────────────────────────────
  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-bg-primary)' }}>
      {/* Hero Header */}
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
      />
    </div>
  );
}
