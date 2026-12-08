import React from 'react';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';

/**
 * Clean KPI stat card matching the reference layout:
 * Crisp white card, subtle border, icon + muted label on top, bold metric below.
 */
export default function KpiCard({
  label,
  value,
  delta,
  positive = true,
  subtext,
  icon: Icon,
}) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 hover:shadow-md transition-shadow flex flex-col justify-between">
      <div className="flex items-center gap-2 mb-2.5">
        {Icon && <Icon className="w-4 h-4 text-slate-400 shrink-0" />}
        <span className="text-xs font-medium text-slate-500 truncate">{label}</span>
      </div>

      <div className="flex items-baseline justify-between gap-2">
        <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          {value}
        </div>
        {delta && (
          <span
            className={`inline-flex items-center gap-0.5 text-xs font-semibold ${
              positive ? 'text-emerald-600' : 'text-rose-600'
            }`}
          >
            {positive ? (
              <ArrowUpRight className="w-3.5 h-3.5" />
            ) : (
              <ArrowDownRight className="w-3.5 h-3.5" />
            )}
            {delta}
          </span>
        )}
      </div>

      {subtext && <div className="text-[11px] text-slate-400 mt-1.5">{subtext}</div>}
    </div>
  );
}
