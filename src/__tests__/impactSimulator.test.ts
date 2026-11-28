/**
 * @fileoverview Test Suite: Impact Simulator & Quantified ROI Calculation
 * Validates the mathematical precision of the interactive direct impact simulator.
 */

import { describe, it, expect } from 'vitest';
import { INTERVENTIONS } from '../components/ImpactSimulator.js';
import { BERKELEY_EARTH_CIGARETTE_CONSTANT, DAYS_PER_YEAR } from '../constants/index.js';

describe('ImpactSimulator — Mathematical & Structural Validation', () => {
  it('provides at least 6 distinct interventions across family and community scopes', () => {
    expect(INTERVENTIONS.length).toBeGreaterThanOrEqual(6);
  });

  it('includes both family-level and community-level interventions', () => {
    const familyItems = INTERVENTIONS.filter((i) => i.targetScope === 'family');
    const communityItems = INTERVENTIONS.filter((i) => i.targetScope === 'community');

    expect(familyItems.length).toBeGreaterThanOrEqual(3);
    expect(communityItems.length).toBeGreaterThanOrEqual(2);
  });

  it('all interventions have positive PM2.5 reduction values', () => {
    for (const item of INTERVENTIONS) {
      expect(item.pm25ReductionUgM3).toBeGreaterThan(0);
    }
  });

  it('all interventions have positive CO2 savings values', () => {
    for (const item of INTERVENTIONS) {
      expect(item.co2SavedKgYear).toBeGreaterThan(0);
    }
  });

  it('all interventions have positive financial savings values in INR', () => {
    for (const item of INTERVENTIONS) {
      expect(item.inrSavedYear).toBeGreaterThan(0);
    }
  });

  it('includes Corsi-Rosenthal DIY box fan build as an IAQ hack', () => {
    const cr = INTERVENTIONS.find((i) => i.id === 'cr_purifier');
    expect(cr).toBeDefined();
    expect(cr?.category).toBe('iaq_hack');
    expect(cr?.pm25ReductionUgM3).toBeGreaterThanOrEqual(50);
  });

  it('includes diurnal timed ventilation routine', () => {
    const diurnal = INTERVENTIONS.find((i) => i.id === 'diurnal_ventilation');
    expect(diurnal).toBeDefined();
    expect(diurnal?.category).toBe('routine');
  });

  it('calculates cigarette equivalence correctly using Berkeley Earth formula', () => {
    const testReduction = 66; // 66 µg/m³
    const cigsPerDay = testReduction / BERKELEY_EARTH_CIGARETTE_CONSTANT;
    expect(cigsPerDay).toBeCloseTo(3.0, 1);

    const cigsPerYear = Math.round(cigsPerDay * DAYS_PER_YEAR);
    expect(cigsPerYear).toBe(Math.round(3.0 * 365));
  });

  it('each intervention has a descriptive non-empty summary and title', () => {
    for (const item of INTERVENTIONS) {
      expect(item.title.trim().length).toBeGreaterThan(10);
      expect(item.description.trim().length).toBeGreaterThan(20);
    }
  });

  it('unique intervention IDs with no collisions', () => {
    const ids = INTERVENTIONS.map((i) => i.id);
    const uniqueIds = new Set(ids);
    expect(uniqueIds.size).toBe(ids.length);
  });
});
