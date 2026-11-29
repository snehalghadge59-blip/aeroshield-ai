/**
 * @fileoverview Corsi-Rosenthal DIY Air Purifier build guide panel.
 * Displays CADR metrics, bill of materials, cost comparison, and assembly steps.
 * Wrapped in React.memo for high-efficiency rendering.
 *
 * @module components/CorsiRosenthalPanel
 */

import { memo, type ReactNode } from 'react';
import type { CorsiRosenthalSpec } from '../types/index.js';

interface CorsiRosenthalPanelProps {
  /** Engineered Corsi-Rosenthal DIY build specifications. */
  readonly spec: CorsiRosenthalSpec;
}

/**
 * Renders the Corsi-Rosenthal DIY purifier build guide with CADR specs and step-by-step instructions.
 *
 * @param props - Component props containing the Corsi-Rosenthal specifications.
 * @returns ReactNode representing the DIY Corsi-Rosenthal build guide panel.
 */
function CorsiRosenthalPanelComponent({ spec }: CorsiRosenthalPanelProps): ReactNode {
  return (
    <article className="card" aria-label="DIY Corsi-Rosenthal air purifier build guide">
      <h2 className="section-heading">🔧 DIY Corsi-Rosenthal Air Purifier</h2>
      <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginBottom: '1rem' }}>
        MERV-13 box fan build — {spec.savingsPercent}% cheaper than commercial HEPA units.
        Invented by Richard Corsi &amp; Jim Rosenthal. Validated by multiple peer-reviewed studies.
      </p>

      {/* Stats Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem', marginBottom: '1rem' }}>
        <div style={{ textAlign: 'center', background: 'rgba(6, 182, 212, 0.08)', borderRadius: 'var(--radius-md)', padding: '0.75rem' }}>
          <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--color-cyan)' }}>{spec.cadrM3PerHour}</div>
          <div style={{ fontSize: '0.65rem', color: 'var(--color-text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>CADR m³/hr</div>
        </div>
        <div style={{ textAlign: 'center', background: 'rgba(16, 185, 129, 0.08)', borderRadius: 'var(--radius-md)', padding: '0.75rem' }}>
          <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--color-emerald)' }}>₹{spec.estimatedCostInr.toLocaleString()}</div>
          <div style={{ fontSize: '0.65rem', color: 'var(--color-text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>DIY Cost</div>
        </div>
        <div style={{ textAlign: 'center', background: 'rgba(245, 158, 11, 0.08)', borderRadius: 'var(--radius-md)', padding: '0.75rem' }}>
          <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--color-amber)' }}>{spec.savingsPercent}%</div>
          <div style={{ fontSize: '0.65rem', color: 'var(--color-text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>Savings</div>
        </div>
      </div>

      {/* Specs */}
      <div style={{ background: 'rgba(15, 23, 42, 0.5)', borderRadius: 'var(--radius-md)', padding: '0.75rem', marginBottom: '1rem', fontSize: '0.8rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.375rem' }}>
          <div style={{ color: 'var(--color-text-muted)' }}>Filters required:</div>
          <div style={{ color: 'var(--color-text-primary)', fontWeight: 600 }}>{spec.filterCount}× MERV-13 {spec.filterSizeInches}"</div>
          <div style={{ color: 'var(--color-text-muted)' }}>Fan size:</div>
          <div style={{ color: 'var(--color-text-primary)', fontWeight: 600 }}>{spec.fanDiameterInches}" box fan</div>
          <div style={{ color: 'var(--color-text-muted)' }}>Room coverage:</div>
          <div style={{ color: 'var(--color-text-primary)', fontWeight: 600 }}>Up to {spec.roomAreaSqM} m²</div>
        </div>
      </div>

      {/* Build Steps */}
      <details>
        <summary
          style={{
            cursor: 'pointer',
            color: 'var(--color-cyan)',
            fontWeight: 600,
            fontSize: '0.85rem',
            userSelect: 'none',
            marginBottom: '0.75rem',
            listStyle: 'none',
          }}
        >
          📋 View Step-by-Step Build Instructions ({spec.buildSteps.length} steps)
        </summary>
        <ol style={{ paddingLeft: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {spec.buildSteps.map((step, idx) => (
            <li
              key={idx}
              className="checklist-item"
              style={{ fontSize: '0.8rem', borderBottom: '1px solid rgba(148,163,184,0.06)', paddingBottom: '0.5rem' }}
            >
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </details>
    </article>
  );
}

const CorsiRosenthalPanel = memo(CorsiRosenthalPanelComponent);
export default CorsiRosenthalPanel;
