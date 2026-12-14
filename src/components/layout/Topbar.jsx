import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Menu,
  Search,
  Bell,
  LogOut,
  Clock,
  AlertTriangle,
  FlaskConical,
  Pill,
  BedDouble,
  UserRound,
  RotateCcw,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useHospital } from '../../context/HospitalContext';
import { Badge } from '../common/Badge';

export function Topbar({ onOpenMobileNav }) {
  const { user, logout } = useAuth();
  const { patients, appointments, labOrders, invoices, alerts, resetAllDemoData } = useHospital();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const [istTime, setIstTime] = useState('');

  const searchRef = useRef(null);
  const bellRef = useRef(null);

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      setIstTime(
        now.toLocaleTimeString('en-IN', {
          timeZone: 'Asia/Kolkata',
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
        })
      );
    };
    tick();
    const id = setInterval(tick, 30000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) setSearchFocused(false);
      if (bellRef.current && !bellRef.current.contains(e.target)) setBellOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const results = [];

    patients
      .filter((p) => p.name.toLowerCase().includes(q) || p.uhid.toLowerCase().includes(q) || p.phone.includes(q))
      .slice(0, 3)
      .forEach((p) =>
        results.push({ type: 'Patient', title: p.name, sub: `${p.uhid} • ${p.phone}`, to: '/dashboard/patients' })
      );

    appointments
      .filter((a) => a.id.toLowerCase().includes(q) || a.token.toLowerCase().includes(q) || a.patientName.toLowerCase().includes(q))
      .slice(0, 2)
      .forEach((a) =>
        results.push({ type: 'OPD', title: `${a.token} — ${a.patientName}`, sub: `${a.doctor} (${a.status})`, to: '/dashboard/appointments' })
      );

    labOrders
      .filter((l) => l.id.toLowerCase().includes(q) || l.barcode.toLowerCase().includes(q) || l.testName.toLowerCase().includes(q))
      .slice(0, 2)
      .forEach((l) =>
        results.push({ type: 'Lab', title: `${l.id} — ${l.testName}`, sub: `${l.patientName} (${l.status})`, to: '/dashboard/lab' })
      );

    invoices
      .filter((i) => i.id.toLowerCase().includes(q) || i.patientName.toLowerCase().includes(q))
      .slice(0, 2)
      .forEach((i) =>
        results.push({ type: 'Invoice', title: `${i.id} — ${i.patientName}`, sub: `${i.category} (${i.status})`, to: '/dashboard/billing' })
      );

    return results;
  }, [query, patients, appointments, labOrders, invoices]);

  const criticalCount = alerts.filter((a) => a.severity === 'critical').length;

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-[#E2E8F0] bg-white/95 px-4 backdrop-blur-md sm:px-6 no-print">
      <div className="flex flex-1 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileNav}
          className="rounded-xl border border-[#E2E8F0] p-2 text-[#0F172A] hover:bg-slate-50 lg:hidden"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Global Search */}
        <div ref={searchRef} className="relative w-full max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
          <input
            type="text"
            value={query}
            onFocus={() => setSearchFocused(true)}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Global search: UHID, Patient, Token, Lab ID, Invoice..."
            className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] py-2 pl-9 pr-3 text-xs font-medium text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#0F766E] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0F766E]/15"
          />

          {searchFocused && query.trim() && (
            <div className="absolute left-0 right-0 top-full mt-1.5 overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-xl">
              {searchResults.length === 0 ? (
                <p className="p-4 text-center text-xs text-[#64748B]">No clinical records match “{query}”.</p>
              ) : (
                <div className="divide-y divide-[#E2E8F0]">
                  {searchResults.map((res, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setSearchFocused(false);
                        setQuery('');
                        navigate(res.to);
                      }}
                      className="flex w-full items-center justify-between px-4 py-2.5 text-left transition hover:bg-[#CCFBF1]/30"
                    >
                      <div>
                        <p className="text-xs font-bold text-[#0F172A]">{res.title}</p>
                        <p className="text-[11px] text-[#64748B]">{res.sub}</p>
                      </div>
                      <Badge variant="teal">{res.type}</Badge>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Right Status, Notifications & Profile */}
      <div className="flex items-center gap-2.5 sm:gap-3">
        <div className="hidden items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs font-semibold text-[#475569] xl:flex">
          <Clock className="h-3.5 w-3.5 text-[#0F766E]" />
          <span>{istTime || 'IST'} IST</span>
        </div>

        {/* Reset Demo Data Quick Action */}
        <button
          type="button"
          onClick={() => {
            if (window.confirm('Reset all localStorage HMS records back to clean initial demo data?')) {
              resetAllDemoData();
            }
          }}
          title="Reset Demo Data"
          className="hidden rounded-xl border border-[#E2E8F0] p-2 text-[#64748B] transition hover:bg-slate-100 hover:text-[#0F766E] sm:inline-flex"
        >
          <RotateCcw className="h-4 w-4" />
        </button>

        {/* Notification Bell */}
        <div ref={bellRef} className="relative">
          <button
            type="button"
            onClick={() => setBellOpen(!bellOpen)}
            className="relative rounded-xl border border-[#E2E8F0] bg-white p-2 text-[#0F172A] transition hover:bg-slate-50"
            aria-label="Clinical alerts"
          >
            <Bell className="h-4 w-4" />
            {alerts.length > 0 && (
              <span
                className={`absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-bold text-white ${
                  criticalCount > 0 ? 'bg-[#DC2626]' : 'bg-[#D97706]'
                }`}
              >
                {alerts.length}
              </span>
            )}
          </button>

          {bellOpen && (
            <div className="absolute right-0 top-full mt-2 w-80 overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-2xl sm:w-96">
              <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3">
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#0F172A]">
                  Clinical &amp; Stock Alerts ({alerts.length})
                </span>
                {criticalCount > 0 && <Badge variant="danger">{criticalCount} Critical</Badge>}
              </div>
              <div className="max-h-80 divide-y divide-[#E2E8F0] overflow-y-auto">
                {alerts.length === 0 ? (
                  <p className="p-5 text-center text-xs text-[#64748B]">All systems normal. Zero active alerts.</p>
                ) : (
                  alerts.map((alert) => {
                    const Icon =
                      alert.category.includes('Lab')
                        ? FlaskConical
                        : alert.category.includes('ICU')
                          ? BedDouble
                          : alert.severity === 'critical'
                            ? AlertTriangle
                            : Pill;
                    return (
                      <button
                        key={alert.id}
                        type="button"
                        onClick={() => {
                          setBellOpen(false);
                          navigate(alert.link);
                        }}
                        className="flex w-full items-start gap-3 px-4 py-3 text-left transition hover:bg-slate-50"
                      >
                        <div
                          className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                            alert.severity === 'critical'
                              ? 'bg-red-50 text-[#DC2626]'
                              : alert.severity === 'warning'
                                ? 'bg-amber-50 text-[#D97706]'
                                : 'bg-sky-50 text-[#0284C7]'
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold text-[#0F172A]">{alert.title}</p>
                          <p className="mt-0.5 text-[11px] text-[#64748B]">{alert.detail}</p>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Role Chip & Logout */}
        <div className="flex items-center gap-2.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] py-1 pl-2 pr-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0F766E] text-xs font-bold text-white">
            {user?.avatarInitials || <UserRound className="h-4 w-4" />}
          </div>
          <div className="hidden leading-tight md:block">
            <p className="text-xs font-bold text-[#0F172A]">{user?.name}</p>
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#0F766E]">{user?.role}</p>
          </div>
          <button
            type="button"
            onClick={logout}
            className="ml-1 rounded-lg p-1.5 text-[#64748B] transition hover:bg-red-50 hover:text-[#DC2626]"
            title="Sign Out"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
