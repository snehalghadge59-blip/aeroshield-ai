/**
 * @fileoverview CustomBlueprintForm component for AeroShield AI.
 *
 * Renders the custom blueprint generation form: Gemini API key input,
 * location, PM2.5 concentration, household member count, household profile
 * toggles, and the generate submit button.
 *
 * Extracted from LandingForm to enforce single-responsibility principle.
 * Each field group carries full ARIA semantics for screen reader compatibility.
 *
 * Accessibility:
 * - `<form>` with `aria-label`
 * - All required fields carry `aria-required="true"` and `aria-invalid`
 * - Helper text linked via `aria-describedby`
 * - Toggle buttons carry `aria-pressed` state
 * - Fieldset/legend groups the toggle buttons semantically
 * - `autocomplete` attributes on inputs for browser autofill assistance
 *
 * @module components/CustomBlueprintForm
 */

import { type ReactNode } from 'react';
import { Wind, MapPin, Users } from 'lucide-react';
import type { LandingFormState } from './LandingForm.js';

/**
 * Props for CustomBlueprintForm.
 */
export interface CustomBlueprintFormProps {
  /** Current form state values. */
  readonly state: LandingFormState;
  /** Stored API key (from sessionStorage), null if none. */
  readonly storedKey: string | null;
  /** Whether the generate action is currently in progress. */
  readonly isGenerating: boolean;
  /**
   * Called when any form field value changes.
   * @param field - The LandingFormState field key to update.
   * @param value - The new value for that field.
   */
  readonly onFieldChange: (field: keyof LandingFormState, value: string | boolean) => void;
  /**
   * Called when the form is submitted.
   * @returns void
   */
  readonly onGenerate: () => void;
}

/**
 * Custom defense blueprint generation form.
 *
 * Contains all controlled inputs for the live blueprint workflow:
 * API key, location, PM2.5 value, household size, household profile toggles,
 * and the submit button.
 *
 * @param props - CustomBlueprintFormProps.
 * @returns The custom form ReactNode.
 * @example
 * <CustomBlueprintForm
 *   state={state}
 *   storedKey={null}
 *   isGenerating={false}
 *   onFieldChange={handleFieldChange}
 *   onGenerate={handleGenerate}
 * />
 */
export default function CustomBlueprintForm({
  state,
  storedKey,
  isGenerating,
  onFieldChange,
  onGenerate,
}: CustomBlueprintFormProps): ReactNode {
  /** Whether the location field is invalid (error present and field empty). */
  const locationInvalid = state.error !== null && !state.location;
  /** Whether the PM2.5 field is invalid (error present and field empty). */
  const pm25Invalid = state.error !== null && !state.pm25;

  return (
    <section aria-labelledby="custom-form-heading">
      <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
        <h2
          id="custom-form-heading"
          style={{ color: 'var(--color-text-primary)', marginBottom: '0.5rem' }}
        >
          <Wind
            size={20}
            style={{ display: 'inline', color: 'var(--color-cyan)', marginRight: '0.5rem' }}
            aria-hidden="true"
          />
          Generate Custom Defense Blueprint
        </h2>
        <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>
          Enter your location, air quality data, and family profile for a personalized plan.
        </p>
      </div>

      <div className="card" style={{ maxWidth: '640px', margin: '0 auto' }}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onGenerate();
          }}
          aria-label="Custom defense blueprint generation form"
          noValidate
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {/* API Key */}
            <div className="form-group">
              <label className="form-label" htmlFor="api-key">
                Gemini API Key{' '}
                {storedKey && (
                  <span style={{ color: 'var(--color-emerald)' }} aria-label="API key already stored">
                    ✓ Stored
                  </span>
                )}
              </label>
              <input
                id="api-key"
                type="password"
                className="form-input"
                placeholder={storedKey ? '••••••••••••••••••••• (stored)' : 'Enter your Gemini API key'}
                value={state.apiKeyInput}
                onChange={(e) => onFieldChange('apiKeyInput', e.target.value)}
                autoComplete="off"
                spellCheck={false}
                aria-describedby="api-key-hint"
                aria-required={!storedKey}
              />
              <p id="api-key-hint" style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                Stored only in sessionStorage — cleared automatically when you close the tab.
                Your key is never sent to any server other than Google&#39;s Gemini API.
              </p>
            </div>

            {/* Location + PM2.5 */}
            <div className="grid-2" style={{ gap: '0.75rem' }}>
              <div className="form-group">
                <label className="form-label" htmlFor="location">
                  <MapPin size={12} style={{ display: 'inline', marginRight: '4px' }} aria-hidden="true" />
                  Location / City{' '}
                  <span aria-label="required" style={{ color: 'var(--color-rose)' }}>*</span>
                </label>
                <input
                  id="location"
                  type="text"
                  className="form-input"
                  placeholder="e.g., Delhi-NCR, India"
                  value={state.location}
                  onChange={(e) => onFieldChange('location', e.target.value)}
                  maxLength={100}
                  aria-required="true"
                  aria-invalid={locationInvalid ? 'true' : 'false'}
                  autoComplete="address-level2"
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="pm25">
                  PM2.5 Concentration (µg/m³){' '}
                  <span aria-label="required" style={{ color: 'var(--color-rose)' }}>*</span>
                </label>
                <input
                  id="pm25"
                  type="number"
                  className="form-input"
                  placeholder="e.g., 185"
                  min={0}
                  max={500}
                  value={state.pm25}
                  onChange={(e) => onFieldChange('pm25', e.target.value)}
                  aria-required="true"
                  aria-invalid={pm25Invalid ? 'true' : 'false'}
                  aria-describedby="pm25-hint"
                  autoComplete="off"
                />
                <p id="pm25-hint" style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)' }}>
                  Range: 0–500 µg/m³. Check AQI apps like IQAir or CPCB for your city.
                </p>
              </div>
            </div>

            {/* Member Count */}
            <div className="form-group">
              <label className="form-label" htmlFor="member-count">
                <Users size={12} style={{ display: 'inline', marginRight: '4px' }} aria-hidden="true" />
                Household Members
              </label>
              <input
                id="member-count"
                type="number"
                className="form-input"
                min={1}
                max={20}
                value={state.memberCount}
                onChange={(e) => onFieldChange('memberCount', e.target.value)}
                aria-describedby="member-hint"
                autoComplete="off"
              />
              <p id="member-hint" style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)' }}>
                Enter number of people in your household (1–20).
              </p>
            </div>

            {/* Profile Toggles */}
            <fieldset style={{ border: 'none', padding: 0 }}>
              <legend className="form-label" style={{ marginBottom: '0.5rem' }}>
                Household Profile (select all that apply)
              </legend>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                <button
                  type="button"
                  className={`btn ${state.hasSchoolChildren ? 'btn-primary' : 'btn-ghost'}`}
                  style={{ fontSize: '0.8rem', padding: '0.375rem 0.875rem' }}
                  onClick={() => onFieldChange('hasSchoolChildren', !state.hasSchoolChildren)}
                  aria-pressed={state.hasSchoolChildren}
                >
                  🎒 School-age children
                </button>
                <button
                  type="button"
                  className={`btn ${state.hasOutdoorCommuter ? 'btn-primary' : 'btn-ghost'}`}
                  style={{ fontSize: '0.8rem', padding: '0.375rem 0.875rem' }}
                  onClick={() => onFieldChange('hasOutdoorCommuter', !state.hasOutdoorCommuter)}
                  aria-pressed={state.hasOutdoorCommuter}
                >
                  🚶 Outdoor commuter
                </button>
                <button
                  type="button"
                  className={`btn ${state.hasSociety ? 'btn-primary' : 'btn-ghost'}`}
                  style={{ fontSize: '0.8rem', padding: '0.375rem 0.875rem' }}
                  onClick={() => onFieldChange('hasSociety', !state.hasSociety)}
                  aria-pressed={state.hasSociety}
                >
                  🏘️ Housing society
                </button>
                <button
                  type="button"
                  className={`btn ${state.dwellingType === 'house' ? 'btn-primary' : 'btn-ghost'}`}
                  style={{ fontSize: '0.8rem', padding: '0.375rem 0.875rem' }}
                  onClick={() =>
                    onFieldChange(
                      'dwellingType',
                      state.dwellingType === 'apartment' ? 'house' : 'apartment',
                    )
                  }
                  aria-pressed={state.dwellingType === 'house'}
                  aria-label={`Dwelling type: currently ${state.dwellingType}. Click to toggle.`}
                >
                  🏠 {state.dwellingType === 'house' ? 'House' : 'Apartment'}
                </button>
              </div>
            </fieldset>

            {/* Generate Button */}
            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', justifyContent: 'center', padding: '0.875rem' }}
              disabled={isGenerating}
              aria-label="Generate personalized defense blueprint using Gemini AI"
            >
              {isGenerating ? (
                <>
                  <div className="spinner" aria-hidden="true" />
                  <span>Generating Blueprint...</span>
                </>
              ) : (
                <span>⚡ Generate Defense Blueprint</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
