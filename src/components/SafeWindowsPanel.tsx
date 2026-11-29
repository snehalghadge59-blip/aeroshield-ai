/**
 * @fileoverview Safe Activity Windows panel — thermal inversion analysis.
 * Analyzes diurnal winter thermal inversions to identify safest ventilation & activity hours.
 * Wrapped in React.memo for high-efficiency rendering.
 *
 * @module components/SafeWindowsPanel
 */

import { memo, type ReactNode } from 'react';
import type { SafeActivityWindow } from '../types/index.js';

interface SafeWindowsPanelProps {
  /** Chronological list of diurnal activity and ventilation windows. */
  readonly windows: readonly SafeActivityWindow[];
}

/**
 * Renders safe vs dangerous outdoor activity windows based on winter inversion patterns.
 *
 * @param props - Component props containing the list of activity windows.
 * @returns ReactNode representing the diurnal thermal inversion activity windows panel.
 */
function SafeWindowsPanelComponent({ windows }: SafeWindowsPanelProps): ReactNode {
  return (
    <article className="card" aria-label="Safe outdoor activity windows">
      <h2 className="section-heading">🕐 Diurnal Inversion Activity Windows</h2>
      <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginBottom: '1rem' }}>
        Winter thermal inversions trap pollutants at ground level during night and morning.
        Solar heating (12:00–15:00) briefly disperses the inversion layer.
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {windows.map((window, idx) => {
          const isDanger = window.activityType.startsWith('AVOID');
          const color = isDanger ? '#dc2626' : '#10b981';
          const bg = isDanger ? 'rgba(220, 38, 38, 0.08)' : 'rgba(16, 185, 129, 0.08)';
          const icon = isDanger ? '🚫' : '✅';

          const startLabel = `${String(window.startHour).padStart(2, '0')}:00`;
          const endLabel = `${String(window.endHour).padStart(2, '0')}:00`;

          return (
            <div
              key={idx}
              style={{
                background: bg,
                border: `1px solid ${color}30`,
                borderLeft: `4px solid ${color}`,
                borderRadius: 'var(--radius-md)',
                padding: '0.875rem',
              }}
              role={isDanger ? 'alert' : 'note'}
              aria-label={`${isDanger ? 'Danger' : 'Safe'} window: ${startLabel} to ${endLabel}`}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.375rem' }}>
                <span style={{ fontWeight: 700, color, fontSize: '0.875rem' }}>
                  {icon} {startLabel} – {endLabel}
                </span>
                <span
                  className="badge"
                  style={{
                    background: `${color}20`,
                    color,
                    fontSize: '0.65rem',
                  }}
                >
                  {window.relativeAqiReduction}
                </span>
              </div>
              <p style={{ color: 'var(--color-text-primary)', fontSize: '0.85rem', fontWeight: 500, marginBottom: '0.25rem' }}>
                {window.activityType}
              </p>
              <p style={{ color: 'var(--color-text-muted)', fontSize: '0.78rem', lineHeight: 1.5 }}>
                {window.notes}
              </p>
            </div>
          );
        })}
      </div>
    </article>
  );
}

const SafeWindowsPanel = memo(SafeWindowsPanelComponent);
export default SafeWindowsPanel;
