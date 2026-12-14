import React from 'react';

const VARIANTS = {
  primary: 'bg-[#0F766E] text-white hover:bg-[#115E59] shadow-sm border border-transparent',
  secondary: 'bg-[#0F172A] text-white hover:bg-slate-800 shadow-sm border border-transparent',
  outline: 'bg-white text-[#1E293B] border border-[#E2E8F0] hover:bg-slate-50',
  ghost: 'bg-transparent text-[#64748B] hover:bg-slate-100 hover:text-[#1E293B] border border-transparent',
  danger: 'bg-[#DC2626] text-white hover:bg-red-700 shadow-sm border border-transparent',
  soft: 'bg-[#CCFBF1] text-[#0F766E] hover:bg-teal-200/70 border border-teal-200',
};

const SIZES = {
  xs: 'px-2.5 py-1 text-xs rounded-lg',
  sm: 'px-3 py-1.5 text-xs rounded-lg',
  md: 'px-4 py-2 text-sm rounded-xl',
  lg: 'px-5 py-2.5 text-sm rounded-xl',
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  disabled = false,
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 font-semibold transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-[#0F766E]/30 disabled:cursor-not-allowed disabled:opacity-50 ${
        VARIANTS[variant] || VARIANTS.primary
      } ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
