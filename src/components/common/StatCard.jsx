import React from 'react';

const TONE_MAP = {
  teal: { bg: 'bg-[#CCFBF1]', text: 'text-[#0F766E]', border: 'border-teal-200' },
  emerald: { bg: 'bg-emerald-50', text: 'text-[#16A34A]', border: 'border-emerald-200' },
  amber: { bg: 'bg-amber-50', text: 'text-[#D97706]', border: 'border-amber-200' },
  crimson: { bg: 'bg-red-50', text: 'text-[#DC2626]', border: 'border-red-200' },
  sky: { bg: 'bg-sky-50', text: 'text-[#0284C7]', border: 'border-sky-200' },
  navy: { bg: 'bg-slate-100', text: 'text-[#0F172A]', border: 'border-slate-200' },
};

export function StatCard({ title, value, subtitle, icon: Icon, tone = 'teal', trend, onClick }) {
  const colors = TONE_MAP[tone] || TONE_MAP.teal;
  return (
    <div
      onClick={onClick}
      className={`rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:p-5 shadow-clinical transition ${
        onClick ? 'cursor-pointer hover:border-[#0F766E]/40 hover:shadow-md' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">{title}</p>
          <p className="mt-1.5 text-2xl font-extrabold tracking-tight text-[#0F172A]">{value}</p>
        </div>
        {Icon && (
          <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${colors.bg} ${colors.text} ${colors.border}`}>
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
      {(subtitle || trend) && (
        <div className="mt-3 flex items-center justify-between gap-2 text-xs">
          <span className="truncate text-[#64748B]">{subtitle}</span>
          {trend && <span className={`font-semibold ${colors.text}`}>{trend}</span>}
        </div>
      )}
    </div>
  );
}
