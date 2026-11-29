/**
 * @fileoverview Interactive Direct Impact Simulator component for AeroShield AI.
 * Enables families and communities to toggle lifestyle and IAQ interventions,
 * instantly recalculating direct health, carbon, and financial returns.
 *
 * @module components/ImpactSimulator
 */

import { useState, useMemo, memo, useCallback, type ReactNode } from 'react';
import { Sliders, CheckCircle2 } from 'lucide-react';
import { BERKELEY_EARTH_CIGARETTE_CONSTANT } from '../constants/index.js';

/** Represents a single intervention option in the Impact Simulator */
export interface ImpactIntervention {
  readonly id: string;
  readonly title: string;
  readonly category: 'iaq_hack' | 'routine' | 'sustainable_alt' | 'community';
  readonly targetScope: 'family' | 'community';
  readonly pm25ReductionUgM3: number;
  readonly co2SavedKgYear: number;
  readonly inrSavedYear: number;
  readonly description: string;
}

/** All available impact interventions — exported for use in tests and other components */
export const INTERVENTIONS: readonly ImpactIntervention[] = [
  {
    id: 'cr_purifier',
    title: 'Deploy DIY Corsi-Rosenthal Box Fan Purifier',
    category: 'iaq_hack',
    targetScope: 'family',
    pm25ReductionUgM3: 65,
    co2SavedKgYear: 120,
    inrSavedYear: 21450,
    description: '4× MERV-13 filter cube + 20" fan delivers 2,447 m³/hr CADR at 86% lower cost than HEPA.',
  },
  {
    id: 'diurnal_ventilation',
    title: 'Seal Windows & Time Diurnal Ventilation (12:00–15:00)',
    category: 'routine',
    targetScope: 'family',
    pm25ReductionUgM3: 40,
    co2SavedKgYear: 80,
    inrSavedYear: 4500,
    description: 'Exploits mid-day solar heating dispersal; prevents ground inversion particulate infiltration.',
  },
  {
    id: 'induction_cooking',
    title: 'Shift to Induction Cooking from Gas Stove',
    category: 'sustainable_alt',
    targetScope: 'family',
    pm25ReductionUgM3: 35,
    co2SavedKgYear: 310,
    inrSavedYear: 3200,
    description: 'Eliminates indoor nitrogen dioxide (NO₂) and ultrafine soot during severe winter smog.',
  },
  {
    id: 'ev_carpool_commute',
    title: 'Staggered Commute & Metro / EV Carpool Shift',
    category: 'routine',
    targetScope: 'family',
    pm25ReductionUgM3: 25,
    co2SavedKgYear: 680,
    inrSavedYear: 36000,
    description: 'Avoids 08:00 peak traffic smog and eliminates single-occupancy tailpipe emissions.',
  },
  {
    id: 'society_dg_curfew',
    title: 'Housing Society Diesel Generator Curfew',
    category: 'community',
    targetScope: 'community',
    pm25ReductionUgM3: 85,
    co2SavedKgYear: 2400,
    inrSavedYear: 85000,
    description: 'Bans backup diesel generator runtime during severe smog in favor of shared battery storage.',
  },
  {
    id: 'community_green_barrier',
    title: 'Society Green Buffer & Bio-retention Perimeter',
    category: 'community',
    targetScope: 'community',
    pm25ReductionUgM3: 30,
    co2SavedKgYear: 450,
    inrSavedYear: 12000,
    description: 'Evergreen foliage and vertical plant barriers capture particulate matter before reaching balconies.',
  },
];

interface ImpactSimulatorProps {
  /** Baseline PM2.5 level for contextual relative calculations. */
  readonly basePm25: number;
}

/**
 * Calculates quantified returns of selected family & community interventions.
 *
 * @param props - Component props containing the baseline PM2.5 level.
 * @returns ReactNode representing the interactive impact simulator.
 */
function ImpactSimulatorComponent({ basePm25 }: ImpactSimulatorProps): ReactNode {
  const [activeScope, setActiveScope] = useState<'family' | 'community'>('family');
  const [selectedIds, setSelectedIds] = useState<ReadonlySet<string>>(
    () => new Set(['cr_purifier', 'diurnal_ventilation', 'induction_cooking'])
  );

  /**
   * Toggles an intervention on or off in the selected set.
   * Wrapped in useCallback to prevent unnecessary child re-renders.
   *
   * @param id - The intervention ID to toggle.
   */
  const toggleIntervention = useCallback((id: string): void => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  const visibleInterventions = useMemo(
    () => INTERVENTIONS.filter((item) => item.targetScope === activeScope),
    [activeScope]
  );

  const metrics = useMemo(() => {
    let totalPm25Reduction = 0;
    let totalCo2Saved = 0;
    let totalInrSaved = 0;

    for (const item of INTERVENTIONS) {
      if (selectedIds.has(item.id)) {
        totalPm25Reduction += item.pm25ReductionUgM3;
        totalCo2Saved += item.co2SavedKgYear;
        totalInrSaved += item.inrSavedYear;
      }
    }

    const cigarettesAvoidedPerDay = totalPm25Reduction / BERKELEY_EARTH_CIGARETTE_CONSTANT;
    const cigarettesAvoidedPerYear = Math.round(cigarettesAvoidedPerDay * 365);
    const estimatedCleanIndoorPm25 = Math.max(0, basePm25 - totalPm25Reduction);

    return {
      totalPm25Reduction,
      cigarettesAvoidedPerDay,
      cigarettesAvoidedPerYear,
      totalCo2Saved,
      totalInrSaved,
      estimatedCleanIndoorPm25,
    };
  }, [selectedIds, basePm25]);

  return (
    <article className="card" aria-label="Interactive Direct Impact & ROI Simulator" style={{ marginTop: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
        <div>
          <h2 className="section-heading" style={{ margin: 0 }}>
            <Sliders size={16} aria-hidden="true" style={{ display: 'inline', marginRight: '6px' }} />
            Interactive Direct Impact ROI Simulator
          </h2>
          <p style={{ fontSize: '0.825rem', color: 'var(--color-text-muted)', marginTop: '0.25rem' }}>
            Toggle lifestyle hacks &amp; community measures to see live calculated health, carbon, and financial returns.
          </p>
        </div>

        {/* Scope Selector: Family vs Community */}
        <div style={{ display: 'flex', gap: '0.5rem', background: 'rgba(15, 23, 42, 0.6)', padding: '0.25rem', borderRadius: 'var(--radius-md)' }}>
          <button
            type="button"
            className={`btn ${activeScope === 'family' ? 'btn-primary' : 'btn-ghost'}`}
            style={{ fontSize: '0.8rem', padding: '0.4rem 0.85rem' }}
            onClick={() => setActiveScope('family')}
            aria-pressed={activeScope === 'family'}
            aria-label="Filter interventions by family household scope"
          >
            👨‍👩‍👧 Family Scope
          </button>
          <button
            type="button"
            className={`btn ${activeScope === 'community' ? 'btn-primary' : 'btn-ghost'}`}
            style={{ fontSize: '0.8rem', padding: '0.4rem 0.85rem' }}
            onClick={() => setActiveScope('community')}
            aria-pressed={activeScope === 'community'}
            aria-label="Filter interventions by residential community scope"
          >
            🏘️ Community Scope
          </button>
        </div>
      </div>

      {/* Quantified Return Summary Cards */}
      <div className="grid-3" style={{ marginBottom: '1.5rem' }}>
        <div className="card" style={{ background: 'rgba(16, 185, 129, 0.08)', border: '1px solid rgba(16, 185, 129, 0.25)', textAlign: 'center', padding: '1rem' }}>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--color-emerald)', lineHeight: 1 }}>
            −{metrics.totalPm25Reduction} µg/m³
          </div>
          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--color-emerald)', textTransform: 'uppercase', marginTop: '0.5rem' }}>
            PM₂.₅ Exposure Cut
          </div>
          <div style={{ fontSize: '0.72rem', color: 'var(--color-text-muted)', marginTop: '0.25rem' }}>
            Indoor level: {metrics.estimatedCleanIndoorPm25.toFixed(0)} µg/m³
          </div>
        </div>

        <div className="card" style={{ background: 'rgba(6, 182, 212, 0.08)', border: '1px solid rgba(6, 182, 212, 0.25)', textAlign: 'center', padding: '1rem' }}>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--color-cyan)', lineHeight: 1 }}>
            {metrics.cigarettesAvoidedPerYear.toLocaleString()}
          </div>
          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--color-cyan)', textTransform: 'uppercase', marginTop: '0.5rem' }}>
            Cigs Inhaled Avoided / Yr
          </div>
          <div style={{ fontSize: '0.72rem', color: 'var(--color-text-muted)', marginTop: '0.25rem' }}>
            ~{metrics.cigarettesAvoidedPerDay.toFixed(1)} cigs per day saved
          </div>
        </div>

        <div className="card" style={{ background: 'rgba(245, 158, 11, 0.08)', border: '1px solid rgba(245, 158, 11, 0.25)', textAlign: 'center', padding: '1rem' }}>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--color-amber)', lineHeight: 1 }}>
            ₹{metrics.totalInrSaved.toLocaleString()}
          </div>
          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--color-amber)', textTransform: 'uppercase', marginTop: '0.5rem' }}>
            Annual Financial Savings
          </div>
          <div style={{ fontSize: '0.72rem', color: 'var(--color-text-muted)', marginTop: '0.25rem' }}>
            &amp; {metrics.totalCo2Saved.toLocaleString()} kg CO₂ emissions prevented
          </div>
        </div>
      </div>

      {/* Interactive Toggle List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {visibleInterventions.map((item) => {
          const isSelected = selectedIds.has(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => toggleIntervention(item.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0.875rem 1.25rem',
                borderRadius: 'var(--radius-md)',
                border: isSelected ? '1px solid var(--color-cyan)' : '1px solid rgba(148, 163, 184, 0.12)',
                background: isSelected ? 'rgba(6, 182, 212, 0.08)' : 'rgba(15, 23, 42, 0.5)',
                textAlign: 'left',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
              }}
              aria-pressed={isSelected}
              aria-label={`${item.title} — ${isSelected ? 'Selected' : 'Unselected'}. Click to toggle.`}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                <CheckCircle2
                  size={20}
                  color={isSelected ? 'var(--color-cyan)' : 'var(--color-text-muted)'}
                  aria-hidden="true"
                />
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem', color: isSelected ? 'var(--color-text-primary)' : 'var(--color-text-secondary)' }}>
                    {item.title}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)', marginTop: '0.2rem' }}>
                    {item.description}
                  </div>
                </div>
              </div>

              <div style={{ textAlign: 'right', flexShrink: 0, marginLeft: '1rem' }}>
                <span className="badge" style={{ background: 'rgba(16, 185, 129, 0.15)', color: 'var(--color-emerald)', fontSize: '0.75rem' }}>
                  −{item.pm25ReductionUgM3} µg PM₂.₅
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </article>
  );
}

const ImpactSimulator = memo(ImpactSimulatorComponent);
export default ImpactSimulator;
