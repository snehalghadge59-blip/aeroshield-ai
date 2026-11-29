/**
 * @fileoverview useFocusReset — custom hook for accessible view transitions.
 *
 * When a React application transitions between logical "pages" (views) without
 * a full page load, assistive technology users lose context because focus
 * remains on the element that triggered the transition. This hook resets focus
 * to the target element (typically `<main id="main-content">`) whenever the
 * supplied dependency changes — matching the behaviour of a real navigation.
 *
 * @module hooks/useFocusReset
 * @see {@link https://www.w3.org/WAI/WCAG21/Techniques/general/G1 WCAG G1 — Skip navigation}
 * @see {@link https://www.w3.org/TR/WCAG21/#focus-order WCAG 2.4.3 Focus Order}
 */

import { useEffect, useRef } from 'react';

/**
 * Resets keyboard focus to the referenced element whenever `trigger` changes.
 *
 * Usage:
 * ```tsx
 * const mainRef = useFocusReset<HTMLElement>(appPhase);
 * return <main ref={mainRef} id="main-content" tabIndex={-1}>…</main>;
 * ```
 *
 * The element receives `tabIndex={-1}` so it is programmatically focusable
 * without appearing in the natural tab order.
 *
 * @template T - HTML element type of the target ref.
 * @param trigger - Value whose change signals a view transition; typically the
 *   current application phase string (e.g. `'landing' | 'generating' | 'results'`).
 * @returns A React ref to attach to the focus-target element.
 */
export function useFocusReset<T extends HTMLElement>(trigger: unknown): React.RefObject<T | null> {
  const ref = useRef<T | null>(null);

  useEffect(() => {
    if (ref.current) {
      // Scroll the element into view before focusing so it is visible
      ref.current.scrollIntoView({ block: 'start', behavior: 'instant' });
      ref.current.focus({ preventScroll: true });
    }
    // Re-run only when the trigger (view phase) changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trigger]);

  return ref;
}
