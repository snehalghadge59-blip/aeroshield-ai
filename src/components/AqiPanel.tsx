/**
 * @fileoverview AQI display panel component for AeroShield AI.
 * Displays calculated AQI, health category badge, concentration, and scale visualization.
 * Wrapped in React.memo for high-efficiency rendering.
 *
 * @module components/AqiPanel
 */

import { memo, type ReactNode } from 'react';
import type { AqiResult } from '../types/index.js';
import { POLLUTANT_LABELS } from '../constants/index.js';

interface AqiPanelProps {
  /** The calculated AQI result including index, category, color, pollutant, and concentration. */
  readonly aqiResult: AqiResult;
}

/**
 * Renders the AQI gauge with category, color, and primary pollutant info.
 *
 * @param props - Component props containing the AQI calculation result.
 * @returns ReactNode representing the AQI gauge panel.
 */
function AqiPanelComponent({ aqiResult }: AqiPanelProps): ReactNode {
  const isHazardous = aqiResult.aqi >= 301;

  return (
    <article className="card" aria-label={`Air Quality Index: ${aqiResult.aqi} — ${aqiResult.category}`}>
      <h2 className="section-heading">
        💨 Current Air Quality Index
      </h2>

      <div className="aqi-gauge" style={{ padding: '1.5rem 0' }}>
        <div
          className="aqi-gauge__number"
          style={{
            color: aqiResult.color,
            textShadow: `0 0 40px ${aqiResult.color}60`,
          }}
        >
          {aqiResult.aqi}
        </div>

        <div
          className="badge"
          style={{ background: `${aqiResult.color}25`, color: aqiResult.color }}
          aria-label={`Category: ${aqiResult.category}`}
        >
          {aqiResult.category}
        </div>

        {isHazardous && (
          <div
            role="alert"
            style={{
              background: 'rgba(220, 38, 38, 0.15)',
              border: '1px solid rgba(220, 38, 38, 0.3)',
              borderRadius: 'var(--radius-md)',
              padding: '0.5rem 1rem',
              color: '#fca5a5',
              fontSize: '0.8rem',
              fontWeight: 600,
              textAlign: 'center',
            }}
          >
            ⚠️ HAZARDOUS — Health Emergency. Avoid all outdoor activity.
          </div>
        )}
      </div>

      <div
        style={{
          borderTop: '1px solid rgba(148, 163, 184, 0.1)',
          paddingTop: '1rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.5rem',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
          <span style={{ color: 'var(--color-text-muted)' }}>Primary Pollutant</span>
          <span style={{ color: 'var(--color-text-primary)', fontWeight: 600 }}>
            {POLLUTANT_LABELS[aqiResult.pollutant]}
          </span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
          <span style={{ color: 'var(--color-text-muted)' }}>Concentration</span>
          <span className="mono" style={{ color: aqiResult.color, fontWeight: 600 }}>
            {aqiResult.concentration} µg/m³
          </span>
        </div>
      </div>

      {/* AQI Scale Bar */}
      <div style={{ marginTop: '1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--color-text-muted)', marginBottom: '0.25rem' }}>
          <span>0</span>
          <span>100</span>
          <span>200</span>
          <span>300</span>
          <span>500</span>
        </div>
        <div
          style={{
            height: '8px',
            borderRadius: '999px',
            background: 'linear-gradient(to right, #22c55e 0%, #eab308 20%, #f97316 30%, #ef4444 40%, #a855f7 60%, #7f1d1d 100%)',
            position: 'relative',
          }}
          role="progressbar"
          aria-label={`AQI scale: current value ${aqiResult.aqi} out of 500 — ${aqiResult.category}`}
          aria-valuenow={aqiResult.aqi}
          aria-valuemin={0}
          aria-valuemax={500}
        >
          <div
            style={{
              position: 'absolute',
              left: `${Math.min((aqiResult.aqi / 500) * 100, 100)}%`,
              top: '-4px',
              width: '16px',
              height: '16px',
              background: 'white',
              border: `2px solid ${aqiResult.color}`,
              borderRadius: '50%',
              transform: 'translateX(-50%)',
            }}
            aria-hidden="true"
          />
        </div>
      </div>
    </article>
  );
}

const AqiPanel = memo(AqiPanelComponent);
export default AqiPanel;
