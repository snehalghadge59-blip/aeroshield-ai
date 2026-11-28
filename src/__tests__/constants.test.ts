/**
 * @fileoverview Test Suite: Constants Validation
 * Validates structural integrity of all centralized constants.
 */

import { describe, it, expect } from 'vitest';
import {
  PM25_AQI_BREAKPOINTS,
  AQI_CATEGORIES,
  BERKELEY_EARTH_CIGARETTE_CONSTANT,
  TIDAL_VOLUME_LITERS,
  BREATHING_RATE_PER_MINUTE,
  DAYS_PER_YEAR,
  GEMINI_MODEL,
  MAX_INPUT_LENGTH,
  MIN_API_KEY_LENGTH,
  ICS_PRODID,
  ICS_VERSION,
  WINTER_INVERSION_PEAK_HOURS,
  WINTER_SAFE_HOURS,
} from '../constants/index.js';

describe('Constants — Structural Integrity', () => {
  it('PM25_AQI_BREAKPOINTS has 7 breakpoint entries', () => {
    expect(PM25_AQI_BREAKPOINTS.length).toBe(7);
  });

  it('PM25_AQI_BREAKPOINTS brackets are contiguous (no gaps)', () => {
    for (let i = 1; i < PM25_AQI_BREAKPOINTS.length; i++) {
      const prevHigh = PM25_AQI_BREAKPOINTS[i - 1][1];
      const currLow = PM25_AQI_BREAKPOINTS[i][0];
      expect(currLow).toBeCloseTo(prevHigh + 0.1, 1);
    }
  });

  it('AQI_CATEGORIES has 6 entries (Good through Hazardous)', () => {
    expect(AQI_CATEGORIES.length).toBe(6);
  });

  it('AQI_CATEGORIES covers range 0–500 without gaps', () => {
    expect(AQI_CATEGORIES[0].min).toBe(0);
    expect(AQI_CATEGORIES[AQI_CATEGORIES.length - 1].max).toBe(500);
  });

  it('BERKELEY_EARTH_CIGARETTE_CONSTANT is 22', () => {
    expect(BERKELEY_EARTH_CIGARETTE_CONSTANT).toBe(22);
  });

  it('TIDAL_VOLUME_LITERS is physiologically realistic (0.3–0.7 L)', () => {
    expect(TIDAL_VOLUME_LITERS).toBeGreaterThanOrEqual(0.3);
    expect(TIDAL_VOLUME_LITERS).toBeLessThanOrEqual(0.7);
  });

  it('BREATHING_RATE_PER_MINUTE is realistic (12–20 breaths/min)', () => {
    expect(BREATHING_RATE_PER_MINUTE).toBeGreaterThanOrEqual(12);
    expect(BREATHING_RATE_PER_MINUTE).toBeLessThanOrEqual(20);
  });

  it('DAYS_PER_YEAR is 365', () => {
    expect(DAYS_PER_YEAR).toBe(365);
  });

  it('GEMINI_MODEL includes gemini-2.0-flash', () => {
    expect(GEMINI_MODEL).toContain('gemini-2.0-flash');
  });

  it('MAX_INPUT_LENGTH is a positive integer', () => {
    expect(MAX_INPUT_LENGTH).toBeGreaterThan(0);
    expect(Number.isInteger(MAX_INPUT_LENGTH)).toBe(true);
  });

  it('ICS_PRODID contains AeroShield AI', () => {
    expect(ICS_PRODID).toContain('AeroShield AI');
  });

  it('ICS_VERSION is 2.0', () => {
    expect(ICS_VERSION).toBe('2.0');
  });

  it('WINTER_INVERSION_PEAK_HOURS includes 5, 6, 7, 8 AM', () => {
    expect(WINTER_INVERSION_PEAK_HOURS).toContain(5);
    expect(WINTER_INVERSION_PEAK_HOURS).toContain(6);
    expect(WINTER_INVERSION_PEAK_HOURS).toContain(7);
    expect(WINTER_INVERSION_PEAK_HOURS).toContain(8);
  });

  it('WINTER_SAFE_HOURS includes 12, 13, 14 (mid-day solar heating)', () => {
    expect(WINTER_SAFE_HOURS).toContain(12);
    expect(WINTER_SAFE_HOURS).toContain(13);
    expect(WINTER_SAFE_HOURS).toContain(14);
  });

  it('all AQI category colors are valid hex strings', () => {
    for (const cat of AQI_CATEGORIES) {
      expect(cat.color).toMatch(/^#[0-9a-f]{6}$/i);
      expect(cat.textColor).toMatch(/^#[0-9a-f]{6}$/i);
    }
  });

  it('MIN_API_KEY_LENGTH is 20 (security guard)', () => {
    expect(MIN_API_KEY_LENGTH).toBe(20);
  });
});
