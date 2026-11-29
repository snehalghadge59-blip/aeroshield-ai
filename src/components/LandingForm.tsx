/**
 * @fileoverview LandingForm component for AeroShield AI.
 *
 * Orchestrates the landing page UI by composing two focused sub-components:
 * - {@link EvaluatorPresetsSection} — 1-Click Evaluator Preset grid
 * - {@link CustomBlueprintForm}    — Interactive form for live blueprint generation
 *
 * This component is intentionally thin: it owns the error banner and the
 * Impact Simulator preview, and delegates all section-specific rendering
 * to dedicated sub-components.
 *
 * Accessibility:
 * - `<main>` landmark with `id="main-content"` as the skip-link target
 * - Error banner uses `role="alert"` and `aria-live="assertive"`
 * - Each major section is wrapped in `<section>` with `aria-labelledby`
 *
 * @module components/LandingForm
 */

import { type ReactNode, type RefObject } from 'react';
import EvaluatorPresetsSection from './EvaluatorPresetsSection.js';
import CustomBlueprintForm from './CustomBlueprintForm.js';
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
   * Called when a text/number/boolean input changes.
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
  /**
   * Optional ref for the `<main>` element.
   * When provided, focus is programmatically moved here on mount (view transition).
   * @see useFocusReset
   */
  readonly mainRef?: RefObject<HTMLElement | null>;
}

/**
 * Landing page orchestrator: error banner + presets + impact preview + custom form.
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
  mainRef,
}: LandingFormProps): ReactNode {
  return (
    <main ref={mainRef} id="main-content" aria-label="AeroShield AI landing page" tabIndex={-1} style={{ padding: '2.5rem 0 4rem', outline: 'none' }}>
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
        <EvaluatorPresetsSection onPreset={onPreset} />

        {/* Interactive Direct Impact ROI Simulator (Preview) */}
        <section aria-label="Interactive Impact Simulator Preview" style={{ marginBottom: '3rem' }}>
          <ImpactSimulator basePm25={LANDING_PREVIEW_PM25} />
        </section>

        {/* Custom Plan Form */}
        <CustomBlueprintForm
          state={state}
          storedKey={storedKey}
          isGenerating={isGenerating}
          onFieldChange={onFieldChange}
          onGenerate={onGenerate}
        />
      </div>
    </main>
  );
}
