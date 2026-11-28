/**
 * @fileoverview Test Suite: AQI Boundary Values
 * Tests calculateAqi() at exact EPA breakpoint boundaries to verify
 * piecewise linear interpolation is correct at bracket transitions.
 * This is critical for correctness — values at bracket edges must
 * map to the correct category.
 */

import { describe, it, expect } from 'vitest';
import { calculateAqi, calculateCigaretteEquivalence } from '../utils/mathEngine.js';

describe('calculateAqi — EPA Breakpoint Boundary Values', () => {
  // Good/Moderate boundary: 9.0 → AQI 50, 9.1 → AQI 51
  it('PM2.5 = 9.0 (top of Good bracket) → AQI ≤ 50 (Good)', () => {
    const result = calculateAqi(9.0);
    expect(result.aqi).toBeLessThanOrEqual(50);
    expect(result.category).toBe('Good');
  });

  it('PM2.5 = 9.1 (bottom of Moderate bracket) → AQI 51 (Moderate)', () => {
    const result = calculateAqi(9.1);
    expect(result.aqi).toBeGreaterThanOrEqual(51);
    expect(result.category).toBe('Moderate');
  });

  // Moderate/Sensitive boundary: 35.4 → AQI ~100, 35.5 → AQI 101
  it('PM2.5 = 35.4 (top of Moderate bracket) → AQI ≤ 100', () => {
    const result = calculateAqi(35.4);
    expect(result.aqi).toBeLessThanOrEqual(100);
    expect(result.category).toBe('Moderate');
  });

  it('PM2.5 = 35.5 (bottom of Sensitive bracket) → AQI 101', () => {
    const result = calculateAqi(35.5);
    expect(result.aqi).toBeGreaterThanOrEqual(101);
    expect(result.category).toBe('Unhealthy for Sensitive Groups');
  });

  // Sensitive/Unhealthy boundary: 55.4 → AQI ~150, 55.5 → AQI 151
  it('PM2.5 = 55.4 (top of Sensitive bracket) → AQI ≤ 150', () => {
    const result = calculateAqi(55.4);
    expect(result.aqi).toBeLessThanOrEqual(150);
    expect(result.category).toBe('Unhealthy for Sensitive Groups');
  });

  it('PM2.5 = 55.5 (bottom of Unhealthy bracket) → AQI 151', () => {
    const result = calculateAqi(55.5);
    expect(result.aqi).toBeGreaterThanOrEqual(151);
    expect(result.category).toBe('Unhealthy');
  });

  // Unhealthy/Very Unhealthy boundary: 125.4 → AQI ~200, 125.5 → AQI 201
  it('PM2.5 = 125.4 (top of Unhealthy bracket) → AQI ≤ 200', () => {
    const result = calculateAqi(125.4);
    expect(result.aqi).toBeLessThanOrEqual(200);
    expect(result.category).toBe('Unhealthy');
  });

  it('PM2.5 = 125.5 (bottom of Very Unhealthy bracket) → AQI 201', () => {
    const result = calculateAqi(125.5);
    expect(result.aqi).toBeGreaterThanOrEqual(201);
    expect(result.category).toBe('Very Unhealthy');
  });

  // Very Unhealthy/Hazardous boundary: 225.4 → AQI ~300, 225.5 → AQI 301
  it('PM2.5 = 225.4 (top of Very Unhealthy bracket) → AQI ≤ 300', () => {
    const result = calculateAqi(225.4);
    expect(result.aqi).toBeLessThanOrEqual(300);
    expect(result.category).toBe('Very Unhealthy');
  });

  it('PM2.5 = 225.5 (bottom of Hazardous bracket) → AQI 301', () => {
    const result = calculateAqi(225.5);
    expect(result.aqi).toBeGreaterThanOrEqual(301);
    expect(result.category).toBe('Hazardous');
  });

  // Extreme values
  it('PM2.5 = 500.4 (maximum valid input) → AQI ≤ 500', () => {
    const result = calculateAqi(500.4);
    expect(result.aqi).toBeLessThanOrEqual(500);
  });

  it('PM2.5 = 0.1 (trace air pollution) → Good category', () => {
    const result = calculateAqi(0.1);
    expect(result.category).toBe('Good');
    expect(result.aqi).toBeGreaterThanOrEqual(0);
  });

  it('negative PM2.5 is clamped to 0', () => {
    const result = calculateAqi(-50);
    expect(result.aqi).toBeGreaterThanOrEqual(0);
    expect(result.category).toBe('Good');
  });

  // Mid-bracket verification
  it('PM2.5 = 4.5 (mid-Good bracket) → AQI ~25', () => {
    const result = calculateAqi(4.5);
    expect(result.aqi).toBeGreaterThan(0);
    expect(result.aqi).toBeLessThan(50);
    expect(result.category).toBe('Good');
  });

  it('AQI result always has valid structure at any PM2.5', () => {
    const testValues = [0, 0.1, 9.0, 9.1, 35.4, 35.5, 55.4, 55.5, 125.4, 125.5, 225.5, 325.5, 500];
    for (const pm25 of testValues) {
      const result = calculateAqi(pm25);
      expect(result.aqi).toBeGreaterThanOrEqual(0);
      expect(result.aqi).toBeLessThanOrEqual(500);
      expect(result.category).toBeTruthy();
      expect(result.color).toMatch(/^#[0-9a-f]{6}$/i);
      expect(result.pollutant).toBe('PM2.5');
    }
  });
});

describe('calculateCigaretteEquivalence — Boundary Values', () => {
  it('PM2.5 = 500 (maximum) produces valid cigarette count', () => {
    const result = calculateCigaretteEquivalence(500);
    expect(result.cigarettesPerDay).toBeGreaterThan(0);
    expect(result.cigarettesPerDay).toBeCloseTo(500 / 22, 1);
  });

  it('PM2.5 = 0.001 (near-zero) produces near-zero cigarettes', () => {
    const result = calculateCigaretteEquivalence(0.001);
    expect(result.cigarettesPerDay).toBeGreaterThanOrEqual(0);
    expect(result.cigarettesPerDay).toBeLessThan(0.001);
  });
});
