/**
 * @fileoverview Scientific mathematical engine for AeroShield AI.
 * Implements EPA AQI piecewise linear interpolation and
 * Berkeley Earth PM2.5-to-cigarette equivalence formula.
 * All formulas are sourced from verified public health authorities.
 */

import {
  PM25_AQI_BREAKPOINTS,
  AQI_CATEGORIES,
  BERKELEY_EARTH_CIGARETTE_CONSTANT,
  TIDAL_VOLUME_LITERS,
  BREATHING_RATE_PER_MINUTE,
  EXPOSURE_HOURS_PER_DAY,
  DAYS_PER_YEAR,
  BOX_FAN_CFM,
  CFM_TO_M3H,
  CR_BOX_EFFICIENCY_COEFFICIENT,
  WINTER_INVERSION_PEAK_HOURS,
  WINTER_SAFE_HOURS,
  CR_FILTER_COST_INR,
  CR_FAN_COST_INR,
  CR_TAPE_COST_INR,
  CR_COMMERCIAL_HEPA_COST_INR,
  CR_LARGE_ROOM_THRESHOLD_SQM,
} from '../constants/index.js';

import type {
  AqiResult,
  CigaretteEquivalence,
  CorsiRosenthalSpec,
  SafeActivityWindow,
  AqiCategory,
} from '../types/index.js';

/**
 * Calculates the AQI from a PM2.5 concentration using the
 * EPA piecewise linear interpolation formula:
 *
 *   AQI = ((I_high - I_low) / (C_high - C_low)) × (C - C_low) + I_low
 *
 * @param pm25 - 24-hour average PM2.5 concentration in µg/m³
 * @returns Full AqiResult with category, color, and metadata
 * @example
 * const result = calculateAqi(85);
 * // result.aqi === 163, result.category === 'Unhealthy'
 */
export function calculateAqi(pm25: number): AqiResult {
  // Clamp to valid range
  const concentration = Math.max(0, Math.min(pm25, 500.4));

  // Find the matching breakpoint bracket
  const bracket = PM25_AQI_BREAKPOINTS.find(
    ([cLow, cHigh]) => concentration >= cLow && concentration <= cHigh,
  );

  let aqi: number;
  if (!bracket) {
    // Beyond table range — cap at 500
    aqi = 500;
  } else {
    const [cLow, cHigh, iLow, iHigh] = bracket;
    // EPA piecewise linear interpolation
    aqi = Math.round(
      ((iHigh - iLow) / (cHigh - cLow)) * (concentration - cLow) + iLow,
    );
  }

  // Find matching category
  const categoryEntry = AQI_CATEGORIES.find(
    (c) => aqi >= c.min && aqi <= c.max,
  ) ?? AQI_CATEGORIES[AQI_CATEGORIES.length - 1];

  return {
    aqi,
    category: categoryEntry.category as AqiCategory,
    concentration,
    pollutant: 'PM2.5',
    color: categoryEntry.color,
    textColor: categoryEntry.textColor,
  };
}

/**
 * Calculates Berkeley Earth PM2.5-to-cigarette equivalence.
 *
 * Formula: Cigarettes per Day = PM2.5_avg / 22
 * Source: Berkeley Earth Air Quality Report — Richard Muller & Robert Rohde.
 *
 * Also calculates tidal volume particulate inhalation mass:
 *   ΔM = V_tidal (L) × f_breath (min⁻¹) × t_hours × 60 × PM2.5 (µg/m³) × 0.001 (m³/L)
 *
 * @param pm25Average - Average 24-hour PM2.5 concentration in µg/m³
 * @returns CigaretteEquivalence calculation result
 */
export function calculateCigaretteEquivalence(
  pm25Average: number,
): CigaretteEquivalence {
  const cigarettesPerDay = pm25Average / BERKELEY_EARTH_CIGARETTE_CONSTANT;
  const cigarettesPerYear = cigarettesPerDay * DAYS_PER_YEAR;

  // Tidal volume breathing model (m³ = L × 0.001)
  const totalVolumeBreathedM3 =
    TIDAL_VOLUME_LITERS *
    0.001 *
    BREATHING_RATE_PER_MINUTE *
    EXPOSURE_HOURS_PER_DAY *
    60;

  // PM2.5 is in µg/m³, so inhaled mass = volume × concentration
  const particulateMassInhaledUg = totalVolumeBreathedM3 * pm25Average;

  return {
    pm25Average,
    cigarettesPerDay: parseFloat(cigarettesPerDay.toFixed(2)),
    cigarettesPerYear: parseFloat(cigarettesPerYear.toFixed(1)),
    particulateMassInhaledUg: parseFloat(particulateMassInhaledUg.toFixed(2)),
  };
}

/**
 * Calculates CADR (Clean Air Delivery Rate) for a Corsi-Rosenthal DIY box.
 *
 * CADR_total = Q_fan × η_filter × (1 − bypass_fraction)
 *
 * For a 4-filter MERV-13 20-inch box fan build, bypass ≈ 0.07
 *
 * @param roomAreaSqM - Target room area in square meters
 * @returns Full CorsiRosenthalSpec with CADR, costs, and build instructions
 */
export function calculateCorsiRosenthalSpec(
  roomAreaSqM: number,
): CorsiRosenthalSpec {
  // Fan free-air flow in m³/hr
  const fanFlowM3h = BOX_FAN_CFM * CFM_TO_M3H;

  // Apply MERV-13 efficiency coefficient (accounts for bypass & resistance)
  const cadrM3PerHour = Math.round(fanFlowM3h * CR_BOX_EFFICIENCY_COEFFICIENT);

  // Filter count based on room size (larger rooms need 5-filter cube build)
  const filterCount = roomAreaSqM > CR_LARGE_ROOM_THRESHOLD_SQM ? 5 : 4;
  const filterSizeInches = filterCount === 5 ? '20x20x2' : '20x20x1';
  const fanDiameterInches = 20;

  // Cost estimates in INR — see CR_* constants (sources: Amazon India, Flipkart)
  const estimatedCostInr = filterCount * CR_FILTER_COST_INR + CR_FAN_COST_INR + CR_TAPE_COST_INR;
  const commercialEquivalentCostInr = CR_COMMERCIAL_HEPA_COST_INR;
  const savingsPercent = Math.round(
    ((commercialEquivalentCostInr - estimatedCostInr) /
      commercialEquivalentCostInr) *
      100,
  );

  const buildSteps: readonly string[] = [
    '1. Gather materials: ' + filterCount + ' MERV-13 ' + filterSizeInches + ' filters, 1 × ' + fanDiameterInches + '" box fan, aluminum HVAC tape, cardboard.',
    '2. Arrange ' + (filterCount - 1) + ' filters in a cube orientation with airflow arrows pointing INWARD on all sides.',
    '3. Use the remaining filter as the top cap if using 5-filter design, or use cardboard for the top of a 4-filter square build.',
    '4. Seal ALL gaps between filters tightly with aluminum HVAC tape — no air gaps allowed.',
    '5. Place the box fan on top with airflow direction blowing UPWARD (out of the box).',
    '6. Tape the fan to the filter assembly on all 4 sides to prevent bypass air.',
    '7. Power on and verify: hold tissue near base — it should be pulled strongly inward on all sides.',
    '8. Replace filters every 3–6 months or when filter turns dark grey.',
    '9. NEVER run fan facing down — this reverses airflow and bypasses the filters entirely.',
  ] as const;

  return {
    roomAreaSqM,
    filterCount,
    filterSizeInches,
    fanDiameterInches,
    cadrM3PerHour,
    estimatedCostInr,
    commercialEquivalentCostInr,
    savingsPercent,
    buildSteps,
  };
}

/**
 * Determines safe outdoor activity windows based on winter thermal inversion patterns.
 *
 * During winter inversions, cold air traps pollutants near ground level during
 * early morning (05:00–09:00) and again after sunset (20:00–23:00).
 * Mid-day solar heating (12:00–15:00) breaks the inversion temporarily.
 *
 * @param aqiValue - Current AQI reading
 * @returns Array of safe activity windows with recommendations
 */
export function calculateSafeActivityWindows(
  aqiValue: number,
): readonly SafeActivityWindow[] {
  const windows: SafeActivityWindow[] = [];

  // Mid-day window — always present, activity type scales with AQI severity
  windows.push({
    startHour: WINTER_SAFE_HOURS[0],
    endHour: WINTER_SAFE_HOURS[WINTER_SAFE_HOURS.length - 1],
    activityType: aqiValue <= 100
      ? 'Outdoor exercise, school activities, grocery trips'
      : aqiValue <= 300
        ? 'Essential errands only — minimize exertion outdoors'
        : 'EMERGENCY INDOOR SHELTER — no outdoor activity. Open windows only if indoor > outdoor AQI.',
    relativeAqiReduction: aqiValue <= 300 ? '30–45% lower than morning peak' : 'No safe outdoor window — AQI Hazardous',
    notes: aqiValue <= 300
      ? 'Solar heating between 12:00–15:00 disperses the nocturnal thermal inversion layer. This is the daily optimal window.'
      : 'AQI is Hazardous (>300). All outdoor activity should be suspended. Run DIY Corsi-Rosenthal purifiers continuously. Seal doors and windows with draft strips.',
  });

  // Early morning danger window — peak thermal inversion + combustion emissions
  const worstHourStart = WINTER_INVERSION_PEAK_HOURS[0];
  const worstHourEnd = WINTER_INVERSION_PEAK_HOURS[4];
  windows.push({
    startHour: worstHourStart,
    endHour: worstHourEnd,
    activityType: 'AVOID all outdoor activity — thermal inversion peak',
    relativeAqiReduction: '40–60% higher than afternoon values',
    notes: 'Nocturnal boundary layer traps combustion emissions from vehicles, heating, and industry at ground level. School drop-offs during this period represent the most dangerous daily exposure for children.',
  });

  return windows;
}

/**
 * Formats a Date object to RFC 5545 ICS timestamp format (UTC).
 *
 * @param date - JavaScript Date object
 * @returns ICS-formatted timestamp string (e.g., "20241215T090000Z")
 */
export function formatIcsTimestamp(date: Date): string {
  const pad = (n: number): string => n.toString().padStart(2, '0');
  return (
    date.getUTCFullYear().toString() +
    pad(date.getUTCMonth() + 1) +
    pad(date.getUTCDate()) +
    'T' +
    pad(date.getUTCHours()) +
    pad(date.getUTCMinutes()) +
    pad(date.getUTCSeconds()) +
    'Z'
  );
}

/**
 * Generates a valid RFC 5545 .ics calendar event string for the safe exposure window.
 *
 * @param title - Event title
 * @param startHour - Start hour (24-hour format)
 * @param endHour - End hour (24-hour format)
 * @param description - Event description
 * @returns ICS VEVENT string block
 */
export function generateIcsEvent(
  title: string,
  startHour: number,
  endHour: number,
  description: string,
): string {
  const now = new Date();
  const tomorrow = new Date(now);
  tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
  tomorrow.setUTCHours(startHour, 0, 0, 0);

  const endTime = new Date(tomorrow);
  endTime.setUTCHours(endHour, 0, 0, 0);

  const dtstamp = formatIcsTimestamp(now);
  const dtstart = formatIcsTimestamp(tomorrow);
  const dtend = formatIcsTimestamp(endTime);
  const uid = `aeroshield-${Date.now()}-${Math.random().toString(36).slice(2)}@aeroshield.ai`;

  return [
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${dtstamp}`,
    `DTSTART:${dtstart}`,
    `DTEND:${dtend}`,
    `SUMMARY:${title}`,
    `DESCRIPTION:${description.replace(/\n/g, '\\n')}`,
    'STATUS:CONFIRMED',
    'END:VEVENT',
  ].join('\r\n');
}

/**
 * Generates a complete RFC 5545 .ics calendar file content.
 *
 * @param events - Array of VEVENT strings from generateIcsEvent
 * @returns Full .ics file content as string
 */
export function generateIcsCalendar(events: readonly string[]): string {
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//AeroShield AI//Urban Air Quality Defense Engine//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    ...events,
    'END:VCALENDAR',
  ].join('\r\n');
}
