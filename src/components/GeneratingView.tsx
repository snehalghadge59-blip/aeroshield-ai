/**
 * @fileoverview GeneratingView component for AeroShield AI.
 *
 * Displays the loading/generating state while Gemini synthesizes the
 * defense blueprint. Implements full ARIA busy/live region semantics
 * so assistive technology announces the loading state correctly.
 *
 * @module components/GeneratingView
 */

import type { ReactNode } from 'react';

/**
 * Props for the GeneratingView component.
 */
export interface GeneratingViewProps {
  /** The city/location name being analysed, displayed in the loading message. */
  readonly location: string;
}

/**
 * Full-screen loading view shown while Gemini processes the defense blueprint.
 *
 * Uses `role="status"` and `aria-live="polite"` so screen readers announce
 * the transition into this view without interrupting other ongoing speech.
 * `aria-busy="true"` signals to AT that content is still loading.
 *
 * @param props - Component props.
 * @param props.location - City/region name displayed in the subtitle.
 * @returns A full-screen animated loading indicator ReactNode.
 * @example
 * <GeneratingView location="Delhi-NCR, India" />
 */
export default function GeneratingView({ location }: GeneratingViewProps): ReactNode {
  return (
    <main
      id="main-content"
      aria-label="Generating defense blueprint"
      role="status"
      aria-live="polite"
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
          <strong style={{ color: 'var(--color-text-primary)' }}>{location}</strong>
        </p>
      </div>
    </main>
  );
}
