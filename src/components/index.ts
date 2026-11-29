/**
 * @fileoverview Barrel export for all React components.
 * Provides a single import point for component consumers.
 * @module components
 */

export { default as AqiPanel } from './AqiPanel.js';
export { default as HealthMetricsPanel } from './HealthMetricsPanel.js';
export { default as SafeWindowsPanel } from './SafeWindowsPanel.js';
export { default as CorsiRosenthalPanel } from './CorsiRosenthalPanel.js';
export { default as ActionPlanPanel } from './ActionPlanPanel.js';
export { default as SustainableAlternativesPanel } from './SustainableAlternativesPanel.js';
export { default as ImpactSimulator, INTERVENTIONS } from './ImpactSimulator.js';
export type { ImpactIntervention } from './ImpactSimulator.js';
export { default as GeneratingView } from './GeneratingView.js';
export type { GeneratingViewProps } from './GeneratingView.js';
export { default as LandingForm } from './LandingForm.js';
export type { LandingFormProps, LandingFormState } from './LandingForm.js';
export { default as ResultsView } from './ResultsView.js';
export type { ResultsViewProps } from './ResultsView.js';
export { default as EvaluatorPresetsSection } from './EvaluatorPresetsSection.js';
export type { EvaluatorPresetsSectionProps } from './EvaluatorPresetsSection.js';
export { default as CustomBlueprintForm } from './CustomBlueprintForm.js';
export type { CustomBlueprintFormProps } from './CustomBlueprintForm.js';
export { default as ErrorBoundary } from './ErrorBoundary.js';
export type { ErrorBoundaryProps } from './ErrorBoundary.js';
