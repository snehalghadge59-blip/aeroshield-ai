/**
 * @fileoverview Test Suite: XSS Sanitization & Input Validation
 * Stress-tests all sanitizer functions with real-world XSS payloads,
 * prototype pollution attempts, and edge cases.
 */

import { describe, it, expect } from 'vitest';
import {
  sanitizeInput,
  validateNumber,
  sanitizeLocation,
} from '../utils/sanitizer.js';

// ─── sanitizeInput Tests ───────────────────────────────────────────────────

describe('sanitizeInput — XSS Defense & Input Sanitization', () => {
  it('passes clean text through unchanged (modulo HTML entity escaping)', () => {
    const result = sanitizeInput('Delhi-NCR, India');
    expect(result).toContain('Delhi');
  });

  it('removes script tags', () => {
    const result = sanitizeInput('<script>alert("xss")</script>hello');
    expect(result).not.toContain('<script>');
    expect(result).not.toContain('alert(');
  });

  it('escapes < and > characters', () => {
    const result = sanitizeInput('<img src=x onerror=alert(1)>');
    expect(result).not.toContain('<img');
    expect(result).toContain('&lt;');
  });

  it('escapes double quotes', () => {
    const result = sanitizeInput('"injection"');
    expect(result).toContain('&quot;');
  });

  it('escapes single quotes', () => {
    const result = sanitizeInput("it's a test");
    expect(result).toContain('&#x27;');
  });

  it('removes __proto__ prototype pollution attempts', () => {
    const result = sanitizeInput('{"__proto__": {"polluted": true}}');
    expect(result).not.toContain('__proto__');
  });

  it('removes constructor pollution attempts', () => {
    const result = sanitizeInput('{"constructor": {"prototype": {}}}');
    expect(result).not.toContain('constructor');
  });

  it('removes null bytes', () => {
    const result = sanitizeInput('hello\0world');
    expect(result).not.toContain('\0');
  });

  it('truncates to MAX_INPUT_LENGTH (2000 chars)', () => {
    const longInput = 'a'.repeat(5000);
    const result = sanitizeInput(longInput);
    expect(result.length).toBeLessThanOrEqual(2000);
  });

  it('returns empty string for non-string inputs', () => {
    expect(sanitizeInput(null)).toBe('');
    expect(sanitizeInput(undefined)).toBe('');
    expect(sanitizeInput(123)).toBe('');
    expect(sanitizeInput({})).toBe('');
    expect(sanitizeInput([])).toBe('');
  });

  it('returns empty string for empty string input', () => {
    expect(sanitizeInput('')).toBe('');
  });

  it('handles SVG-based XSS vectors', () => {
    const result = sanitizeInput('<svg onload=alert(1)>');
    expect(result).not.toContain('<svg');
  });

  it('handles javascript: protocol injection', () => {
    const result = sanitizeInput('javascript:alert(1)');
    // The 'javascript:' stays but is harmless as text, not an href
    expect(result).not.toContain('<');
    expect(result).not.toContain('>');
  });

  it('handles iframe injection', () => {
    const result = sanitizeInput('<iframe src="evil.com"></iframe>');
    expect(result).not.toContain('<iframe');
  });
});

// ─── validateNumber Tests ─────────────────────────────────────────────────

describe('validateNumber — Numeric Bounds Validation', () => {
  it('returns valid number within range', () => {
    expect(validateNumber(100, 0, 500, 0)).toBe(100);
  });

  it('returns fallback for NaN', () => {
    expect(validateNumber(NaN, 0, 500, -1)).toBe(-1);
  });

  it('returns fallback for Infinity', () => {
    expect(validateNumber(Infinity, 0, 500, -1)).toBe(-1);
  });

  it('returns fallback for -Infinity', () => {
    expect(validateNumber(-Infinity, 0, 500, -1)).toBe(-1);
  });

  it('returns fallback for value below min', () => {
    expect(validateNumber(-5, 0, 500, 0)).toBe(0);
  });

  it('returns fallback for value above max', () => {
    expect(validateNumber(600, 0, 500, 500)).toBe(500);
  });

  it('returns fallback for non-number input', () => {
    expect(validateNumber('100', 0, 500, 0)).toBe(0);
    expect(validateNumber(null, 0, 500, 0)).toBe(0);
  });

  it('accepts boundary values (min and max inclusive)', () => {
    expect(validateNumber(0, 0, 500, -1)).toBe(0);
    expect(validateNumber(500, 0, 500, -1)).toBe(500);
  });
});

// ─── sanitizeLocation Tests ───────────────────────────────────────────────

describe('sanitizeLocation — Location String Sanitization', () => {
  it('passes clean city names through', () => {
    const result = sanitizeLocation('Delhi-NCR, India');
    expect(result).toContain('Delhi');
    expect(result).toContain('India');
  });

  it('removes HTML tags from location', () => {
    const result = sanitizeLocation('<script>Delhi</script>');
    expect(result).not.toContain('<');
    expect(result).not.toContain('>');
  });

  it('allows hyphens and commas in location names', () => {
    const result = sanitizeLocation('Salt Lake City, Utah');
    expect(result).toContain(',');
  });

  it('truncates to 100 characters', () => {
    const longLocation = 'A'.repeat(200);
    expect(sanitizeLocation(longLocation).length).toBeLessThanOrEqual(100);
  });

  it('returns empty string for non-string input', () => {
    expect(sanitizeLocation(null)).toBe('');
    expect(sanitizeLocation(undefined)).toBe('');
    expect(sanitizeLocation(42)).toBe('');
  });

  it('removes special characters not typical in city names', () => {
    const result = sanitizeLocation('Delhi!@#$%^&*()');
    expect(result).not.toContain('!');
    expect(result).not.toContain('@');
    expect(result).not.toContain('#');
  });
});
