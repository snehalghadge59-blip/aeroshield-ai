/**
 * @fileoverview Main Dashboard component for AeroShield AI.
 *
 * Implements the full application state machine (landing → generating → results)
 * with the following quality attributes:
 *
 * - Security: API key validated before storage, all inputs sanitized
 * - Accessibility: ARIA roles, aria-required, aria-live regions, skip nav target
 * - Performance: useMemo for preset lookup, useCallback for all handlers
 * - Code quality: Explicit state shape, no dynamic key access casts
 *
 * @module components/Dashboard
 */

import { useState, useCallback, useMemo, type ReactNode } from 'react';
import { Wind, MapPin, Users, Zap, ChevronRight, Download } from 'lucide-react';
import { APP_NAME, APP_VERSION } from '../constants/index.js';
import { EVALUATOR_PRESETS } from '../services/presets.js';
import { generateDefenseBlueprint, getApiKey, storeApiKey, isValidApiKeyFormat } from '../services/geminiService.js';
import { sanitizeInput, sanitizeLocation, validateNumber } from '../utils/sanitizer.js';
import AqiPanel from './AqiPanel.js';
import HealthMetricsPanel from './HealthMetricsPanel.js';
import SafeWindowsPanel from './SafeWindowsPanel.js';
import CorsiRosenthalPanel from './CorsiRosenthalPanel.js';
import ActionPlanPanel from './ActionPlanPanel.js';
import SustainableAlternativesPanel from './SustainableAlternativesPanel.js';
import ImpactSimulator from './ImpactSimulator.js';
import type { DefenseBlueprint } from '../types/index.js';

/** Application state machine phases */
type AppPhase = 'landing' | 'generating' | 'results';

/**
 * Dashboard component state.
 * All fields are explicitly typed — no dynamic key access.
 */
interface DashboardState {
  /** Current UI phase */
  readonly phase: AppPhase;
  /** Generated defense blueprint, null until generation completes */
  readonly blueprint: DefenseBlueprint | null;
  /** User-facing error message, null when no error */
  readonly error: string | null;
  /** Location input value */
  readonly location: string;
  /** PM2.5 input value as string (for controlled input) */
  readonly pm25: string;
  /** Household member count as string (for controlled input) */
  readonly memberCount: string;
  /** Whether school-age children are present */
  readonly hasSchoolChildren: boolean;
  /** Whether an outdoor commuter is present */
  readonly hasOutdoorCommuter: boolean;
  /** Dwelling type for CADR sizing */
  readonly dwellingType: 'apartment' | 'house';
  /** Whether dwelling is part of a housing society */
  readonly hasSociety: boolean;
  /** Transient API key input — never stored long-term */
  readonly apiKeyInput: string;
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
 * State machine:
 * - landing: Shows evaluator presets + custom form
 * - generating: Shows loading indicator while Gemini processes
 * - results: Shows full defense blueprint dashboard
 *
 * @returns The main application ReactNode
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
   * @param presetId - Unique identifier of the preset to load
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
   * Downloads the RFC 5545 .ics calendar file for safe exposure windows.
   * Uses Blob URL — no server-side request made.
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
    return (
      <div
        role="status"
        aria-live="polite"
        aria-label="Generating defense blueprint, please wait"
        aria-busy="true"
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '100vh',
          gap: '1.5rem',
          background: 'var(--color-bg-primary)',
        }}
      >
        <span style={{ fontSize: '3rem' }} aria-hidden="true">🌬️</span>
        <div className="spinner" aria-hidden="true" style={{ width: '2rem', height: '2rem' }} />
        <div style={{ textAlign: 'center' }}>
          <h2 style={{ color: 'var(--color-cyan)', marginBottom: '0.5rem' }}>
            Multi-Agent Matrix Synthesizing...
          </h2>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>
            5 specialized AI agents analyzing smog patterns, IAQ hacks,
            <br />community strategies, and health impact for{' '}
            <strong style={{ color: 'var(--color-text-primary)' }}>{state.location}</strong>
          </p>
        </div>
      </div>
    );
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

      <main id="main-content" aria-label="AeroShield AI landing page" style={{ padding: '2.5rem 0 4rem' }}>
        <div className="container">
          {/* Error Banner */}
          {state.error && (
            <div
              role="alert"
              aria-live="assertive"
              aria-atomic="true"
              className="card"
              style={{
                marginBottom: '1.5rem',
                borderLeft: '4px solid var(--color-rose)',
                background: 'rgba(244, 63, 94, 0.08)',
              }}
            >
              <p style={{ color: 'var(--color-rose)', fontWeight: 600 }}>⚠️ {state.error}</p>
            </div>
          )}

          {/* 1-Click Evaluator Presets */}
          <section aria-labelledby="presets-heading" style={{ marginBottom: '3rem' }}>
            <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
              <h2 id="presets-heading" style={{ color: 'var(--color-text-primary)', marginBottom: '0.5rem' }}>
                <Zap size={20} style={{ display: 'inline', color: 'var(--color-amber)', marginRight: '0.5rem' }} aria-hidden="true" />
                1-Click Evaluator Mode
              </h2>
              <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>
                Pre-computed master blueprints — no API key required. Full demo in one click.
              </p>
            </div>

            <div className="grid-3" role="list">
              {EVALUATOR_PRESETS.map((preset) => (
                <div key={preset.id} role="listitem">
                  <button
                    type="button"
                    className="card"
                    onClick={() => handlePreset(preset.id)}
                    style={{
                      textAlign: 'left',
                      cursor: 'pointer',
                      border: `1px solid rgba(148, 163, 184, 0.15)`,
                      transition: 'all 0.2s ease',
                      display: 'block',
                      width: '100%',
                      fontFamily: 'inherit',
                      color: 'inherit',
                      background: 'var(--color-bg-card)',
                    }}
                    aria-label={`Load ${preset.title} preset — AQI ${preset.aqi}, ${preset.city}`}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                      <span style={{ fontSize: '1.75rem' }} aria-hidden="true">{preset.icon}</span>
                      <span
                        className="badge"
                        style={{ background: `${preset.blueprint.aqiResult.color}25`, color: preset.blueprint.aqiResult.color }}
                        aria-label={`AQI ${preset.aqi}: ${preset.blueprint.aqiResult.category}`}
                      >
                        AQI {preset.aqi}
                      </span>
                    </div>
                    <h3 style={{ color: 'var(--color-text-primary)', marginBottom: '0.25rem', fontSize: '0.95rem' }}>
                      {preset.title}
                    </h3>
                    <p style={{ color: 'var(--color-text-muted)', fontSize: '0.8rem', lineHeight: 1.5 }}>
                      {preset.description}
                    </p>
                    <div
                      style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', marginTop: '0.75rem', color: 'var(--color-cyan)', fontSize: '0.8rem', fontWeight: 600 }}
                      aria-hidden="true"
                    >
                      View Full Blueprint <ChevronRight size={14} />
                    </div>
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* Interactive Direct Impact ROI Simulator (Preview) */}
          <section aria-label="Interactive Impact Simulator Preview" style={{ marginBottom: '3rem' }}>
            <ImpactSimulator basePm25={250} />
          </section>

          {/* Custom Plan Form */}
          <section aria-labelledby="custom-form-heading">
            <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
              <h2 id="custom-form-heading" style={{ color: 'var(--color-text-primary)', marginBottom: '0.5rem' }}>
                <Wind size={20} style={{ display: 'inline', color: 'var(--color-cyan)', marginRight: '0.5rem' }} aria-hidden="true" />
                Generate Custom Defense Blueprint
              </h2>
              <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>
                Enter your location, air quality data, and family profile for a personalized plan.
              </p>
            </div>

            <div className="card" style={{ maxWidth: '640px', margin: '0 auto' }}>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void handleGenerate();
                }}
                aria-label="Custom defense blueprint generation form"
                noValidate
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {/* API Key */}
                  <div className="form-group">
                    <label className="form-label" htmlFor="api-key">
                      Gemini API Key{' '}
                      {storedKey && (
                        <span style={{ color: 'var(--color-emerald)' }} aria-label="API key already stored">
                          ✓ Stored
                        </span>
                      )}
                    </label>
                    <input
                      id="api-key"
                      type="password"
                      className="form-input"
                      placeholder={storedKey ? '••••••••••••••••••••• (stored)' : 'Enter your Gemini API key'}
                      value={state.apiKeyInput}
                      onChange={(e) => setState((s) => ({ ...s, apiKeyInput: e.target.value }))}
                      autoComplete="off"
                      spellCheck={false}
                      aria-describedby="api-key-hint"
                      aria-required={!storedKey}
                    />
                    <p id="api-key-hint" style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                      Stored only in sessionStorage — cleared automatically when you close the tab.
                      Your key is never sent to any server other than Google's Gemini API.
                    </p>
                  </div>

                  {/* Location + PM2.5 */}
                  <div className="grid-2" style={{ gap: '0.75rem' }}>
                    <div className="form-group">
                      <label className="form-label" htmlFor="location">
                        <MapPin size={12} style={{ display: 'inline', marginRight: '4px' }} aria-hidden="true" />
                        Location / City <span aria-label="required" style={{ color: 'var(--color-rose)' }}>*</span>
                      </label>
                      <input
                        id="location"
                        type="text"
                        className="form-input"
                        placeholder="e.g., Delhi-NCR, India"
                        value={state.location}
                        onChange={(e) => setState((s) => ({ ...s, location: e.target.value }))}
                        maxLength={100}
                        aria-required="true"
                        autoComplete="off"
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label" htmlFor="pm25">
                        PM2.5 Concentration (µg/m³) <span aria-label="required" style={{ color: 'var(--color-rose)' }}>*</span>
                      </label>
                      <input
                        id="pm25"
                        type="number"
                        className="form-input"
                        placeholder="e.g., 185"
                        min={0}
                        max={500}
                        value={state.pm25}
                        onChange={(e) => setState((s) => ({ ...s, pm25: e.target.value }))}
                        aria-required="true"
                        aria-describedby="pm25-hint"
                      />
                      <p id="pm25-hint" style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)' }}>
                        Range: 0–500 µg/m³. Check AQI apps like IQAir or CPCB for your city.
                      </p>
                    </div>
                  </div>

                  {/* Member Count */}
                  <div className="form-group">
                    <label className="form-label" htmlFor="member-count">
                      <Users size={12} style={{ display: 'inline', marginRight: '4px' }} aria-hidden="true" />
                      Household Members
                    </label>
                    <input
                      id="member-count"
                      type="number"
                      className="form-input"
                      min={1}
                      max={20}
                      value={state.memberCount}
                      onChange={(e) => setState((s) => ({ ...s, memberCount: e.target.value }))}
                      aria-describedby="member-hint"
                    />
                    <p id="member-hint" style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)', display: 'none' }}>
                      Enter number of people in your household (1–20).
                    </p>
                  </div>

                  {/* Profile Toggles */}
                  <fieldset style={{ border: 'none', padding: 0 }}>
                    <legend className="form-label" style={{ marginBottom: '0.5rem' }}>
                      Household Profile (select all that apply)
                    </legend>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                      <button
                        type="button"
                        className={`btn ${state.hasSchoolChildren ? 'btn-primary' : 'btn-ghost'}`}
                        style={{ fontSize: '0.8rem', padding: '0.375rem 0.875rem' }}
                        onClick={() => setState((s) => ({ ...s, hasSchoolChildren: !s.hasSchoolChildren }))}
                        aria-pressed={state.hasSchoolChildren}
                      >
                        🎒 School-age children
                      </button>
                      <button
                        type="button"
                        className={`btn ${state.hasOutdoorCommuter ? 'btn-primary' : 'btn-ghost'}`}
                        style={{ fontSize: '0.8rem', padding: '0.375rem 0.875rem' }}
                        onClick={() => setState((s) => ({ ...s, hasOutdoorCommuter: !s.hasOutdoorCommuter }))}
                        aria-pressed={state.hasOutdoorCommuter}
                      >
                        🚶 Outdoor commuter
                      </button>
                      <button
                        type="button"
                        className={`btn ${state.hasSociety ? 'btn-primary' : 'btn-ghost'}`}
                        style={{ fontSize: '0.8rem', padding: '0.375rem 0.875rem' }}
                        onClick={() => setState((s) => ({ ...s, hasSociety: !s.hasSociety }))}
                        aria-pressed={state.hasSociety}
                      >
                        🏘️ Housing society
                      </button>
                      <button
                        type="button"
                        className={`btn ${state.dwellingType === 'house' ? 'btn-primary' : 'btn-ghost'}`}
                        style={{ fontSize: '0.8rem', padding: '0.375rem 0.875rem' }}
                        onClick={() =>
                          setState((s) => ({
                            ...s,
                            dwellingType: s.dwellingType === 'apartment' ? 'house' : 'apartment',
                          }))
                        }
                        aria-pressed={state.dwellingType === 'house'}
                        aria-label={`Dwelling type: currently ${state.dwellingType}. Click to toggle.`}
                      >
                        🏠 {state.dwellingType === 'house' ? 'House' : 'Apartment'}
                      </button>
                    </div>
                  </fieldset>

                  {/* Generate Button */}
                  <button
                    type="submit"
                    className="btn btn-primary"
                    style={{ width: '100%', justifyContent: 'center', padding: '0.875rem' }}
                    disabled={isGenerating}
                    aria-label="Generate personalized defense blueprint using Gemini AI"
                  >
                    {isGenerating ? (
                      <>
                        <div className="spinner" aria-hidden="true" />
                        <span>Generating Blueprint...</span>
                      </>
                    ) : (
                      <span>⚡ Generate Defense Blueprint</span>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
