/**
 * @fileoverview Barrel export for all utility modules.
 * Provides a single import point for utils consumers.
 * @module utils
 */

export { sanitizeInput, validateNumber, sanitizeLocation } from './sanitizer.js';
export { logger } from './logger.js';
export {
  calculateAqi,
  calculateCigaretteEquivalence,
  calculateCorsiRosenthalSpec,
  calculateSafeActivityWindows,
  formatIcsTimestamp,
  generateIcsEvent,
  generateIcsCalendar,
} from './mathEngine.js';
