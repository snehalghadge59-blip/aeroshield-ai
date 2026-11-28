/**
 * @fileoverview Test Suite: Mathematical Engine
 * Tests all scientific calculations: AQI interpolation, Berkeley Earth formula,
 * Corsi-Rosenthal CADR, ICS calendar formatting, and safe activity windows.
 * Target: 100% pass rate across all edge cases.
 */

import { describe, it, expect } from 'vitest';
import {
  calculateAqi,
  calculateCigaretteEquivalence,
  calculateCorsiRosenthalSpec,
  calculateSafeActivityWindows,
  formatIcsTimestamp,
  generateIcsEvent,
  generateIcsCalendar,
} from '../utils/mathEngine.js';

// ─── AQI Calculation Tests ─────────────────────────────────────────────────

describe('calculateAqi — EPA Piecewise Linear Interpolation', () => {
  it('returns AQI 0 for PM2.5 = 0 (clean air)', () => {
    const result = calculateAqi(0);
    expect(result.aqi).toBe(0);
    expect(result.category).toBe('Good');
  });

  it('returns Good category for PM2.5 = 5 µg/m³', () => {
    const result = calculateAqi(5);
    expect(result.aqi).toBeGreaterThanOrEqual(0);
    expect(result.aqi).toBeLessThanOrEqual(50);
    expect(result.category).toBe('Good');
  });

  it('returns Moderate for PM2.5 = 20 µg/m³', () => {
    const result = calculateAqi(20);
    expect(result.aqi).toBeGreaterThanOrEqual(51);
    expect(result.aqi).toBeLessThanOrEqual(100);
    expect(result.category).toBe('Moderate');
  });

  it('returns Unhealthy for Sensitive Groups for PM2.5 = 45 µg/m³', () => {
    const result = calculateAqi(45);
    expect(result.aqi).toBeGreaterThanOrEqual(101);
    expect(result.aqi).toBeLessThanOrEqual(150);
    expect(result.category).toBe('Unhealthy for Sensitive Groups');
  });

  it('returns Unhealthy for PM2.5 = 90 µg/m³', () => {
    const result = calculateAqi(90);
    expect(result.aqi).toBeGreaterThanOrEqual(151);
    expect(result.aqi).toBeLessThanOrEqual(200);
    expect(result.category).toBe('Unhealthy');
  });

  it('returns Very Unhealthy for PM2.5 = 185 µg/m³', () => {
    const result = calculateAqi(185);
    expect(result.aqi).toBeGreaterThanOrEqual(201);
    expect(result.aqi).toBeLessThanOrEqual(300);
    expect(result.category).toBe('Very Unhealthy');
  });

  it('returns Hazardous for PM2.5 = 440 µg/m³ (Delhi severe smog)', () => {
    const result = calculateAqi(440);
    expect(result.aqi).toBeGreaterThanOrEqual(301);
    expect(result.aqi).toBeLessThanOrEqual(500);
    expect(result.category).toBe('Hazardous');
  });

  it('caps AQI at 500 for extreme PM2.5 values', () => {
    const result = calculateAqi(999);
    expect(result.aqi).toBeLessThanOrEqual(500);
  });

  it('handles PM2.5 = 0 (edge case: perfectly clean air)', () => {
    const result = calculateAqi(0);
    expect(result.aqi).toBeGreaterThanOrEqual(0);
    expect(result.category).toBe('Good');
  });

  it('returns a valid color hex string for all categories', () => {
    const pm25Values = [5, 20, 45, 90, 185, 440];
    for (const pm25 of pm25Values) {
      const result = calculateAqi(pm25);
      expect(result.color).toMatch(/^#[0-9a-f]{6}$/i);
      expect(result.textColor).toMatch(/^#[0-9a-f]{6}$/i);
    }
  });

  it('always returns pollutant as PM2.5', () => {
    expect(calculateAqi(100).pollutant).toBe('PM2.5');
    expect(calculateAqi(0).pollutant).toBe('PM2.5');
    expect(calculateAqi(500).pollutant).toBe('PM2.5');
  });

  it('AQI interpolation is monotonically increasing with PM2.5', () => {
    const pm25Values = [0, 10, 20, 35, 55, 100, 150, 250, 350];
    const aqiValues = pm25Values.map((v) => calculateAqi(v).aqi);
    for (let i = 1; i < aqiValues.length; i++) {
      expect(aqiValues[i]).toBeGreaterThanOrEqual(aqiValues[i - 1]);
    }
  });
});

// ─── Berkeley Earth Cigarette Equivalence Tests ───────────────────────────

describe('calculateCigaretteEquivalence — Berkeley Earth Formula', () => {
  it('returns 0 cigarettes for PM2.5 = 0', () => {
    const result = calculateCigaretteEquivalence(0);
    expect(result.cigarettesPerDay).toBe(0);
    expect(result.cigarettesPerYear).toBe(0);
  });

  it('returns exactly 1 cigarette/day for PM2.5 = 22 µg/m³ (Berkeley constant)', () => {
    const result = calculateCigaretteEquivalence(22);
    expect(result.cigarettesPerDay).toBeCloseTo(1.0, 1);
  });

  it('returns ~20 cigarettes/day for PM2.5 = 440 µg/m³ (Delhi severe smog)', () => {
    const result = calculateCigaretteEquivalence(440);
    expect(result.cigarettesPerDay).toBeCloseTo(20.0, 0);
  });

  it('calculates annual cigarettes as daily × 365', () => {
    const result = calculateCigaretteEquivalence(44);
    expect(result.cigarettesPerYear).toBeCloseTo(result.cigarettesPerDay * 365, 0);
  });

  it('calculates positive particulate inhalation mass', () => {
    const result = calculateCigaretteEquivalence(100);
    expect(result.particulateMassInhaledUg).toBeGreaterThan(0);
  });

  it('inhalation mass scales linearly with PM2.5', () => {
    const r50 = calculateCigaretteEquivalence(50);
    const r100 = calculateCigaretteEquivalence(100);
    expect(r100.particulateMassInhaledUg).toBeCloseTo(r50.particulateMassInhaledUg * 2, 1);
  });

  it('pm25Average matches input value', () => {
    const result = calculateCigaretteEquivalence(72);
    expect(result.pm25Average).toBe(72);
  });
});

// ─── Corsi-Rosenthal CADR Tests ───────────────────────────────────────────

describe('calculateCorsiRosenthalSpec — DIY Purifier Engineering', () => {
  it('returns positive CADR for a standard 18 m² room', () => {
    const spec = calculateCorsiRosenthalSpec(18);
    expect(spec.cadrM3PerHour).toBeGreaterThan(0);
  });

  it('uses 4 filters for rooms up to 30 m²', () => {
    const spec = calculateCorsiRosenthalSpec(20);
    expect(spec.filterCount).toBe(4);
  });

  it('uses 5 filters for rooms over 30 m²', () => {
    const spec = calculateCorsiRosenthalSpec(35);
    expect(spec.filterCount).toBe(5);
  });

  it('estimated cost is less than commercial equivalent', () => {
    const spec = calculateCorsiRosenthalSpec(20);
    expect(spec.estimatedCostInr).toBeLessThan(spec.commercialEquivalentCostInr);
  });

  it('savings percent is positive and less than 100', () => {
    const spec = calculateCorsiRosenthalSpec(20);
    expect(spec.savingsPercent).toBeGreaterThan(0);
    expect(spec.savingsPercent).toBeLessThan(100);
  });

  it('provides at least 7 build steps', () => {
    const spec = calculateCorsiRosenthalSpec(20);
    expect(spec.buildSteps.length).toBeGreaterThanOrEqual(7);
  });

  it('room area is preserved in output', () => {
    const spec = calculateCorsiRosenthalSpec(42);
    expect(spec.roomAreaSqM).toBe(42);
  });

  it('CADR is in a physically realistic range (500–2800 m³/hr)', () => {
    // BOX_FAN_CFM (2000) × CFM_TO_M3H (1.699) × efficiency (0.72) ≈ 2447 m³/hr
    // A 20" box fan Corsi-Rosenthal build delivers ~2400 m³/hr free-air equivalent
    const spec = calculateCorsiRosenthalSpec(20);
    expect(spec.cadrM3PerHour).toBeGreaterThanOrEqual(500);
    expect(spec.cadrM3PerHour).toBeLessThanOrEqual(2800);
  });
});

// ─── Safe Activity Window Tests ───────────────────────────────────────────

describe('calculateSafeActivityWindows — Thermal Inversion Analysis', () => {
  it('returns at least one window for any AQI below 300', () => {
    const windows = calculateSafeActivityWindows(150);
    expect(windows.length).toBeGreaterThanOrEqual(1);
  });

  it('always includes a danger window (AVOID)', () => {
    const windows = calculateSafeActivityWindows(200);
    const dangerWindow = windows.find((w) => w.activityType.startsWith('AVOID'));
    expect(dangerWindow).toBeDefined();
  });

  it('danger window starts at hour 5 (5 AM inversion peak)', () => {
    const windows = calculateSafeActivityWindows(200);
    const dangerWindow = windows.find((w) => w.activityType.startsWith('AVOID'));
    expect(dangerWindow?.startHour).toBe(5);
  });

  it('safe window starts at hour 12 (mid-day solar heating)', () => {
    const windows = calculateSafeActivityWindows(100);
    const safeWindow = windows.find((w) => !w.activityType.startsWith('AVOID'));
    expect(safeWindow?.startHour).toBe(12);
  });

  it('all windows have valid hour ranges (0–23)', () => {
    const windows = calculateSafeActivityWindows(150);
    for (const w of windows) {
      expect(w.startHour).toBeGreaterThanOrEqual(0);
      expect(w.endHour).toBeLessThanOrEqual(23);
    }
  });

  it('all windows have non-empty notes', () => {
    const windows = calculateSafeActivityWindows(200);
    for (const w of windows) {
      expect(w.notes.length).toBeGreaterThan(0);
    }
  });
});

// ─── ICS Calendar Tests ───────────────────────────────────────────────────

describe('formatIcsTimestamp — RFC 5545 Formatting', () => {
  it('formats a UTC date to ICS timestamp format', () => {
    const date = new Date('2025-12-15T09:00:00Z');
    const result = formatIcsTimestamp(date);
    expect(result).toBe('20251215T090000Z');
  });

  it('zero-pads single-digit months and days', () => {
    const date = new Date('2025-01-05T08:03:00Z');
    const result = formatIcsTimestamp(date);
    expect(result).toBe('20250105T080300Z');
  });

  it('always ends with Z (UTC indicator)', () => {
    const result = formatIcsTimestamp(new Date());
    expect(result).toMatch(/Z$/);
  });

  it('produces 16-character timestamp (8 date + T + 6 time + Z)', () => {
    const result = formatIcsTimestamp(new Date());
    expect(result.length).toBe(16);
  });
});

describe('generateIcsEvent — VEVENT block generation', () => {
  it('contains BEGIN:VEVENT and END:VEVENT', () => {
    const event = generateIcsEvent('Test Event', 12, 15, 'Test description');
    expect(event).toContain('BEGIN:VEVENT');
    expect(event).toContain('END:VEVENT');
  });

  it('contains SUMMARY with the event title', () => {
    const event = generateIcsEvent('Safe Outdoor Window', 12, 15, 'AQI is low');
    expect(event).toContain('SUMMARY:Safe Outdoor Window');
  });

  it('contains a valid UID', () => {
    const event = generateIcsEvent('Test', 12, 14, 'Desc');
    expect(event).toContain('UID:aeroshield-');
  });

  it('contains STATUS:CONFIRMED', () => {
    const event = generateIcsEvent('Test', 12, 14, 'Desc');
    expect(event).toContain('STATUS:CONFIRMED');
  });
});

describe('generateIcsCalendar — Full VCALENDAR generation', () => {
  it('wraps events in BEGIN:VCALENDAR / END:VCALENDAR', () => {
    const event = generateIcsEvent('Test', 12, 15, 'Desc');
    const calendar = generateIcsCalendar([event]);
    expect(calendar).toContain('BEGIN:VCALENDAR');
    expect(calendar).toContain('END:VCALENDAR');
  });

  it('includes VERSION:2.0', () => {
    const calendar = generateIcsCalendar([]);
    expect(calendar).toContain('VERSION:2.0');
  });

  it('includes AeroShield PRODID', () => {
    const calendar = generateIcsCalendar([]);
    expect(calendar).toContain('AeroShield AI');
  });

  it('includes CALSCALE:GREGORIAN', () => {
    const calendar = generateIcsCalendar([]);
    expect(calendar).toContain('CALSCALE:GREGORIAN');
  });

  it('contains the event when one is passed', () => {
    const event = generateIcsEvent('My Event', 12, 15, 'Desc');
    const calendar = generateIcsCalendar([event]);
    expect(calendar).toContain('SUMMARY:My Event');
  });
});
