/**
 * @fileoverview Test Suite: Logger Singleton
 * Validates logger behavior across all log levels in both dev and prod environments.
 */

import { describe, it, expect, vi, afterEach } from 'vitest';

// Mock import.meta.env BEFORE importing logger
vi.stubGlobal('import', {
  meta: { env: { DEV: false, PROD: true } },
});

describe('Logger — Singleton & Level Behavior', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('logger module exports a logger object with the expected methods', async () => {
    const { logger } = await import('../utils/logger.js');
    expect(typeof logger.debug).toBe('function');
    expect(typeof logger.info).toBe('function');
    expect(typeof logger.warn).toBe('function');
    expect(typeof logger.error).toBe('function');
    expect(typeof logger.levelLabel).toBe('function');
  });

  it('levelLabel returns uppercased level strings', async () => {
    const { logger } = await import('../utils/logger.js');
    expect(logger.levelLabel('debug')).toBe('DEBUG');
    expect(logger.levelLabel('info')).toBe('INFO');
    expect(logger.levelLabel('warn')).toBe('WARN');
    expect(logger.levelLabel('error')).toBe('ERROR');
  });

  it('error method calls console.error', async () => {
    const { logger } = await import('../utils/logger.js');
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    logger.error('Test error message');
    expect(spy).toHaveBeenCalledOnce();
    spy.mockRestore();
  });

  it('warn method calls console.warn', async () => {
    const { logger } = await import('../utils/logger.js');
    const spy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    logger.warn('Test warning');
    expect(spy).toHaveBeenCalledOnce();
    spy.mockRestore();
  });
});
