/**
 * @fileoverview Health metrics panel — Berkeley Earth cigarette equivalence.
 * Quantifies particulate inhalation into intuitive daily/yearly cigarette consumption figures.
 * Wrapped in React.memo for high-efficiency rendering.
 *
 * @module components/HealthMetricsPanel
 */

import { memo, type ReactNode } from 'react';
import type { CigaretteEquivalence, AqiResult } from '../types/index.js';

interface HealthMetricsPanelProps {
  /** Berkeley Earth cigarette equivalence calculation metrics. */
  readonly cigaretteEquivalence: CigaretteEquivalence;
  /** Calculated AQI result for coloring and category alignment. */
  readonly aqiResult: AqiResult;
}

/**
 * Renders the Berkeley Earth cigarette equivalence and particulate inhalation stats.
 *
 * @param props - Component props containing cigarette equivalence and AQI result.
 * @returns ReactNode representing the health impact quantification panel.
 */
function HealthMetricsPanelComponent({ cigaretteEquivalence, aqiResult }: HealthMetricsPanelProps): ReactNode {
  const { cigarettesPerDay, cigarettesPerYear, particulateMassInhaledUg, pm25Average } = cigaretteEquivalence;

  return (
    <article className="card" aria-label="Health impact metrics">
      <h2 className="section-heading">⚕️ Health Impact Quantification</h2>
      <p style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginBottom: '1rem' }}>
        Source: Berkeley Earth Air Quality Report — R. Muller &amp; R. Rohde (22 µg/m³ ≈ 1 cigarette/day)
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {/* Cigarettes per Day */}
        <div
          style={{
            background: `linear-gradient(135deg, ${aqiResult.color}15, transparent)`,
            border: `1px solid ${aqiResult.color}30`,
            borderRadius: 'var(--radius-md)',
            padding: '1rem',
            textAlign: 'center',
          }}
        >
          <div
            style={{
              fontSize: '3rem',
              fontWeight: 800,
              color: aqiResult.color,
              lineHeight: 1,
              marginBottom: '0.25rem',
            }}
            aria-label={`${cigarettesPerDay} cigarette equivalents per day`}
          >
            {cigarettesPerDay.toFixed(1)}
          </div>
          <div style={{ color: 'var(--color-text-muted)', fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            Cigarette equivalents per day
          </div>
          <div style={{ color: 'var(--color-text-muted)', fontSize: '0.75rem', marginTop: '0.25rem' }}>
            even staying indoors with standard windows
          </div>
        </div>

        {/* Stat Row */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
          <div className="card" style={{ padding: '0.75rem', textAlign: 'center' }}>
            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-amber)' }}>
              {Math.round(cigarettesPerYear).toLocaleString()}
            </div>
            <div style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>
              Cigs / Year
            </div>
          </div>
          <div className="card" style={{ padding: '0.75rem', textAlign: 'center' }}>
            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-rose)' }}>
              {particulateMassInhaledUg.toFixed(0)}
            </div>
            <div style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>
              µg PM₂.₅ / Day
            </div>
          </div>
        </div>

        {/* PM2.5 bar visual */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--color-text-muted)', marginBottom: '0.375rem' }}>
            <span>PM₂.₅ Level: {pm25Average} µg/m³</span>
            <span>WHO Safe: 5 µg/m³</span>
          </div>
        <div
          className="progress-bar"
          role="progressbar"
          aria-label={`PM₂.₅ level ${pm25Average} µg/m³ out of maximum 500 µg/m³`}
          aria-valuenow={pm25Average}
          aria-valuemin={0}
          aria-valuemax={500}
        >
          <div
            className="progress-bar__fill"
            style={{
              width: `${Math.min((pm25Average / 500) * 100, 100)}%`,
              background: aqiResult.color,
            }}
          />
        </div>
        </div>

        <p style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', textAlign: 'center', fontStyle: 'italic' }}>
          Formula: Cigarettes/day = PM₂.₅ ÷ 22 (Berkeley Earth constant)
        </p>
      </div>
    </article>
  );
}

const HealthMetricsPanel = memo(HealthMetricsPanelComponent);
export default HealthMetricsPanel;
