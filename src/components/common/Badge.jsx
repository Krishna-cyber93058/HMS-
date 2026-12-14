import React from 'react';

const VARIANT_CLASSES = {
  teal: 'bg-[#CCFBF1] text-[#0F766E] border-[#99F6E4]',
  success: 'bg-emerald-50 text-[#16A34A] border-emerald-200',
  warning: 'bg-amber-50 text-[#D97706] border-amber-200',
  danger: 'bg-red-50 text-[#DC2626] border-red-200',
  info: 'bg-sky-50 text-[#0284C7] border-sky-200',
  navy: 'bg-slate-900 text-white border-slate-800',
  neutral: 'bg-slate-100 text-[#475569] border-[#E2E8F0]',
};

export function Badge({ children, variant = 'neutral', className = '', dot = false }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.neutral
      } ${className}`}
    >
      {dot && (
        <span
          className={`h-1.5 w-1.5 rounded-full ${
            variant === 'success'
              ? 'bg-[#16A34A]'
              : variant === 'warning'
                ? 'bg-[#D97706]'
                : variant === 'danger'
                  ? 'bg-[#DC2626]'
                  : variant === 'info'
                    ? 'bg-[#0284C7]'
                    : variant === 'teal'
                      ? 'bg-[#0F766E]'
                      : 'bg-slate-400'
          }`}
        />
      )}
      {children}
    </span>
  );
}

export function getStatusVariant(status) {
  const s = String(status || '').toLowerCase();
  if (['paid', 'completed', 'available', 'on duty', 'normal', 'given', 'dispensed'].includes(s)) return 'success';
  if (['pending', 'scheduled', 'cleaning', 'partial', 'due', 'warning', 'observation', 'sample collected', 'yellow - urgent'].includes(s)) return 'warning';
  if (['cancelled', 'expired', 'critical', 'high', 'low', 'red - resuscitation', 'maintenance', 'on leave', 'under stabilization'].includes(s)) return 'danger';
  if (['checked-in', 'in consultation', 'in progress', 'occupied', 'on trip', 'orange - emergent', 'stat'].includes(s)) return 'info';
  return 'neutral';
}
