import React, { useState } from 'react';
import { buildPlanRulesDisplay } from '../utils/planRulesDisplayUtils';

/**
 * Read-only Plan Rules & Constraints for entity plans (master plan rules — not editable here).
 */
export default function PlanRulesAndConstraintsReadOnly({
  plan,
  pricingOption = null,
  className = '',
  compact = false,
  defaultExpanded = true,
}) {
  const rules = buildPlanRulesDisplay(plan, pricingOption);
  const [expanded, setExpanded] = useState(defaultExpanded);

  if (!rules) return null;

  return (
    <div
      className={`rounded-xl border border-slate-200/90 bg-slate-50/90 text-left ${compact ? 'p-3' : 'p-4'} ${className}`}
    >
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setExpanded((v) => !v);
        }}
        className="flex w-full items-center justify-between gap-2 text-left"
      >
        <span className={`font-bold text-slate-800 ${compact ? 'text-xs' : 'text-sm'}`}>
          Plan Rules & Constraints
        </span>
        <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 shrink-0">
          {expanded ? 'Hide' : 'View'}
        </span>
      </button>
      <p className={`text-slate-500 mt-1 ${compact ? 'text-[10px]' : 'text-xs'}`}>
        Set by WorkLeisure on your master plan — read only. Choose a pricing option above to see
        what applies.
      </p>

      {expanded && (
        <div className={`mt-3 space-y-3 ${compact ? 'text-xs' : 'text-sm'} text-slate-800`}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div className="rounded-lg bg-white/80 border border-slate-100 px-3 py-2">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Plan tier</p>
              <p className="font-semibold">{rules.tierLabel}</p>
            </div>
            {rules.maxCoveredGuests != null && (
              <div className="rounded-lg bg-white/80 border border-slate-100 px-3 py-2">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Max covered guests
                </p>
                <p className="font-semibold">{rules.maxCoveredGuests}</p>
              </div>
            )}
            {rules.showHours && rules.maxCoveredHours != null && (
              <div className="rounded-lg bg-white/80 border border-slate-100 px-3 py-2 sm:col-span-2">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Max covered hours (free trial)
                </p>
                <p className="font-semibold">{rules.maxCoveredHours} hours per cycle</p>
              </div>
            )}
          </div>

          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
              Access & constraints
            </p>
            <ul className="space-y-1.5">
              {rules.capabilities.map(({ key, label, enabled }) => (
                <li key={key} className="flex items-start gap-2">
                  <span
                    className={`mt-0.5 shrink-0 font-bold ${enabled ? 'text-emerald-600' : 'text-slate-300'}`}
                    aria-hidden
                  >
                    {enabled ? '✓' : '—'}
                  </span>
                  <span className={enabled ? 'text-slate-800' : 'text-slate-400 line-through decoration-slate-300'}>
                    {label}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
