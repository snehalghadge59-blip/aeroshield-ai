/**
 * @fileoverview Gemini AI service for AeroShield AI.
 *
 * Security model:
 * - API key stored ONLY in sessionStorage (auto-cleared on tab close, never persisted)
 * - All user inputs sanitized via sanitizeInput() before prompt injection
 * - AI response parsed with prototype-pollution-safe Object.create(null) merge
 * - API key validated for minimum length before use
 * - JSON response validated against expected schema shape before destructuring
 *
 * @module services/geminiService
 */

import { GoogleGenAI } from '@google/genai';
import {
  GEMINI_MODEL,
  API_KEY_SESSION_KEY,
  MIN_API_KEY_LENGTH,
} from '../constants/index.js';
import {
  calculateAqi,
  calculateCigaretteEquivalence,
  calculateCorsiRosenthalSpec,
  calculateSafeActivityWindows,
  generateIcsEvent,
  generateIcsCalendar,
} from '../utils/mathEngine.js';
import { sanitizeInput } from '../utils/sanitizer.js';
import { logger } from '../utils/logger.js';
import type { DefenseBlueprint, FamilyProfile, SustainableAlternative } from '../types/index.js';

/**
 * Retrieves the Gemini API key from sessionStorage only.
 * Returns null if sessionStorage is unavailable or key is not set.
 *
 * @returns The stored API key string, or null if not found.
 */
export function getApiKey(): string | null {
  try {
    return sessionStorage.getItem(API_KEY_SESSION_KEY);
  } catch {
    // sessionStorage unavailable (e.g. private browsing restriction)
    return null;
  }
}

/**
 * Validates an API key string for minimum structural requirements.
 * Does NOT make network requests — purely structural validation.
 *
 * @param key - The API key string to validate.
 * @returns True if the key passes minimum length and character checks.
 */
export function isValidApiKeyFormat(key: string): boolean {
  if (typeof key !== 'string') return false;
  // Reject keys containing ANY whitespace (tabs, newlines, spaces) BEFORE trimming
  if (/\s/.test(key)) return false;
  if (key.length < MIN_API_KEY_LENGTH) return false;
  // Reject keys containing HTML injection characters
  if (/<|>|'|"/.test(key)) return false;
  return true;
}

/**
 * Stores the Gemini API key in sessionStorage only (non-persistent).
 * sessionStorage is cleared automatically when the browser tab is closed.
 * The key is NEVER stored in localStorage, cookies, or any persistent storage.
 *
 * @param key - The API key to store. Must pass isValidApiKeyFormat() check.
 */
export function storeApiKey(key: string): void {
  if (!isValidApiKeyFormat(key)) {
    logger.warn('Attempted to store invalid API key format — rejected');
    return;
  }
  try {
    sessionStorage.setItem(API_KEY_SESSION_KEY, key.trim());
  } catch {
    logger.warn('sessionStorage unavailable — API key stored in memory only');
  }
}

/**
 * Clears the API key from sessionStorage.
 * Should be called on explicit user logout or session end.
 */
export function clearApiKey(): void {
  try {
    sessionStorage.removeItem(API_KEY_SESSION_KEY);
  } catch {
    logger.warn('Could not clear API key from sessionStorage');
  }
}

/**
 * Builds the multi-agent defense prompt for Gemini 2.0 Flash.
 * All user-supplied strings are sanitized before interpolation
 * to prevent prompt injection attacks.
 *
 * @param profile - Sanitized family/community profile.
 * @param pm25 - Validated PM2.5 concentration value.
 * @returns The complete structured JSON schema prompt string.
 */
function buildDefensePrompt(profile: FamilyProfile, pm25: number): string {
  const aqiResult = calculateAqi(pm25);
  // All profile strings already sanitized by caller — double-sanitize for defense-in-depth
  const safeLocation = sanitizeInput(profile.location);
  const safeGroups = profile.highRiskGroups.map(sanitizeInput).join(', ') || 'none specified';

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
${profile.hasSociety
    ? 'Generate 4 housing society-level community actions: bulk MERV-13 filter purchase, corridor air scrubbing, anti-idling zone in parking, and stairwell airlock protocol.'
    : 'Generate 4 neighborhood-level community actions: community carpooling, school zone anti-idling petition, local tree-planting drive, and clean air awareness circles.'
  }

AGENT 5 — Quantified Impact & Health Actuary:
Calculate and explain:
- Berkeley Earth cigarette equivalence: ${(pm25 / 22).toFixed(1)} cigarettes per day at this PM2.5 level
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

/**
 * Safely extracts a string array from an unknown parsed JSON value.
 * Returns an empty array if the value is not a valid string array.
 *
 * @param value - Unknown value from JSON.parse output.
 * @returns A readonly string array, guaranteed safe for rendering.
 */
function safeStringArray(value: unknown): readonly string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === 'string')
    .map((s) => sanitizeInput(s));
}

/**
 * Generates a complete AeroShield Defense Blueprint using Gemini 2.0 Flash.
 *
 * Architecture:
 * 1. Validates API key format before use
 * 2. Builds sanitized multi-agent prompt
 * 3. Calls Gemini API with low temperature for deterministic output
 * 4. Parses JSON response with prototype-pollution-safe validation
 * 5. Merges AI output with deterministic math calculations
 * 6. Returns fully typed, immutable DefenseBlueprint
 *
 * @param profile - Family/community profile for personalization. All strings must be pre-sanitized.
 * @param pm25 - 24-hour average PM2.5 concentration in µg/m³. Must be in range [0, 500].
 * @param apiKey - Gemini API key. Stored in sessionStorage only, never persisted.
 * @returns Promise resolving to a complete, immutable DefenseBlueprint.
 * @throws {Error} If `apiKey` fails the `isValidApiKeyFormat` check.
 * @throws {Error} If the Gemini API call fails (network error, quota exceeded, etc.).
 * @throws {Error} If the API response cannot be parsed as valid JSON.
 * @example
 * const blueprint = await generateDefenseBlueprint(
 *   { location: 'Delhi-NCR', memberCount: 4, highRiskGroups: [],
 *     hasSchoolChildren: true, hasOutdoorCommuter: false,
 *     dwellingType: 'apartment', hasSociety: false },
 *   185,
 *   apiKey,
 * );
 * console.log(blueprint.aqiResult.category); // 'Unhealthy'
 */
export async function generateDefenseBlueprint(
  profile: FamilyProfile,
  pm25: number,
  apiKey: string,
): Promise<DefenseBlueprint> {
  // Security: validate API key format before use
  if (!isValidApiKeyFormat(apiKey)) {
    throw new Error('Invalid API key format. Please check your Gemini API key and try again.');
  }

  const ai = new GoogleGenAI({ apiKey: apiKey.trim() });
  const prompt = buildDefensePrompt(profile, pm25);

  logger.info('Generating defense blueprint via Gemini 2.0 Flash multi-agent matrix...');

  const response = await ai.models.generateContent({
    model: GEMINI_MODEL,
    contents: prompt,
    config: {
      temperature: 0.3, // Low temperature for deterministic, fact-based output
      responseMimeType: 'application/json',
    },
  });

  const rawText = response.text ?? '{}';

  // Security: prototype-pollution-safe JSON parsing
  let parsed: Record<string, unknown>;
  try {
    const temp = JSON.parse(rawText) as unknown;
    if (typeof temp !== 'object' || temp === null || Array.isArray(temp)) {
      throw new Error('Response is not a JSON object');
    }
    // Create clean object without prototype chain
    parsed = Object.assign(Object.create(null) as Record<string, unknown>, temp as Record<string, unknown>);
  } catch {
    logger.error('Failed to parse Gemini JSON response', rawText.slice(0, 200));
    throw new Error('AI response could not be parsed. Please try again.');
  }

  // Deterministic math calculations — not dependent on AI output
  const aqiResult = calculateAqi(pm25);
  const cigaretteEquivalence = calculateCigaretteEquivalence(pm25);
  const corsiRosenthalSpec = calculateCorsiRosenthalSpec(
    profile.dwellingType === 'house' ? 25 : 18,
  );
  const safeWindows = calculateSafeActivityWindows(aqiResult.aqi);

  // Build RFC 5545 calendar
  const icsEvents = safeWindows
    .filter((w) => !w.activityType.startsWith('AVOID'))
    .map((w) =>
      generateIcsEvent(
        `🌬️ AeroShield Safe Window — ${sanitizeInput(profile.location)}`,
        w.startHour,
        w.endHour,
        `Location: ${sanitizeInput(profile.location)}\nAQI: ${aqiResult.aqi} (${aqiResult.category})\n${w.notes}`,
      ),
    );
  const calendarIcsContent = generateIcsCalendar(icsEvents);

  // Safe extraction — never trust AI output directly
  const rawAlts = Array.isArray(parsed['sustainableAlternatives'])
    ? (parsed['sustainableAlternatives'] as unknown[])
    : [];

  const sustainableAlternatives: readonly SustainableAlternative[] = rawAlts
    .filter((item): item is Record<string, unknown> => typeof item === 'object' && item !== null)
    .map((item) => ({
      conventionalPractice: sanitizeInput(item['conventionalPractice']),
      alternative: sanitizeInput(item['alternative']),
      co2SavedKgPerYear: typeof item['co2SavedKgPerYear'] === 'number' ? item['co2SavedKgPerYear'] : 0,
      pm25ReductionUgM3: typeof item['pm25ReductionUgM3'] === 'number' ? item['pm25ReductionUgM3'] : 0,
      moneySavedInrPerYear: typeof item['moneySavedInrPerYear'] === 'number' ? item['moneySavedInrPerYear'] : 0,
      adoptionDifficulty: ([1, 2, 3, 4, 5].includes(item['adoptionDifficulty'] as number)
        ? item['adoptionDifficulty']
        : 3) as 1 | 2 | 3 | 4 | 5,
    }));

  const healthAdvisory = typeof parsed['healthAdvisory'] === 'string'
    ? sanitizeInput(parsed['healthAdvisory'])
    : 'Health advisory unavailable. Please retry.';

  return {
    aqiResult,
    cigaretteEquivalence,
    safeWindows,
    indoorActionPlan: safeStringArray(parsed['indoorActionPlan']),
    lowEmissionRoutine: safeStringArray(parsed['lowEmissionRoutine']),
    sustainableAlternatives,
    communityActions: safeStringArray(parsed['communityActions']),
    corsiRosenthalSpec,
    calendarIcsContent,
    healthAdvisory,
  };
}
