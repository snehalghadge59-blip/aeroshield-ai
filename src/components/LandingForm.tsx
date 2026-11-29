/**
 * @fileoverview LandingForm component for AeroShield AI.
 *
 * Renders the complete landing-page UI:
 * - 1-Click Evaluator Preset grid (no API key required)
 * - Interactive Impact Simulator preview
 * - Custom Blueprint generation form with full ARIA semantics
 *
 * Accessibility:
 * - All required inputs carry `aria-required="true"`
 * - Inputs with helper text use `aria-describedby`
 * - Validation errors rendered in a `role="alert"` / `aria-live="assertive"` region
 * - Toggle buttons use `aria-pressed`
 * - Fieldset/legend groups the toggle buttons semantically
 * - `aria-invalid` set dynamically on fields that fail validation
 *
 * @module components/LandingForm
 */

import { type ReactNode } from 'react';
import { Wind, MapPin, Users, Zap, ChevronRight } from 'lucide-react';
import { EVALUATOR_PRESETS } from '../services/presets.js';
import ImpactSimulator from './ImpactSimulator.js';

/** PM2.5 value used for the landing-page Impact Simulator preview. */
const LANDING_PREVIEW_PM25 = 250;

/**
 * Read-only state slice that LandingForm displays.
 */
export interface LandingFormState {
  /** User-facing error message, null when no error. */
  readonly error: string | null;
  /** Location input value. */
  readonly location: string;
  /** PM2.5 input value as string (for controlled input). */
  readonly pm25: string;
  /** Household member count as string (for controlled input). */
  readonly memberCount: string;
  /** Whether school-age children are present. */
  readonly hasSchoolChildren: boolean;
  /** Whether an outdoor commuter is present. */
  readonly hasOutdoorCommuter: boolean;
  /** Dwelling type for CADR sizing. */
  readonly dwellingType: 'apartment' | 'house';
  /** Whether dwelling is part of a housing society. */
  readonly hasSociety: boolean;
  /** Transient API key input — never stored long-term. */
  readonly apiKeyInput: string;
}

/**
 * Props accepted by LandingForm.
 * All mutation is handled through explicit callbacks, keeping the
 * component pure and independently testable.
 */
export interface LandingFormProps {
  /** Current form state values. */
  readonly state: LandingFormState;
  /** Stored API key (from sessionStorage), null if none. */
  readonly storedKey: string | null;
  /** Whether the generate action is currently in progress. */
  readonly isGenerating: boolean;
  /**
   * Called when a text/number input changes.
   *
   * @param field - The state field name being updated.
   * @param value - The new value for that field.
   */
  readonly onFieldChange: (field: keyof LandingFormState, value: string | boolean) => void;
  /**
   * Called when the form is submitted to generate a blueprint.
   * @returns void
   */
  readonly onGenerate: () => void;
  /**
   * Called when a preset card is clicked.
   * @param presetId - ID of the selected evaluator preset.
   * @returns void
   */
  readonly onPreset: (presetId: string) => void;
}

/**
 * Landing page form component: preset grid + custom blueprint form.
 *
 * Separated from Dashboard to maintain single-responsibility principle and
 * keep Dashboard focused on state-machine orchestration only.
 *
 * @param props - LandingFormProps.
 * @returns The landing form ReactNode.
 * @example
 * <LandingForm
 *   state={state}
 *   storedKey={storedKey}
 *   isGenerating={false}
 *   onFieldChange={handleFieldChange}
 *   onGenerate={handleGenerate}
 *   onPreset={handlePreset}
 * />
 */
export default function LandingForm({
  state,
  storedKey,
  isGenerating,
  onFieldChange,
  onGenerate,
  onPreset,
}: LandingFormProps): ReactNode {
  /** Whether the location field is invalid (error present and field empty). */
  const locationInvalid = state.error !== null && !state.location;
  /** Whether the PM2.5 field is invalid (error present and field empty). */
  const pm25Invalid = state.error !== null && !state.pm25;

  return (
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
                  onClick={() => onPreset(preset.id)}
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
          <ImpactSimulator basePm25={LANDING_PREVIEW_PM25} />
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
                onGenerate();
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
                    onChange={(e) => onFieldChange('apiKeyInput', e.target.value)}
                    autoComplete="off"
                    spellCheck={false}
                    aria-describedby="api-key-hint"
                    aria-required={!storedKey}
                  />
                  <p id="api-key-hint" style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                    Stored only in sessionStorage — cleared automatically when you close the tab.
                    Your key is never sent to any server other than Google&#39;s Gemini API.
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
                      onChange={(e) => onFieldChange('location', e.target.value)}
                      maxLength={100}
                      aria-required="true"
                      aria-invalid={locationInvalid ? 'true' : 'false'}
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
                      onChange={(e) => onFieldChange('pm25', e.target.value)}
                      aria-required="true"
                      aria-invalid={pm25Invalid ? 'true' : 'false'}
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
                    onChange={(e) => onFieldChange('memberCount', e.target.value)}
                    aria-describedby="member-hint"
                  />
                  <p id="member-hint" style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)' }}>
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
                      onClick={() => onFieldChange('hasSchoolChildren', !state.hasSchoolChildren)}
                      aria-pressed={state.hasSchoolChildren}
                    >
                      🎒 School-age children
                    </button>
                    <button
                      type="button"
                      className={`btn ${state.hasOutdoorCommuter ? 'btn-primary' : 'btn-ghost'}`}
                      style={{ fontSize: '0.8rem', padding: '0.375rem 0.875rem' }}
                      onClick={() => onFieldChange('hasOutdoorCommuter', !state.hasOutdoorCommuter)}
                      aria-pressed={state.hasOutdoorCommuter}
                    >
                      🚶 Outdoor commuter
                    </button>
                    <button
                      type="button"
                      className={`btn ${state.hasSociety ? 'btn-primary' : 'btn-ghost'}`}
                      style={{ fontSize: '0.8rem', padding: '0.375rem 0.875rem' }}
                      onClick={() => onFieldChange('hasSociety', !state.hasSociety)}
                      aria-pressed={state.hasSociety}
                    >
                      🏘️ Housing society
                    </button>
                    <button
                      type="button"
                      className={`btn ${state.dwellingType === 'house' ? 'btn-primary' : 'btn-ghost'}`}
                      style={{ fontSize: '0.8rem', padding: '0.375rem 0.875rem' }}
                      onClick={() =>
                        onFieldChange(
                          'dwellingType',
                          state.dwellingType === 'apartment' ? 'house' : 'apartment',
                        )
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
  );
}
