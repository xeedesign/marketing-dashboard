import React from 'react';

export function ScoreRing({ label, score, color = '#0D9488' }) {
  const radius = 32;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, Number(score) || 0));
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative w-20 h-20 flex items-center justify-center">
        <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80">
          <circle
            cx="40"
            cy="40"
            r={radius}
            fill="none"
            stroke="#E2E8F0"
            strokeWidth="7"
          />
          <circle
            cx="40"
            cy="40"
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth="7"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
          />
        </svg>
        <span className="absolute text-base font-bold text-slate-900">{clamped}</span>
      </div>
      <span className="text-xs font-medium text-slate-600 text-center">{label}</span>
    </div>
  );
}

export function BudgetBarChart({ companies }) {
  const maxBudget = Math.max(...companies.map((c) => Math.max(c.budget, c.spent, 100)), 1000);

  return (
    <div className="space-y-4">
      {companies.map((company) => {
        const budgetPct = Math.round((company.budget / maxBudget) * 100);
        const spentPct = Math.round((company.spent / maxBudget) * 100);
        const utilization = company.budget > 0 ? Math.round((company.spent / company.budget) * 100) : 0;

        return (
          <div key={company.id} className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 font-semibold text-slate-800">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: company.brandColor }}
                />
                {company.name}
              </div>
              <span className="text-slate-500">
                ${company.spent.toLocaleString()} / ${company.budget.toLocaleString()} ({utilization}%)
              </span>
            </div>
            <div className="relative h-3 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="absolute inset-y-0 left-0 rounded-full opacity-25"
                style={{ width: `${budgetPct}%`, backgroundColor: company.brandColor }}
              />
              <div
                className="absolute inset-y-0 left-0 rounded-full transition-all duration-500"
                style={{ width: `${spentPct}%`, backgroundColor: company.brandColor }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
