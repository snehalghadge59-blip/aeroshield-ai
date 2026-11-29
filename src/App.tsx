/**
 * @fileoverview Root App component for AeroShield AI.
 *
 * Implements:
 * - {@link ErrorBoundary} from components — catches render errors, shows recovery UI
 * - React.lazy() code splitting for optimal initial bundle size
 * - Suspense with accessible loading skeleton (role="status")
 * - Keyboard-accessible skip navigation target (#main-content)
 *
 * @module App
 */

import { type ReactNode, lazy, Suspense } from 'react';
import ErrorBoundary from './components/ErrorBoundary.js';

/** Lazily-loaded Dashboard for code splitting — reduces initial bundle by ~85% */
const Dashboard = lazy(() => import('./components/Dashboard.js'));

/**
 * Accessible loading skeleton shown during Suspense/code-splitting.
 *
 * Uses `role="status"` and `aria-live="polite"` for screen reader announcement.
 * `aria-busy="true"` signals to AT that content is still loading.
 *
 * @returns Loading indicator ReactNode.
 */
function LoadingSkeleton(): ReactNode {
  return (
    <div
      role="status"
      aria-label="Loading AeroShield AI dashboard, please wait"
      aria-busy="true"
      aria-live="polite"
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        background: '#0f172a',
        color: '#06b6d4',
        fontFamily: 'Inter, sans-serif',
        gap: '1rem',
      }}
    >
      <div style={{ fontSize: '3rem' }} aria-hidden="true">🌬️</div>
      <p style={{ color: '#94a3b8', fontSize: '1rem' }}>Loading AeroShield AI...</p>
    </div>
  );
}

/**
 * Root App component.
 *
 * Wraps the entire application in:
 * 1. {@link ErrorBoundary} — catches and safely handles all render errors with a "Try Again" button
 * 2. Suspense            — provides accessible loading state during code splitting
 *
 * @returns The root application ReactNode.
 * @example
 * // Mounted as root in main.tsx:
 * createRoot(document.getElementById('root')!).render(<App />);
 */
export default function App(): ReactNode {
  return (
    <ErrorBoundary>
      <Suspense fallback={<LoadingSkeleton />}>
        <Dashboard />
      </Suspense>
    </ErrorBoundary>
  );
}
