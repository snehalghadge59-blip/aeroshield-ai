/**
 * @fileoverview Sustainable Alternatives panel with quantified CO2 and cost impact.
 * Compares conventional high-emission habits against sustainable alternatives.
 * Wrapped in React.memo for high-efficiency rendering.
 *
 * @module components/SustainableAlternativesPanel
 */

import { memo, type ReactNode } from 'react';
import type { SustainableAlternative } from '../types/index.js';

interface SustainableAlternativesPanelProps {
  /** List of evaluated sustainable alternatives with calculated impacts. */
  readonly alternatives: readonly SustainableAlternative[];
}

/**
 * Renders sustainable alternatives with CO2 savings, PM2.5 reduction, and cost savings.
 *
 * @param props - Component props containing the list of sustainable alternatives.
 * @returns ReactNode representing the sustainable alternatives comparison grid.
 */
function SustainableAlternativesPanelComponent({ alternatives }: SustainableAlternativesPanelProps): ReactNode {
  return (
    <article className="card" aria-label="Sustainable alternatives with quantified impact">
      <h2 className="section-heading">♻️ Sustainable Alternatives — Quantified Impact</h2>

      {alternatives.length === 0 ? (
        <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>
          No alternatives generated. Try a live plan for personalized recommendations.
        </p>
      ) : (
        <div className="grid-3">
          {alternatives.map((alt, idx) => (
            <div
              key={idx}
              className="card"
              style={{ background: 'rgba(15, 23, 42, 0.5)', padding: '1rem' }}
            >
              {/* From → To */}
              <div style={{ marginBottom: '0.75rem' }}>
                <p style={{ color: 'var(--color-text-muted)', fontSize: '0.75rem', textDecoration: 'line-through', marginBottom: '0.25rem' }}>
                  ✕ {alt.conventionalPractice}
                </p>
                <p style={{ color: 'var(--color-emerald)', fontSize: '0.875rem', fontWeight: 600 }}>
                  ✓ {alt.alternative}
                </p>
              </div>

              {/* Metrics */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem', fontSize: '0.78rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--color-text-muted)' }}>CO₂ saved/yr</span>
                  <span style={{ color: 'var(--color-emerald)', fontWeight: 700 }}>
                    {alt.co2SavedKgPerYear.toLocaleString()} kg
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--color-text-muted)' }}>PM₂.₅ reduction</span>
                  <span style={{ color: 'var(--color-cyan)', fontWeight: 700 }}>
                    −{alt.pm25ReductionUgM3} µg/m³
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--color-text-muted)' }}>Money saved/yr</span>
                  <span style={{ color: 'var(--color-amber)', fontWeight: 700 }}>
                    ₹{alt.moneySavedInrPerYear.toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Adoption Difficulty */}
              <div style={{ marginTop: '0.75rem' }}>
                <p style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)', marginBottom: '0.25rem' }}>
                  Adoption difficulty
                </p>
                <div className="difficulty-dots" role="img" aria-label={`Difficulty: ${alt.adoptionDifficulty} out of 5`}>
                  {[1, 2, 3, 4, 5].map((dot) => (
                    <div
                      key={dot}
                      className={`difficulty-dot ${dot <= alt.adoptionDifficulty ? 'difficulty-dot--filled' : ''}`}
                    />
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </article>
  );
}

const SustainableAlternativesPanel = memo(SustainableAlternativesPanelComponent);
export default SustainableAlternativesPanel;
