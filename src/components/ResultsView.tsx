/**
 * @fileoverview ResultsView component for AeroShield AI.
 *
 * Renders the full defense blueprint dashboard after Gemini has generated
 * the analysis. Displays all 7 panels in a responsive grid layout with
 * semantic landmarks and proper heading hierarchy.
 *
 * Separated from Dashboard.tsx to enforce single-responsibility principle:
 * Dashboard manages state machine; ResultsView only renders blueprint data.
 *
 * @module components/ResultsView
 */

import { type ReactNode, type RefObject } from 'react';
import { MapPin, Download } from 'lucide-react';
import { APP_NAME } from '../constants/index.js';
import AqiPanel from './AqiPanel.js';
import HealthMetricsPanel from './HealthMetricsPanel.js';
import SafeWindowsPanel from './SafeWindowsPanel.js';
import CorsiRosenthalPanel from './CorsiRosenthalPanel.js';
import ActionPlanPanel from './ActionPlanPanel.js';
import SustainableAlternativesPanel from './SustainableAlternativesPanel.js';
import ImpactSimulator from './ImpactSimulator.js';
import type { DefenseBlueprint } from '../types/index.js';

/**
 * Props accepted by ResultsView.
 */
export interface ResultsViewProps {
  /** The fully generated defense blueprint to display. */
  readonly blueprint: DefenseBlueprint;
  /** Location name shown in the header. */
  readonly location: string;
  /** Called when user clicks "New Plan" to reset state. */
  readonly onReset: () => void;
  /** Called when user clicks "Calendar .ics" to download safe windows. */
  readonly onCalendarDownload: () => void;
  /**
   * Optional ref for the `<main>` element.
   * When provided, focus is programmatically moved here on mount (view transition).
   * @see useFocusReset
   */
  readonly mainRef?: RefObject<HTMLElement | null>;
}

/**
 * Full defense blueprint results dashboard.
 *
 * Renders sticky results header + 7 data panels in a responsive grid:
 * AQI, Health Metrics, Safe Windows, Corsi-Rosenthal, Indoor Plan,
 * Low-Emission Routine, Sustainable Alternatives, Community Actions,
 * and Interactive Impact Simulator.
 *
 * @param props - ResultsViewProps.
 * @returns The complete results dashboard ReactNode.
 * @example
 * <ResultsView
 *   blueprint={blueprint}
 *   location="Delhi-NCR"
 *   onReset={handleReset}
 *   onCalendarDownload={handleCalendarDownload}
 *   mainRef={mainRef}
 * />
 */
export default function ResultsView({
  blueprint,
  location,
  onReset,
  onCalendarDownload,
  mainRef,
}: ResultsViewProps): ReactNode {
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
                <span>{location}</span>
              </p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onCalendarDownload}
              aria-label="Download safe exposure windows as .ics calendar file"
            >
              <Download size={14} aria-hidden="true" />
              <span>Calendar .ics</span>
            </button>
            <button type="button" className="btn btn-ghost" onClick={onReset}>
              ← New Plan
            </button>
          </div>
        </div>
      </header>

      {/* Main Results Grid */}
      <main
        ref={mainRef}
        id="main-content"
        aria-label="AeroShield Defense Blueprint Dashboard"
        tabIndex={-1}
        style={{ padding: '1.5rem 0 3rem', outline: 'none' }}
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
