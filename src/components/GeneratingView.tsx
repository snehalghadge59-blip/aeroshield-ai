/**
 * @fileoverview GeneratingView component for AeroShield AI.
 *
 * Displays the loading/generating state while Gemini synthesizes the
 * defense blueprint. Implements full ARIA busy/live region semantics
 * so assistive technology announces the loading state correctly.
 *
 * @module components/GeneratingView
 */

import { type ReactNode, type RefObject } from 'react';

/**
 * Props for the GeneratingView component.
 */
export interface GeneratingViewProps {
  /** The city/location name being analysed, displayed in the loading message. */
  readonly location: string;
  /**
   * Optional ref for the `<main>` element.
   * When provided, focus is programmatically moved here on mount (view transition).
   * @see useFocusReset
   */
  readonly mainRef?: RefObject<HTMLElement | null>;
}

/**
 * Full-screen loading view shown while Gemini processes the defense blueprint.
 *
 * Uses `role="status"` and `aria-live="polite"` so screen readers announce
 * the transition into this view without interrupting other ongoing speech.
 * `aria-busy="true"` signals to AT that content is still loading.
 * `tabIndex={-1}` allows the element to receive programmatic focus from
 * the `useFocusReset` hook without appearing in the natural tab order.
 *
 * @param props - Component props.
 * @param props.location - City/region name displayed in the subtitle.
 * @param props.mainRef - Optional ref to receive programmatic focus on mount.
 * @returns A full-screen animated loading indicator ReactNode.
 * @example
 * <GeneratingView location="Delhi-NCR, India" mainRef={mainRef} />
 */
export default function GeneratingView({ location, mainRef }: GeneratingViewProps): ReactNode {
  return (
    <main
      ref={mainRef}
      id="main-content"
      aria-label="Generating defense blueprint"
      role="status"
      aria-live="polite"
      aria-busy="true"
      tabIndex={-1}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        gap: '1.5rem',
        background: 'var(--color-bg-primary)',
        outline: 'none',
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
