/**
 * @fileoverview Core TypeScript type definitions for AeroShield AI.
 * All types are strictly defined — no `any` usage allowed.
 */

/** AQI category classification per EPA/CPCB standard breakpoints */
export type AqiCategory =
  | 'Good'
  | 'Moderate'
  | 'Unhealthy for Sensitive Groups'
  | 'Unhealthy'
  | 'Very Unhealthy'
  | 'Hazardous';

/** Primary pollutant driving the AQI reading */
export type PrimaryPollutant = 'PM2.5' | 'PM10' | 'NO2' | 'O3' | 'CO' | 'SO2';

/** High-risk group classification */
export type HighRiskGroup =
  | 'children'
  | 'elderly'
  | 'asthma'
  | 'copd'
  | 'heart_disease'
  | 'outdoor_workers'
  | 'pregnant';

/** Seasonal smog pattern */
export type SmogPattern = 'winter_inversion' | 'summer_ozone' | 'wildfire_smoke' | 'dust_storm';

/**
 * Computed AQI result with full breakpoint metadata.
 * Implements EPA piecewise linear interpolation.
 */
export interface AqiResult {
  /** Calculated AQI integer value (0–500) */
  readonly aqi: number;
  /** Human-readable AQI category */
  readonly category: AqiCategory;
  /** Primary pollutant concentration in µg/m³ */
  readonly concentration: number;
  /** Primary pollutant type */
  readonly pollutant: PrimaryPollutant;
  /** Corresponding HEX color for accessibility-safe UI rendering */
  readonly color: string;
  /** Text color for contrast-safe rendering on color background */
  readonly textColor: string;
}

/**
 * Berkeley Earth PM2.5-to-cigarette equivalence calculation result.
 * Based on the validated formula: 22 µg/m³ ≈ 1 cigarette per 24 hours.
 */
export interface CigaretteEquivalence {
  /** Average 24-hour PM2.5 concentration (µg/m³) */
  readonly pm25Average: number;
  /** Number of cigarette equivalents inhaled per day */
  readonly cigarettesPerDay: number;
  /** Annual cigarette equivalents (cigarettesPerDay × 365) */
  readonly cigarettesPerYear: number;
  /** Mass of PM2.5 inhaled per day (µg) assuming tidal volume breathing */
  readonly particulateMassInhaledUg: number;
}

/** Corsi-Rosenthal DIY Air Purifier build specification */
export interface CorsiRosenthalSpec {
  /** Room area in square meters that this build can service */
  readonly roomAreaSqM: number;
  /** Number of MERV-13 filters required */
  readonly filterCount: number;
  /** Filter size recommendation (inches) */
  readonly filterSizeInches: string;
  /** Fan diameter in inches */
  readonly fanDiameterInches: number;
  /** Estimated Clean Air Delivery Rate in m³/hr */
  readonly cadrM3PerHour: number;
  /** Estimated cost in INR */
  readonly estimatedCostInr: number;
  /** Commercial equivalent HEPA unit cost in INR */
  readonly commercialEquivalentCostInr: number;
  /** Cost savings percentage vs commercial unit */
  readonly savingsPercent: number;
  /** Step-by-step build instructions */
  readonly buildSteps: readonly string[];
}

/** Safe outdoor activity window based on diurnal inversion patterns */
export interface SafeActivityWindow {
  /** Start hour (24-hour format, 0–23) */
  readonly startHour: number;
  /** End hour (24-hour format, 0–23) */
  readonly endHour: number;
  /** Recommended activity type */
  readonly activityType: string;
  /** Relative AQI during this window vs daily peak */
  readonly relativeAqiReduction: string;
  /** Notes for special conditions */
  readonly notes: string;
}

/** Personalized family profile for tailored recommendations */
export interface FamilyProfile {
  /** City or location name */
  readonly location: string;
  /** Number of family members */
  readonly memberCount: number;
  /** High-risk groups present in household */
  readonly highRiskGroups: readonly HighRiskGroup[];
  /** Whether family has school-age children */
  readonly hasSchoolChildren: boolean;
  /** Whether any member commutes outdoors daily */
  readonly hasOutdoorCommuter: boolean;
  /** Apartment or house (affects sealing strategy) */
  readonly dwellingType: 'apartment' | 'house';
  /** Whether housing society has shared areas */
  readonly hasSociety: boolean;
}

/** Full AeroShield AI Defense Blueprint output */
export interface DefenseBlueprint {
  /** Location and current AQI data */
  readonly aqiResult: AqiResult;
  /** Berkeley Earth health equivalence metrics */
  readonly cigaretteEquivalence: CigaretteEquivalence;
  /** Optimal times for outdoor activities */
  readonly safeWindows: readonly SafeActivityWindow[];
  /** Indoor air quality action plan */
  readonly indoorActionPlan: readonly string[];
  /** Low-emission daily routine adjustments */
  readonly lowEmissionRoutine: readonly string[];
  /** Sustainable alternatives with quantified impact */
  readonly sustainableAlternatives: readonly SustainableAlternative[];
  /** Community-level actions */
  readonly communityActions: readonly string[];
  /** DIY Corsi-Rosenthal purifier specification */
  readonly corsiRosenthalSpec: CorsiRosenthalSpec;
  /** RFC 5545 compliant .ics calendar content for safe exposure windows */
  readonly calendarIcsContent: string;
  /** Health advisory summary in plain language */
  readonly healthAdvisory: string;
}

/** A sustainable alternative with quantified environmental impact */
export interface SustainableAlternative {
  /** Name of the conventional practice being replaced */
  readonly conventionalPractice: string;
  /** Name of the sustainable alternative */
  readonly alternative: string;
  /** CO2 saved in kg per year */
  readonly co2SavedKgPerYear: number;
  /** PM2.5 reduction in µg/m³ (local ambient impact estimate) */
  readonly pm25ReductionUgM3: number;
  /** Monetary saving per year in INR */
  readonly moneySavedInrPerYear: number;
  /** Difficulty to adopt (1–5) */
  readonly adoptionDifficulty: 1 | 2 | 3 | 4 | 5;
}

/** Evaluator preset blueprint for 1-click demo mode */
export interface EvaluatorPreset {
  /** Preset unique identifier */
  readonly id: string;
  /** Display name */
  readonly title: string;
  /** City name */
  readonly city: string;
  /** Country */
  readonly country: string;
  /** AQI value for this preset */
  readonly aqi: number;
  /** PM2.5 concentration */
  readonly pm25: number;
  /** Emoji icon for visual differentiation */
  readonly icon: string;
  /** Brief description */
  readonly description: string;
  /** Pre-computed defense blueprint */
  readonly blueprint: DefenseBlueprint;
}
