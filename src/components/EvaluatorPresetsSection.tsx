/**
 * @fileoverview EvaluatorPresetsSection component for AeroShield AI.
 *
 * Renders the 1-Click Evaluator Mode preset grid. Extracted from LandingForm
 * to enforce single-responsibility: each sub-component owns one focused section
 * of the landing page.
 *
 * Accessibility:
 * - `<section>` with `aria-labelledby` pointing to the section heading
 * - Preset buttons carry descriptive `aria-label` with AQI and city info
 * - AQI badge has `aria-label` with category name for screen readers
 * - Decorative icons use `aria-hidden="true"`
 *
 * @module components/EvaluatorPresetsSection
 */

import { type ReactNode } from 'react';
import { Zap, ChevronRight } from 'lucide-react';
import { EVALUATOR_PRESETS } from '../services/presets.js';

/**
 * Props for EvaluatorPresetsSection.
 */
export interface EvaluatorPresetsSectionProps {
  /**
   * Called when a preset card button is clicked.
   * @param presetId - The unique ID of the selected preset.
   */
  readonly onPreset: (presetId: string) => void;
}

/**
 * 1-Click Evaluator Mode — a grid of pre-computed city blueprints.
 *
 * No API key is required. Each card loads a deterministically pre-computed
 * defense blueprint for a specific city and AQI level.
 *
 * @param props - EvaluatorPresetsSectionProps.
 * @returns The presets section ReactNode.
 * @example
 * <EvaluatorPresetsSection onPreset={(id) => loadPreset(id)} />
 */
export default function EvaluatorPresetsSection({
  onPreset,
}: EvaluatorPresetsSectionProps): ReactNode {
  return (
    <section aria-labelledby="presets-heading" style={{ marginBottom: '3rem' }}>
      <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
        <h2
          id="presets-heading"
          style={{ color: 'var(--color-text-primary)', marginBottom: '0.5rem' }}
        >
          <Zap
            size={20}
            style={{ display: 'inline', color: 'var(--color-amber)', marginRight: '0.5rem' }}
            aria-hidden="true"
          />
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
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  marginBottom: '0.75rem',
                }}
              >
                <span style={{ fontSize: '1.75rem' }} aria-hidden="true">
                  {preset.icon}
                </span>
                <span
                  className="badge"
                  style={{
                    background: `${preset.blueprint.aqiResult.color}25`,
                    color: preset.blueprint.aqiResult.color,
                  }}
                  aria-label={`AQI ${preset.aqi}: ${preset.blueprint.aqiResult.category}`}
                >
                  AQI {preset.aqi}
                </span>
              </div>
              <h3
                style={{
                  color: 'var(--color-text-primary)',
                  marginBottom: '0.25rem',
                  fontSize: '0.95rem',
                }}
              >
                {preset.title}
              </h3>
              <p style={{ color: 'var(--color-text-muted)', fontSize: '0.8rem', lineHeight: 1.5 }}>
                {preset.description}
              </p>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.25rem',
                  marginTop: '0.75rem',
                  color: 'var(--color-cyan)',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                }}
                aria-hidden="true"
              >
                View Full Blueprint <ChevronRight size={14} />
              </div>
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
