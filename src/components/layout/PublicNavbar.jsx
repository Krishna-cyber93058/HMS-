import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  PhoneCall,
  Ambulance,
  Clock,
  MapPin,
  Lock,
  Menu,
  X,
  FileText,
  CalendarPlus,
  UserRound,
} from 'lucide-react';
import { HospitalLogo } from '../common/HospitalLogo';
import { Button } from '../common/Button';
import { useHospital } from '../../context/HospitalContext';
import { useAuth } from '../../context/AuthContext';

export function PublicNavbar({ onOpenReportLookup, onOpenBooking }) {
  const { settings } = useHospital();
  const { isAuthenticated, user } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { label: 'Home', href: '#top' },
    { label: 'Departments', href: '#departments' },
    { label: 'Doctors', href: '#doctors' },
    { label: 'Lab & Packages', href: '#diagnostics' },
    { label: 'Pharmacy', href: '#pharmacy' },
    { label: 'Contact', href: '#contact' },
  ];

  return (
    <header className="sticky top-0 z-40 w-full shadow-sm">
      {/* Top Emergency Utility Bar */}
      <div className="bg-[#0F172A] text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 text-xs">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <a
              href="tel:108"
              className="inline-flex items-center gap-1.5 font-bold text-red-400 hover:text-red-300"
            >
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-500 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#DC2626]" />
              </span>
              24x7 Emergency: {settings.emergencyHelpline} | {settings.tollFree}
            </a>
            <span className="hidden items-center gap-1.5 text-slate-300 md:inline-flex">
              <Ambulance className="h-3.5 w-3.5 text-[#CCFBF1]" />
              ALS Cardiac Ambulance Desk Ready
            </span>
            <span className="hidden items-center gap-1.5 text-slate-300 lg:inline-flex">
              <Clock className="h-3.5 w-3.5 text-[#CCFBF1]" />
              OPD: 08:00 AM – 08:00 PM
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-1 text-slate-300 sm:inline-flex">
              <MapPin className="h-3.5 w-3.5 text-[#CCFBF1]" />
              Sector 14, Gurugram
            </span>
            <Link
              to={isAuthenticated && user?.role === 'Patient' ? '/patient-portal' : '/login?tab=patient'}
              className="inline-flex items-center gap-1.5 rounded-lg border border-teal-400/40 bg-teal-950/60 px-2.5 py-1 font-semibold text-[#CCFBF1] transition hover:bg-[#0F766E] hover:text-white"
            >
              <UserRound className="h-3 w-3" />
              {isAuthenticated && user?.role === 'Patient' ? `My Portal (${user.uhid})` : 'Patient Login'}
            </Link>
            <Link
              to={isAuthenticated && user?.role !== 'Patient' ? '/dashboard' : '/login'}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F766E] px-2.5 py-1 font-semibold text-white transition hover:bg-[#115E59]"
            >
              <Lock className="h-3 w-3" />
              {isAuthenticated && user?.role !== 'Patient' ? `Dashboard (${user?.role})` : 'Staff Login'}
            </Link>
          </div>
        </div>
      </div>

      {/* Main Sticky Navigation */}
      <div className="border-b border-[#E2E8F0] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
          <a href="#top" className="shrink-0">
            <HospitalLogo />
          </a>

          <nav className="hidden items-center gap-6 lg:flex">
            {navLinks.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className="text-sm font-semibold text-[#1E293B] transition hover:text-[#0F766E]"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="hidden items-center gap-2 md:flex">
            <Button variant="outline" size="sm" onClick={onOpenReportLookup}>
              <FileText className="h-4 w-4 text-[#0284C7]" />
              Lab Reports
            </Button>
            <Button variant="primary" size="sm" onClick={onOpenBooking}>
              <CalendarPlus className="h-4 w-4" />
              Book OPD
            </Button>
            <Link to={isAuthenticated && user?.role === 'Patient' ? '/patient-portal' : '/login?tab=patient'}>
              <Button variant="soft" size="sm">
                <UserRound className="h-4 w-4" />
                Patient Login
              </Button>
            </Link>
            <Link to={isAuthenticated && user?.role !== 'Patient' ? '/dashboard' : '/login'}>
              <Button variant="secondary" size="sm">
                Staff Portal
              </Button>
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="rounded-lg border border-[#E2E8F0] p-2 text-[#0F172A] lg:hidden"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="border-t border-[#E2E8F0] bg-white px-4 py-4 lg:hidden">
            <div className="flex flex-col gap-3">
              {navLinks.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-2 py-1.5 text-sm font-semibold text-[#1E293B] hover:bg-slate-50 hover:text-[#0F766E]"
                >
                  {item.label}
                </a>
              ))}
              <div className="mt-2 grid grid-cols-2 gap-2 border-t border-[#E2E8F0] pt-3 sm:grid-cols-4">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenReportLookup?.();
                  }}
                >
                  <FileText className="h-4 w-4" /> Lab Reports
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenBooking?.();
                  }}
                >
                  <CalendarPlus className="h-4 w-4" /> Book OPD
                </Button>
                <Link to={isAuthenticated && user?.role === 'Patient' ? '/patient-portal' : '/login?tab=patient'} className="w-full">
                  <Button variant="soft" size="sm" className="w-full">
                    <UserRound className="h-4 w-4" /> Patient Login
                  </Button>
                </Link>
                <Link to={isAuthenticated && user?.role !== 'Patient' ? '/dashboard' : '/login'} className="w-full">
                  <Button variant="secondary" size="sm" className="w-full">
                    <PhoneCall className="h-4 w-4" /> Staff Portal
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
