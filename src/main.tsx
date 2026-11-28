/**
 * @fileoverview React application entry point for AeroShield AI.
 * Includes performance performance.mark diagnostics and offline resilience registration.
 */

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/global.css';
import App from './App.js';

if (typeof performance !== 'undefined' && performance.mark) {
  performance.mark('aeroshield-boot-start');
}

// Register service worker for offline resilience during smog connectivity drops
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Graceful offline fallback
    });
  });
}

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('Root element #root not found in DOM. Cannot mount AeroShield AI.');
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

if (typeof performance !== 'undefined' && performance.mark && performance.measure) {
  performance.mark('aeroshield-boot-end');
  performance.measure('aeroshield-boot-duration', 'aeroshield-boot-start', 'aeroshield-boot-end');
}
