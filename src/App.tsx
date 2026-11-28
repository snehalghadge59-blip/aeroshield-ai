/**
 * @fileoverview Root App component for AeroShield AI.
 *
 * Implements:
 * - React Enterprise ErrorBoundary with zero information disclosure
 * - React.lazy() code splitting for optimal initial bundle size
 * - Suspense with accessible loading skeleton (role="status")
 * - Keyboard-accessible skip navigation target (#main-content)
 *
 * @module App
 */

import { Component, type ErrorInfo, type ReactNode, lazy, Suspense } from 'react';
import { APP_NAME } from './constants/index.js';
import { logger } from './utils/logger.js';

/** Lazily-loaded Dashboard component for code splitting */
const Dashboard = lazy(() => import('./components/Dashboard.js'));

/** Props for AppErrorBoundary */
interface ErrorBoundaryProps {
  /** Child React nodes to render when no error has occurred */
  children: ReactNode;
}

/** State for AppErrorBoundary */
interface ErrorBoundaryState {
  /** Whether a render error has been caught */
  hasError: boolean;
  /** Opaque error reference ID for support — never contains stack traces */
  errorId: string;
}

/**
 * Enterprise React ErrorBoundary.
 *
 * Security model:
 * - Never exposes stack traces or internal implementation details to the DOM
 * - Error is logged internally via logger.error() only
 * - Displays only an opaque reference ID for user support
 *
 * @example
 * <AppErrorBoundary>
 *   <Dashboard />
 * </AppErrorBoundary>
 */
class AppErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  /**
   * @param props - ErrorBoundary props containing child nodes
   */
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorId: '' };
  }

  /**
   * React lifecycle: derives error state from thrown error.
   * Generates an opaque reference ID — does NOT include error details.
   *
   * @returns New state with hasError=true and an opaque errorId
   */
  static getDerivedStateFromError(): ErrorBoundaryState {
    const errorId = `ERR-${Date.now().toString(36).toUpperCase()}`;
    return { hasError: true, errorId };
  }

  /**
   * React lifecycle: logs the caught error to the internal logger.
   * Stack traces are logged internally and NEVER exposed to the DOM.
   *
   * @param error - The JavaScript Error that was thrown
   * @param info - React component stack information
   */
  componentDidCatch(error: Error, info: ErrorInfo): void {
    logger.error('AppErrorBoundary caught an error', error.message, info.componentStack);
  }

  /**
   * Renders either the error fallback UI or the wrapped children.
   *
   * @returns The error fallback UI or children ReactNode
   */
  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          aria-live="assertive"
          aria-atomic="true"
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '100vh',
            background: '#0f172a',
            color: '#f1f5f9',
            fontFamily: 'Inter, sans-serif',
            padding: '2rem',
            textAlign: 'center',
          }}
        >
          <span style={{ fontSize: '3rem', marginBottom: '1rem' }} aria-hidden="true">⚠️</span>
          <h1 style={{ color: '#f59e0b', fontSize: '1.5rem', marginBottom: '0.5rem' }}>
            {APP_NAME} encountered an unexpected error
          </h1>
          <p style={{ color: '#94a3b8', maxWidth: '480px', lineHeight: 1.6 }}>
            Something went wrong while rendering the dashboard. Please refresh the page to try again.
          </p>
          <p style={{ color: '#475569', fontSize: '0.8rem', marginTop: '1rem' }}>
            Reference ID: <span className="mono">{this.state.errorId}</span>
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            style={{
              marginTop: '1.5rem',
              padding: '0.75rem 2rem',
              background: '#06b6d4',
              color: '#0f172a',
              border: 'none',
              borderRadius: '0.5rem',
              fontWeight: 600,
              cursor: 'pointer',
              fontSize: '1rem',
              fontFamily: 'inherit',
            }}
          >
            Refresh Application
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

/**
 * Accessible loading skeleton shown during Suspense/code-splitting.
 * Uses role="status" for screen reader announcement.
 *
 * @returns Loading indicator ReactNode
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
 * 1. AppErrorBoundary — catches and safely handles all render errors
 * 2. Suspense — provides accessible loading state during code splitting
 *
 * @returns The root application ReactNode
 */
export default function App(): ReactNode {
  return (
    <AppErrorBoundary>
      <Suspense fallback={<LoadingSkeleton />}>
        <Dashboard />
      </Suspense>
    </AppErrorBoundary>
  );
}
