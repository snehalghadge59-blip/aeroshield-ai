/**
 * @fileoverview ErrorBoundary component for AeroShield AI.
 *
 * React error boundaries must be class components (as of React 18).
 * This boundary catches render-time JavaScript errors in its child tree,
 * logs them, and renders a user-friendly fallback UI rather than a blank
 * or broken page.
 *
 * Place this near the top of the component tree (e.g. wrapping `<Dashboard>`
 * in `App.tsx`) so that any unexpected runtime error is gracefully handled.
 *
 * @module components/ErrorBoundary
 * @see {@link https://react.dev/reference/react/Component#catching-rendering-errors-with-an-error-boundary React Error Boundaries}
 */

import { Component, type ErrorInfo, type ReactNode } from 'react';
import { logger } from '../utils/logger.js';

/**
 * Props accepted by ErrorBoundary.
 */
export interface ErrorBoundaryProps {
  /** Child tree to render; errors inside are caught. */
  readonly children: ReactNode;
  /**
   * Optional custom fallback UI. When omitted, a default recovery card is shown.
   * @param error - The error that was caught.
   * @param reset - Callback that resets the boundary so the child tree re-mounts.
   */
  readonly fallback?: (error: Error, reset: () => void) => ReactNode;
}

/** Internal state shape for ErrorBoundary. */
interface ErrorBoundaryState {
  /** Whether an error has been caught. */
  readonly hasError: boolean;
  /** The caught error, or null when no error has occurred. */
  readonly error: Error | null;
}

/**
 * React error boundary that catches render-time errors in its child subtree.
 *
 * @example
 * // Wrap the root component so the whole app is protected:
 * <ErrorBoundary>
 *   <Dashboard />
 * </ErrorBoundary>
 *
 * @example
 * // Provide a custom fallback:
 * <ErrorBoundary fallback={(err, reset) => <button onClick={reset}>Retry: {err.message}</button>}>
 *   <RiskyComponent />
 * </ErrorBoundary>
 */
export default class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
    this.handleReset = this.handleReset.bind(this);
  }

  /**
   * React lifecycle: derive state from a caught error.
   * Called synchronously after an error is thrown during rendering.
   *
   * @param error - The error that was caught.
   * @returns Partial state update marking the boundary as errored.
   */
  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  /**
   * React lifecycle: side-effect handler after catching an error.
   * Logs the error and component stack for diagnostics.
   *
   * @param error - The error that was caught.
   * @param info - React-provided component stack information.
   */
  override componentDidCatch(error: Error, info: ErrorInfo): void {
    logger.error('ErrorBoundary caught a render error', {
      message: error.message,
      componentStack: info.componentStack ?? 'unavailable',
    });
  }

  /**
   * Resets the error boundary so the child tree can re-mount.
   * Bind this to a "Try again" button in the fallback UI.
   */
  handleReset(): void {
    this.setState({ hasError: false, error: null });
  }

  override render(): ReactNode {
    const { hasError, error } = this.state;
    const { children, fallback } = this.props;

    if (!hasError || !error) {
      return children;
    }

    if (fallback) {
      return fallback(error, this.handleReset);
    }

    // Default fallback UI
    return (
      <main
        id="main-content"
        role="alert"
        aria-live="assertive"
        aria-atomic="true"
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '100vh',
          gap: '1.5rem',
          padding: '2rem',
          background: 'var(--color-bg-primary)',
          textAlign: 'center',
        }}
      >
        <span style={{ fontSize: '3rem' }} aria-hidden="true">⚠️</span>
        <h1 style={{ color: 'var(--color-rose)', fontSize: '1.5rem' }}>
          Something went wrong
        </h1>
        <p style={{ color: 'var(--color-text-muted)', maxWidth: '480px', lineHeight: 1.6 }}>
          AeroShield AI encountered an unexpected error. Your API key and session data are safe.
        </p>
        <code
          style={{
            display: 'block',
            padding: '0.75rem 1rem',
            background: 'var(--color-bg-card)',
            borderRadius: '0.5rem',
            fontSize: '0.8rem',
            color: 'var(--color-text-muted)',
            maxWidth: '480px',
            wordBreak: 'break-word',
          }}
          aria-label="Error message"
        >
          {error.message}
        </code>
        <button
          type="button"
          className="btn btn-primary"
          onClick={this.handleReset}
          aria-label="Try again — reload the application"
        >
          Try Again
        </button>
      </main>
    );
  }
}
