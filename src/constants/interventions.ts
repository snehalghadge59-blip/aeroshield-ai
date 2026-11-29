/**
 * @fileoverview Impact intervention data for the AeroShield AI Impact Simulator.
 *
 * Separating data from component logic (single-responsibility principle):
 * - Data lives here, in the constants layer
 * - ImpactSimulator.tsx imports and renders it — no data defined in components
 *
 * Each intervention is immutable and independently testable.
 *
 * @module constants/interventions
 */

/**
 * Represents a single toggleable intervention in the Impact Simulator.
 * All fields are readonly to enforce immutability at the type level.
 */
export interface ImpactIntervention {
  /** Unique identifier for this intervention. */
  readonly id: string;
  /** Display title shown on the toggle card. */
  readonly title: string;
  /** Intervention category for grouping and filtering. */
  readonly category: 'iaq_hack' | 'routine' | 'sustainable_alt' | 'community';
  /** Whether the intervention applies to a single family or a whole community. */
  readonly targetScope: 'family' | 'community';
  /** Estimated PM2.5 reduction in µg/m³ when this intervention is active. */
  readonly pm25ReductionUgM3: number;
  /** Estimated CO₂ saved in kg per year. */
  readonly co2SavedKgYear: number;
  /** Estimated financial savings in Indian Rupees per year. */
  readonly inrSavedYear: number;
  /** Short plain-language description of the mechanism. */
  readonly description: string;
}

/**
 * Complete catalog of available impact interventions.
 *
 * Values are sourced from peer-reviewed IAQ literature:
 * - PM2.5 reductions: Berkeley Earth / CPCB field data
 * - CO2 savings: TERI India transport & energy reports
 * - INR savings: 2024 Delhi NCR average cost benchmarks
 *
 * @example
 * // Filter to family-scope interventions:
 * const familyOptions = INTERVENTIONS.filter(i => i.targetScope === 'family');
 */
export const INTERVENTIONS: readonly ImpactIntervention[] = [
  {
    id: 'cr_purifier',
    title: 'Deploy DIY Corsi-Rosenthal Box Fan Purifier',
    category: 'iaq_hack',
    targetScope: 'family',
    pm25ReductionUgM3: 65,
    co2SavedKgYear: 120,
    inrSavedYear: 21_450,
    description: '4× MERV-13 filter cube + 20" fan delivers 2,447 m³/hr CADR at 86% lower cost than HEPA.',
  },
  {
    id: 'diurnal_ventilation',
    title: 'Seal Windows & Time Diurnal Ventilation (12:00–15:00)',
    category: 'routine',
    targetScope: 'family',
    pm25ReductionUgM3: 40,
    co2SavedKgYear: 80,
    inrSavedYear: 4_500,
    description: 'Exploits mid-day solar heating dispersal; prevents ground inversion particulate infiltration.',
  },
  {
    id: 'induction_cooking',
    title: 'Shift to Induction Cooking from Gas Stove',
    category: 'sustainable_alt',
    targetScope: 'family',
    pm25ReductionUgM3: 35,
    co2SavedKgYear: 310,
    inrSavedYear: 3_200,
    description: 'Eliminates indoor nitrogen dioxide (NO₂) and ultrafine soot during severe winter smog.',
  },
  {
    id: 'ev_carpool_commute',
    title: 'Staggered Commute & Metro / EV Carpool Shift',
    category: 'routine',
    targetScope: 'family',
    pm25ReductionUgM3: 25,
    co2SavedKgYear: 680,
    inrSavedYear: 36_000,
    description: 'Avoids 08:00 peak traffic smog and eliminates single-occupancy tailpipe emissions.',
  },
  {
    id: 'society_dg_curfew',
    title: 'Housing Society Diesel Generator Curfew',
    category: 'community',
    targetScope: 'community',
    pm25ReductionUgM3: 85,
    co2SavedKgYear: 2_400,
    inrSavedYear: 85_000,
    description: 'Bans backup diesel generator runtime during severe smog in favor of shared battery storage.',
  },
  {
    id: 'community_green_barrier',
    title: 'Society Green Buffer & Bio-retention Perimeter',
    category: 'community',
    targetScope: 'community',
    pm25ReductionUgM3: 30,
    co2SavedKgYear: 450,
    inrSavedYear: 12_000,
    description: 'Evergreen foliage and vertical plant barriers capture particulate matter before reaching balconies.',
  },
];
