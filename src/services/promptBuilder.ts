/**
 * @fileoverview Gemini prompt builder for AeroShield AI.
 *
 * Separates prompt construction from API orchestration (single-responsibility).
 * All user-supplied strings are sanitized before interpolation to prevent
 * prompt injection attacks.
 *
 * @module services/promptBuilder
 * @see {@link module:services/geminiService} for the API orchestrator that calls this.
 */

import { calculateAqi } from '../utils/mathEngine.js';
import { sanitizeInput } from '../utils/sanitizer.js';
import type { FamilyProfile } from '../types/index.js';

/**
 * Builds the multi-agent defense prompt for Gemini 2.0 Flash.
 *
 * The prompt instructs Gemini to act as a 5-agent cognitive matrix:
 * 1. Atmospheric Chrono-Agent — diurnal inversion analysis
 * 2. IAQ Bio-Architect — indoor air quality hacks
 * 3. Low-Emission Routine Synthesizer — hourly daily routine
 * 4. Community Action Coordinator — society/neighbourhood actions
 * 5. Quantified Impact & Health Actuary — cigarette equivalence and savings
 *
 * @param profile - Sanitized family/community profile.
 * @param pm25 - Validated PM2.5 concentration value in µg/m³.
 * @returns The complete structured JSON schema prompt string.
 * @example
 * const prompt = buildDefensePrompt(
 *   { location: 'Delhi-NCR', memberCount: 4, highRiskGroups: [],
 *     hasSchoolChildren: true, hasOutdoorCommuter: false,
 *     dwellingType: 'apartment', hasSociety: false },
 *   185,
 * );
 */
export function buildDefensePrompt(profile: FamilyProfile, pm25: number): string {
  const aqiResult = calculateAqi(pm25);
  // All profile strings already sanitized by caller — double-sanitize for defense-in-depth
  const safeLocation = sanitizeInput(profile.location);
  const safeGroups = profile.highRiskGroups.map(sanitizeInput).join(', ') || 'none specified';
  const cigaretteEquiv = (pm25 / 22).toFixed(1);

  const communityAgent = profile.hasSociety
    ? 'Generate 4 housing society-level community actions: bulk MERV-13 filter purchase, corridor air scrubbing, anti-idling zone in parking, and stairwell airlock protocol.'
    : 'Generate 4 neighborhood-level community actions: community carpooling, school zone anti-idling petition, local tree-planting drive, and clean air awareness circles.';

  return `You are AeroShield AI, an Autonomous Urban Air Quality Defense Engine.
You operate as a Multi-Agent Cognitive Matrix. For the following family profile and air quality data,
synthesize a complete defense blueprint by acting as ALL 5 specialized agents simultaneously.

CURRENT AIR QUALITY DATA:
- Location: ${safeLocation}
- PM2.5 Concentration: ${pm25} µg/m³ (24-hour average)
- Calculated AQI: ${aqiResult.aqi} (${aqiResult.category})
- Season: Winter (thermal inversion conditions apply)

FAMILY PROFILE:
- Members: ${profile.memberCount} people
- High-risk groups present: ${safeGroups}
- Has school-age children: ${profile.hasSchoolChildren}
- Has outdoor commuter: ${profile.hasOutdoorCommuter}
- Dwelling type: ${profile.dwellingType}
- Part of housing society: ${profile.hasSociety}

AGENT 1 — Atmospheric Chrono-Agent:
Analyze the diurnal winter thermal inversion pattern for this location.
Identify the peak pollution hours (nocturnal inversion: 05:00–09:00 and 20:00–23:00).
Identify the safest mid-day window (12:00–15:00 when solar heating breaks the inversion).
Explain WHY the inversion occurs in simple terms for a family.

AGENT 2 — IAQ Bio-Architect:
Generate 5 specific indoor air quality hacks for this dwelling type, including:
- DIY Corsi-Rosenthal box fan air purifier using MERV-13 filters (mention it costs ~85% less than commercial HEPA)
- Window sealing with weatherstripping and draft snakes
- Indoor plants that act as bio-filters (Peace Lily, Spider Plant, Areca Palm)
- Optimal indoor humidity range (40–60%) to minimize particulate suspension
- Cooking hood usage during winter smog to prevent indoor NO2 spikes

AGENT 3 — Low-Emission Routine Synthesizer:
Create a specific hour-by-hour winter smog daily routine from 05:00 to 23:00.
Include: commute alternatives (cycling indoors, work-from-home requests, electric/EV preference),
school drop-off protocol, exercise timing, and cooking habits.

AGENT 4 — Community Action Coordinator:
${communityAgent}

AGENT 5 — Quantified Impact & Health Actuary:
Calculate and explain:
- Berkeley Earth cigarette equivalence: ${cigaretteEquiv} cigarettes per day at this PM2.5 level
- 3 sustainable alternatives with specific CO2 savings and cost savings in INR

Respond with ONLY a valid JSON object (no markdown, no code blocks) matching this EXACT schema:
{
  "indoorActionPlan": ["string (5 items)"],
  "lowEmissionRoutine": ["string (8 items — specific hourly schedule)"],
  "communityActions": ["string (4 items)"],
  "sustainableAlternatives": [
    {
      "conventionalPractice": "string",
      "alternative": "string",
      "co2SavedKgPerYear": number,
      "pm25ReductionUgM3": number,
      "moneySavedInrPerYear": number,
      "adoptionDifficulty": 1
    }
  ],
  "healthAdvisory": "string (2–3 sentences, plain language, specific to this family)"
}`;
}
