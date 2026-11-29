/**
 * @fileoverview Test Suite: Sanitizer — Input Validation & XSS Prevention
 * Covers all sanitizeInput, validateNumber, and sanitizeLocation edge cases.
 * Critical security tests ensuring no raw user input reaches the DOM or AI prompt.
 */

import { describe, it, expect } from 'vitest';
import { sanitizeInput, validateNumber, sanitizeLocation } from '../utils/sanitizer.js';

describe('sanitizeInput — XSS Prevention & HTML Escaping', () => {
  it('passes through safe alphanumeric text unchanged (after entity encoding)', () => {
    const result = sanitizeInput('Delhi air quality today');
    expect(result).toBe('Delhi air quality today');
  });

  it('removes null bytes', () => {
    expect(sanitizeInput('hello\0world')).not.toContain('\0');
  });

  it('strips <script> tags (case-insensitive)', () => {
    expect(sanitizeInput('<script>alert(1)</script>')).not.toContain('<script>');
    expect(sanitizeInput('<SCRIPT>evil()</SCRIPT>')).not.toContain('SCRIPT');
  });

  it('escapes ampersands', () => {
    expect(sanitizeInput('PM2.5 & NO2')).toContain('&amp;');
  });

  it('escapes angle brackets', () => {
    expect(sanitizeInput('<b>bold</b>')).toContain('&lt;');
    expect(sanitizeInput('<b>bold</b>')).toContain('&gt;');
  });

  it('escapes double quotes', () => {
    expect(sanitizeInput('"quoted"')).toContain('&quot;');
  });

  it('escapes single quotes', () => {
    expect(sanitizeInput("it's")).toContain('&#x27;');
  });

  it('removes __proto__ prototype pollution attempts', () => {
    expect(sanitizeInput('__proto__pollution')).not.toContain('__proto__');
  });

  it('removes constructor prototype pollution attempts', () => {
    expect(sanitizeInput('constructor.prototype.evil')).not.toContain('constructor');
  });

  it('truncates to MAX_INPUT_LENGTH', () => {
    const long = 'A'.repeat(5000);
    expect(sanitizeInput(long).length).toBeLessThanOrEqual(2000);
  });

  it('returns empty string for non-string inputs', () => {
    expect(sanitizeInput(null)).toBe('');
    expect(sanitizeInput(undefined)).toBe('');
    expect(sanitizeInput(42)).toBe('');
    expect(sanitizeInput({})).toBe('');
    expect(sanitizeInput([])).toBe('');
  });

  it('trims leading and trailing whitespace', () => {
    expect(sanitizeInput('  Delhi  ')).toBe('Delhi');
  });
});

describe('validateNumber — Range Validation & NaN Defense', () => {
  it('accepts a valid in-range number', () => {
    expect(validateNumber(50, 0, 500, 0)).toBe(50);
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

  it('returns fallback for below-range value', () => {
    expect(validateNumber(-1, 0, 500, 0)).toBe(0);
  });

  it('returns fallback for above-range value', () => {
    expect(validateNumber(501, 0, 500, 0)).toBe(0);
  });

  it('accepts boundary values (min and max inclusive)', () => {
    expect(validateNumber(0, 0, 500, -1)).toBe(0);
    expect(validateNumber(500, 0, 500, -1)).toBe(500);
  });

  it('returns fallback for non-number types', () => {
    expect(validateNumber('50' as unknown as number, 0, 500, -1)).toBe(-1);
    expect(validateNumber(null as unknown as number, 0, 500, -1)).toBe(-1);
  });
});

describe('sanitizeLocation — City Name Sanitization', () => {
  it('passes through valid city name', () => {
    expect(sanitizeLocation('Delhi')).toBe('Delhi');
  });

  it('allows spaces, commas, hyphens and periods', () => {
    expect(sanitizeLocation('New Delhi, India')).toBe('New Delhi, India');
    expect(sanitizeLocation('Mumbai-Pune')).toBe('Mumbai-Pune');
  });

  it('strips HTML special characters', () => {
    const result = sanitizeLocation('<script>Delhi</script>');
    expect(result).not.toContain('<');
    expect(result).not.toContain('>');
  });

  it('truncates to 100 characters', () => {
    const long = 'A'.repeat(200);
    expect(sanitizeLocation(long).length).toBeLessThanOrEqual(100);
  });

  it('returns empty string for non-string inputs', () => {
    expect(sanitizeLocation(null)).toBe('');
    expect(sanitizeLocation(123)).toBe('');
  });
});
