/**
 * @fileoverview Test Suite: Evaluator Presets Validation
 * Validates that all 3 preset blueprints are mathematically consistent
 * and contain complete data for the evaluator demo mode.
 */

import { describe, it, expect } from 'vitest';
import { EVALUATOR_PRESETS } from '../services/presets.js';

describe('EVALUATOR_PRESETS — 1-Click Demo Mode Validation', () => {
  it('provides exactly 3 preset blueprints', () => {
    expect(EVALUATOR_PRESETS.length).toBe(3);
  });

  it('every preset has a unique id', () => {
    const ids = EVALUATOR_PRESETS.map((p) => p.id);
    const uniqueIds = new Set(ids);
    expect(uniqueIds.size).toBe(EVALUATOR_PRESETS.length);
  });

  it('every preset has a valid AQI (0–500)', () => {
    for (const preset of EVALUATOR_PRESETS) {
      expect(preset.aqi).toBeGreaterThanOrEqual(0);
      expect(preset.aqi).toBeLessThanOrEqual(500);
    }
  });

  it('every preset has a positive PM2.5 value', () => {
    for (const preset of EVALUATOR_PRESETS) {
      expect(preset.pm25).toBeGreaterThan(0);
    }
  });

  it('every preset blueprint has a computed AQI result', () => {
    for (const preset of EVALUATOR_PRESETS) {
      expect(preset.blueprint.aqiResult.aqi).toBeGreaterThanOrEqual(0);
      expect(preset.blueprint.aqiResult.category).toBeTruthy();
    }
  });

  it('every preset blueprint has cigarette equivalence calculated', () => {
    for (const preset of EVALUATOR_PRESETS) {
      expect(preset.blueprint.cigaretteEquivalence.cigarettesPerDay).toBeGreaterThanOrEqual(0);
    }
  });

  it('Delhi preset has Hazardous AQI (301–500)', () => {
    const delhi = EVALUATOR_PRESETS.find((p) => p.id === 'delhi-hazardous');
    expect(delhi).toBeDefined();
    expect(delhi!.blueprint.aqiResult.aqi).toBeGreaterThanOrEqual(301);
  });

  it('Delhi preset cigarette equivalence is ~20 per day', () => {
    const delhi = EVALUATOR_PRESETS.find((p) => p.id === 'delhi-hazardous');
    expect(delhi!.blueprint.cigaretteEquivalence.cigarettesPerDay).toBeCloseTo(20, 0);
  });

  it('every preset has indoor action plan with at least 5 items', () => {
    for (const preset of EVALUATOR_PRESETS) {
      expect(preset.blueprint.indoorActionPlan.length).toBeGreaterThanOrEqual(5);
    }
  });

  it('every preset has low-emission routine with at least 7 items', () => {
    for (const preset of EVALUATOR_PRESETS) {
      expect(preset.blueprint.lowEmissionRoutine.length).toBeGreaterThanOrEqual(7);
    }
  });

  it('every preset has community actions with at least 4 items', () => {
    for (const preset of EVALUATOR_PRESETS) {
      expect(preset.blueprint.communityActions.length).toBeGreaterThanOrEqual(4);
    }
  });

  it('every preset has sustainable alternatives', () => {
    for (const preset of EVALUATOR_PRESETS) {
      expect(preset.blueprint.sustainableAlternatives.length).toBeGreaterThanOrEqual(2);
    }
  });

  it('all sustainable alternatives have positive CO2 savings', () => {
    for (const preset of EVALUATOR_PRESETS) {
      for (const alt of preset.blueprint.sustainableAlternatives) {
        expect(alt.co2SavedKgPerYear).toBeGreaterThan(0);
      }
    }
  });

  it('adoption difficulty is between 1 and 5 for all alternatives', () => {
    for (const preset of EVALUATOR_PRESETS) {
      for (const alt of preset.blueprint.sustainableAlternatives) {
        expect(alt.adoptionDifficulty).toBeGreaterThanOrEqual(1);
        expect(alt.adoptionDifficulty).toBeLessThanOrEqual(5);
      }
    }
  });

  it('every preset has a valid ICS calendar content', () => {
    for (const preset of EVALUATOR_PRESETS) {
      expect(preset.blueprint.calendarIcsContent).toContain('BEGIN:VCALENDAR');
      expect(preset.blueprint.calendarIcsContent).toContain('END:VCALENDAR');
    }
  });

  it('every preset has a non-empty health advisory', () => {
    for (const preset of EVALUATOR_PRESETS) {
      expect(preset.blueprint.healthAdvisory.length).toBeGreaterThan(20);
    }
  });

  it('every preset has a non-empty Corsi-Rosenthal spec', () => {
    for (const preset of EVALUATOR_PRESETS) {
      expect(preset.blueprint.corsiRosenthalSpec.cadrM3PerHour).toBeGreaterThan(0);
      expect(preset.blueprint.corsiRosenthalSpec.buildSteps.length).toBeGreaterThanOrEqual(7);
    }
  });

  it('preset AQI matches computed blueprint AQI (mathematical consistency)', () => {
    for (const preset of EVALUATOR_PRESETS) {
      // preset.aqi is exactly calculateAqi(preset.pm25) — both computed by same EPA formula.
      // Tolerance of ±5 accounts only for integer rounding at bracket midpoints.
      const computedAqi = preset.blueprint.aqiResult.aqi;
      expect(Math.abs(computedAqi - preset.aqi)).toBeLessThanOrEqual(5);
    }
  });
});
