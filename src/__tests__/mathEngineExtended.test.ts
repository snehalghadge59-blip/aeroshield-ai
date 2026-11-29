/**
 * @fileoverview Test Suite: Mathematical Engine — Corsi-Rosenthal & ICS Calendar
 * Covers CADR calculation, safe activity windows, and RFC 5545 ICS generation.
 */

import { describe, it, expect } from 'vitest';
import {
  calculateCorsiRosenthalSpec,
  calculateSafeActivityWindows,
  generateIcsCalendar,
  generateIcsEvent,
} from '../utils/mathEngine.js';

describe('calculateCorsiRosenthalSpec — DIY Purifier Sizing', () => {
  it('produces positive CADR for a standard apartment room (18 m²)', () => {
    const spec = calculateCorsiRosenthalSpec(18);
    expect(spec.cadrM3PerHour).toBeGreaterThan(0);
  });

  it('produces positive CADR for a larger house room (25 m²)', () => {
    const spec = calculateCorsiRosenthalSpec(25);
    expect(spec.cadrM3PerHour).toBeGreaterThan(0);
  });

  it('commercial equivalent costs more than DIY build', () => {
    const spec = calculateCorsiRosenthalSpec(18);
    expect(spec.commercialEquivalentCostInr).toBeGreaterThan(spec.estimatedCostInr);
  });

  it('savings percent is positive and < 100', () => {
    const spec = calculateCorsiRosenthalSpec(18);
    expect(spec.savingsPercent).toBeGreaterThan(0);
    expect(spec.savingsPercent).toBeLessThan(100);
  });

  it('returns at least 4 build steps', () => {
    const spec = calculateCorsiRosenthalSpec(18);
    expect(spec.buildSteps.length).toBeGreaterThanOrEqual(4);
  });

  it('filter size string is non-empty', () => {
    const spec = calculateCorsiRosenthalSpec(20);
    expect(spec.filterSizeInches.trim().length).toBeGreaterThan(0);
  });
});

describe('calculateSafeActivityWindows — Diurnal Pattern', () => {
  it('returns at least 2 windows for Good AQI', () => {
    const windows = calculateSafeActivityWindows(30);
    expect(windows.length).toBeGreaterThanOrEqual(2);
  });

  it('returns at least 2 windows for Hazardous AQI', () => {
    const windows = calculateSafeActivityWindows(400);
    expect(windows.length).toBeGreaterThanOrEqual(2);
  });

  it('all windows have valid hour ranges (0–23)', () => {
    const windows = calculateSafeActivityWindows(100);
    for (const w of windows) {
      expect(w.startHour).toBeGreaterThanOrEqual(0);
      expect(w.startHour).toBeLessThanOrEqual(23);
      expect(w.endHour).toBeGreaterThanOrEqual(0);
      expect(w.endHour).toBeLessThanOrEqual(23);
    }
  });

  it('all windows have non-empty activityType and notes', () => {
    const windows = calculateSafeActivityWindows(150);
    for (const w of windows) {
      expect(w.activityType.trim().length).toBeGreaterThan(0);
      expect(w.notes.trim().length).toBeGreaterThan(0);
    }
  });

  it('all windows have a non-empty relativeAqiReduction string', () => {
    const windows = calculateSafeActivityWindows(80);
    for (const w of windows) {
      expect(w.relativeAqiReduction.trim().length).toBeGreaterThan(0);
    }
  });
});

describe('generateIcsCalendar & generateIcsEvent — RFC 5545 Format', () => {
  it('generates a valid ICS VCALENDAR wrapper', () => {
    const event = generateIcsEvent('Test Event', 10, 12, 'Test description');
    const calendar = generateIcsCalendar([event]);
    expect(calendar).toContain('BEGIN:VCALENDAR');
    expect(calendar).toContain('END:VCALENDAR');
    expect(calendar).toContain('VERSION:2.0');
  });

  it('generates a valid VEVENT block', () => {
    const event = generateIcsEvent('Safe Window', 12, 15, 'Mid-day activity window');
    expect(event).toContain('BEGIN:VEVENT');
    expect(event).toContain('END:VEVENT');
    expect(event).toContain('SUMMARY:Safe Window');
  });

  it('handles empty events array gracefully', () => {
    const calendar = generateIcsCalendar([]);
    expect(calendar).toContain('BEGIN:VCALENDAR');
    expect(calendar).toContain('END:VCALENDAR');
  });

  it('generates multiple events when multiple are passed', () => {
    const event1 = generateIcsEvent('Window 1', 6, 8, 'Morning');
    const event2 = generateIcsEvent('Window 2', 12, 15, 'Midday');
    const calendar = generateIcsCalendar([event1, event2]);
    const veventCount = (calendar.match(/BEGIN:VEVENT/g) ?? []).length;
    expect(veventCount).toBe(2);
  });

  it('ICS calendar contains PRODID identifying AeroShield AI', () => {
    const calendar = generateIcsCalendar([]);
    expect(calendar).toContain('AeroShield');
  });
});
