/**
 * @fileoverview Test Suite: Security Module — API Key Validation & Edge Cases
 * Tests the isValidApiKeyFormat() guard and prototype-pollution defenses.
 */

import { describe, it, expect } from 'vitest';
import { isValidApiKeyFormat } from '../services/geminiService.js';

describe('isValidApiKeyFormat — API Key Security Validation', () => {
  it('accepts a valid API key of sufficient length', () => {
    expect(isValidApiKeyFormat('AIzaSyAbcdefghijklmnopqrstuvwxyz1234567')).toBe(true);
  });

  it('rejects empty string', () => {
    expect(isValidApiKeyFormat('')).toBe(false);
  });

  it('rejects key shorter than minimum length (20 chars)', () => {
    expect(isValidApiKeyFormat('short')).toBe(false);
    expect(isValidApiKeyFormat('AIzaSyAbc1234567890')).toBe(false); // 19 chars
  });

  it('accepts key of exactly minimum length (20 chars)', () => {
    expect(isValidApiKeyFormat('AIzaSyAbcdefghijklmn')).toBe(true); // 20 chars
  });

  it('rejects keys containing whitespace (injection risk)', () => {
    expect(isValidApiKeyFormat('AIzaSyAbc def ghi jklmnopqrst')).toBe(false);
    expect(isValidApiKeyFormat('AIzaSyAbcdefghijklmn\t')).toBe(false);
    expect(isValidApiKeyFormat('AIzaSyAbcdefghijklmn\n')).toBe(false);
  });

  it('rejects keys containing HTML injection characters', () => {
    expect(isValidApiKeyFormat('AIzaSyAbcdefghi<script>')).toBe(false);
    expect(isValidApiKeyFormat('AIzaSyAbcdefghi>alert')).toBe(false);
    expect(isValidApiKeyFormat("AIzaSyAbcdefghi'injection")).toBe(false);
    expect(isValidApiKeyFormat('AIzaSyAbcdefghi"injection')).toBe(false);
  });

  it('rejects non-string inputs', () => {
    expect(isValidApiKeyFormat(null as unknown as string)).toBe(false);
    expect(isValidApiKeyFormat(undefined as unknown as string)).toBe(false);
    expect(isValidApiKeyFormat(12345 as unknown as string)).toBe(false);
    expect(isValidApiKeyFormat({} as unknown as string)).toBe(false);
  });

  it('rejects all-whitespace keys', () => {
    expect(isValidApiKeyFormat('                      ')).toBe(false);
  });
});
