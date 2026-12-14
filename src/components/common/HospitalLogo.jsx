import React from 'react';

export function HospitalLogo({ variant = 'light', compact = false }) {
  const isDarkBg = variant === 'dark';
  return (
    <div className="flex items-center gap-2.5 select-none">
      <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0F766E] text-white shadow-sm ring-1 ring-white/15">
        <svg viewBox="0 0 32 32" className="h-6 w-6" fill="none" aria-hidden="true">
          <rect x="13" y="5" width="6" height="22" rx="1.5" fill="currentColor" />
          <rect x="5" y="13" width="22" height="6" rx="1.5" fill="currentColor" />
          <path
            d="M7 16h4l2-3.5L16 20l2.5-6 1.5 2H25"
            stroke="#CCFBF1"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      {!compact && (
        <div className="leading-tight">
          <div className={`text-base font-bold tracking-tight ${isDarkBg ? 'text-white' : 'text-[#0F172A]'}`}>
            Arogya<span className="text-[#0F766E]">Care</span>
          </div>
          <div className={`text-[10px] font-semibold uppercase tracking-wider ${isDarkBg ? 'text-slate-400' : 'text-[#64748B]'}`}>
            Multispeciality HMS
          </div>
        </div>
      )}
    </div>
  );
}
