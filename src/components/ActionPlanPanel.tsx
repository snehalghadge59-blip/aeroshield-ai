/**
 * @fileoverview Generic action plan panel (indoor IAQ, routine, community).
 * Displays sequenced steps with distinctive accent colors and numbered badges.
 * Wrapped in React.memo for high-efficiency rendering.
 *
 * @module components/ActionPlanPanel
 */

import { memo, type ReactNode } from 'react';

interface ActionPlanPanelProps {
  /** The title of the action plan panel. */
  readonly title: string;
  /** Sequenced action items to display. */
  readonly items: readonly string[];
  /** Theme accent color for headings, borders, and step markers. */
  readonly accentColor: string;
}

/**
 * Generic checklist panel for indoor actions, daily routines, and community plans.
 *
 * @param props - Component props containing title, items list, and accent color.
 * @returns ReactNode representing the checklist panel.
 */
function ActionPlanPanelComponent({ title, items, accentColor }: ActionPlanPanelProps): ReactNode {
  return (
    <article
      className="card"
      aria-label={title}
      style={{ borderTop: `3px solid ${accentColor}` }}
    >
      <h2
        style={{
          fontSize: '0.875rem',
          fontWeight: 700,
          color: accentColor,
          marginBottom: '1rem',
          textTransform: 'uppercase',
          letterSpacing: '0.08em',
        }}
      >
        {title}
      </h2>

      {items.length === 0 ? (
        <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>
          No items generated. Try again with more details.
        </p>
      ) : (
        <ol style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column' }}>
          {items.map((item, idx) => (
            <li key={idx} className="checklist-item">
              <span
                style={{
                  color: accentColor,
                  fontWeight: 700,
                  fontSize: '0.75rem',
                  flexShrink: 0,
                  width: '1.25rem',
                  textAlign: 'center',
                  marginTop: '0.1rem',
                }}
                aria-hidden="true"
              >
                {idx + 1}
              </span>
              <span style={{ fontSize: '0.875rem', lineHeight: 1.6 }}>{item}</span>
            </li>
          ))}
        </ol>
      )}
    </article>
  );
}

const ActionPlanPanel = memo(ActionPlanPanelComponent);
export default ActionPlanPanel;
