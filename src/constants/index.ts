/**
 * @fileoverview Centralized constants for AeroShield AI.
 * Single source of truth for all magic numbers, breakpoints, and configuration.
 * Never use inline literals — always reference these constants.
 */

import type { AqiCategory, PrimaryPollutant } from '../types/index.js';

/** Application metadata */
export const APP_NAME = 'AeroShield AI' as const;
export const APP_VERSION = '1.1.0' as const;
export const APP_DESCRIPTION =
  'Autonomous Urban Air Quality Defense Engine — GenAI-powered smog & pollution assistant for families & communities' as const;

/**
 * EPA Standard AQI Breakpoint Table for PM2.5.
 * Source: EPA AQI Technical Assistance Document, 2024 revision.
 * Each entry: [C_low, C_high, I_low, I_high]
 */
export const PM25_AQI_BREAKPOINTS: ReadonlyArray<
  readonly [number, number, number, number]
> = [
  [0.0, 9.0, 0, 50],       // Good
  [9.1, 35.4, 51, 100],    // Moderate
  [35.5, 55.4, 101, 150],  // Unhealthy for Sensitive Groups
  [55.5, 125.4, 151, 200], // Unhealthy
  [125.5, 225.4, 201, 300], // Very Unhealthy
  [225.5, 325.4, 301, 400], // Hazardous (lower)
  [325.5, 500.4, 401, 500], // Hazardous (upper)
] as const;

/** AQI category thresholds mapping */
export const AQI_CATEGORIES: ReadonlyArray<
  { readonly min: number; readonly max: number; readonly category: AqiCategory; readonly color: string; readonly textColor: string }
> = [
  { min: 0,   max: 50,  category: 'Good',                          color: '#22c55e', textColor: '#052e16' },
  { min: 51,  max: 100, category: 'Moderate',                      color: '#eab308', textColor: '#422006' },
  { min: 101, max: 150, category: 'Unhealthy for Sensitive Groups', color: '#f97316', textColor: '#1c0a00' },
  { min: 151, max: 200, category: 'Unhealthy',                     color: '#ef4444', textColor: '#fef2f2' },
  { min: 201, max: 300, category: 'Very Unhealthy',                color: '#a855f7', textColor: '#faf5ff' },
  { min: 301, max: 500, category: 'Hazardous',                     color: '#7f1d1d', textColor: '#fee2e2' },
] as const;

/**
 * Berkeley Earth PM2.5-to-cigarette equivalence constant.
 * 22 µg/m³ averaged over 24 hours ≈ 1 cigarette smoked.
 * Source: Berkeley Earth Air Quality Report, Richard Muller & Robert Rohde.
 */
export const BERKELEY_EARTH_CIGARETTE_CONSTANT = 22 as const;

/**
 * Tidal volume for average adult breathing (liters per breath).
 * Used in particulate inhalation mass calculation.
 */
export const TIDAL_VOLUME_LITERS = 0.5 as const;

/**
 * Resting breathing rate (breaths per minute for adult at rest).
 */
export const BREATHING_RATE_PER_MINUTE = 15 as const;

/**
 * Hours per day for particulate exposure calculation.
 */
export const EXPOSURE_HOURS_PER_DAY = 24 as const;

/**
 * CADR efficiency coefficient for MERV-13 filter in a Corsi-Rosenthal box.
 * Accounts for bypass fraction and filter resistance.
 */
export const CR_BOX_EFFICIENCY_COEFFICIENT = 0.72 as const;

/**
 * Standard box fan free-air flow rate in m³/hour (20-inch box fan).
 */
export const BOX_FAN_CFM = 2000 as const;

/** Cubic feet per minute to m³/hour conversion factor */
export const CFM_TO_M3H = 1.699 as const;

/** Days per year constant for annual calculations */
export const DAYS_PER_YEAR = 365 as const;

/** Minimum safe AQI for outdoor exercise (sensitive groups) */
export const SAFE_AQI_EXERCISE_THRESHOLD = 100 as const;

/** Minimum safe AQI for outdoor exercise (healthy adults) */
export const SAFE_AQI_HEALTHY_THRESHOLD = 150 as const;

/**
 * Winter thermal inversion hours — smog is typically worst during early morning.
 * During these hours, pollutants are trapped near the surface.
 */
export const WINTER_INVERSION_PEAK_HOURS: readonly number[] = [5, 6, 7, 8, 9, 20, 21, 22, 23] as const;

/**
 * Winter safe window hours — mid-day when solar heating breaks the inversion.
 */
export const WINTER_SAFE_HOURS: readonly number[] = [12, 13, 14, 15] as const;

/** Primary pollutant display labels */
export const POLLUTANT_LABELS: Readonly<Record<PrimaryPollutant, string>> = {
  'PM2.5': 'Fine Particulate Matter (PM₂.₅)',
  'PM10':  'Coarse Particulate Matter (PM₁₀)',
  'NO2':   'Nitrogen Dioxide (NO₂)',
  'O3':    'Ground-Level Ozone (O₃)',
  'CO':    'Carbon Monoxide (CO)',
  'SO2':   'Sulfur Dioxide (SO₂)',
} as const;

/** High risk group display labels */
export const HIGH_RISK_LABELS: Readonly<Record<string, string>> = {
  children:         'Children (under 12)',
  elderly:          'Elderly (65+)',
  asthma:           'Asthma patients',
  copd:             'COPD patients',
  heart_disease:    'Cardiovascular conditions',
  outdoor_workers:  'Outdoor workers',
  pregnant:         'Pregnant individuals',
} as const;

/** Gemini model identifier */
export const GEMINI_MODEL = 'gemini-2.0-flash' as const;

/** Session storage key for API key (never persisted in localStorage) */
export const API_KEY_SESSION_KEY = 'aeroshield_gemini_key' as const;

/** Minimum acceptable API key length for format validation (security guard) */
export const MIN_API_KEY_LENGTH = 20 as const;

/** Maximum input length for user prompts (XSS / prompt injection guard) */
export const MAX_INPUT_LENGTH = 2000 as const;

/** ICS calendar format constants */
export const ICS_PRODID = '-//AeroShield AI//Urban Air Quality Defense Engine//EN' as const;
export const ICS_VERSION = '2.0' as const;

/**
 * Corsi-Rosenthal DIY purifier cost constants (INR, 2026 Indian market).
 * Updated annually — sources: Amazon India, Flipkart hardware listings.
 */
/** MERV-13 20×20 filter unit cost in INR */
export const CR_FILTER_COST_INR = 850 as const;
/** Crompton/Havells 20-inch box fan cost in INR */
export const CR_FAN_COST_INR = 2200 as const;
/** Aluminium HVAC tape roll cost in INR */
export const CR_TAPE_COST_INR = 150 as const;
/** Commercial-grade equivalent HEPA purifier cost in INR (Dyson/Philips tier) */
export const CR_COMMERCIAL_HEPA_COST_INR = 25000 as const;

/** WHO 24-hour PM2.5 safe guideline value in µg/m³ (2021 revision) */
export const WHO_PM25_SAFE_UGM3 = 5 as const;

/** Room area threshold (m²) above which a 5-filter CR box build is recommended */
export const CR_LARGE_ROOM_THRESHOLD_SQM = 30 as const;
