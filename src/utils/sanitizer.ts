/**
 * @fileoverview XSS sanitization utilities for AeroShield AI.
 * Provides prototype-pollution-proof input sanitization.
 * All user inputs MUST pass through sanitizeInput before use.
 */

import { MAX_INPUT_LENGTH } from '../constants/index.js';

/**
 * Removes dangerous HTML characters to prevent XSS injection.
 * Also guards against prototype pollution via __proto__ and constructor keys.
 *
 * @param input - Raw user-supplied string to sanitize
 * @returns Sanitized string safe for display and prompt injection
 */
export function sanitizeInput(input: unknown): string {
  if (typeof input !== 'string') return '';

  // Truncate to max length first
  const truncated = input.slice(0, MAX_INPUT_LENGTH);

  return truncated
    // Remove null bytes
    .replace(/\0/g, '')
    // Strip script tags
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    // Escape HTML entities
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;')
    // Remove prototype pollution attempts
    .replace(/__proto__/gi, '')
    .replace(/constructor/gi, '')
    .replace(/prototype/gi, '')
    .trim();
}

/**
 * Validates that a numeric value falls within acceptable bounds.
 * Prevents NaN, Infinity, and out-of-range values.
 *
 * @param value - Number to validate
 * @param min - Minimum acceptable value (inclusive)
 * @param max - Maximum acceptable value (inclusive)
 * @param fallback - Value to return if validation fails
 * @returns Validated number or fallback
 */
export function validateNumber(
  value: unknown,
  min: number,
  max: number,
  fallback: number,
): number {
  if (typeof value !== 'number') return fallback;
  if (!Number.isFinite(value)) return fallback;
  if (value < min || value > max) return fallback;
  return value;
}

/**
 * Sanitizes a location string — strips all non-alphanumeric chars except
 * spaces, commas, hyphens, and periods which are legitimate in city names.
 *
 * @param location - Raw location string
 * @returns Sanitized location string
 */
export function sanitizeLocation(location: unknown): string {
  if (typeof location !== 'string') return '';
  return location
    .slice(0, 100)
    .replace(/[^a-zA-Z0-9\s,\-.]/g, '')
    .trim();
}
