import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Lock,
  Mail,
  ShieldCheck,
  ArrowLeft,
  UserCheck,
  Stethoscope,
  FlaskConical,
  Pill,
  HeartPulse,
  ClipboardList,
  AlertCircle,
  UserRound,
  Phone,
  FileText,
} from 'lucide-react';
import { DEMO_ACCOUNTS, DEMO_PATIENT_ACCOUNTS, useAuth } from '../../context/AuthContext';
import { useHospital } from '../../context/HospitalContext';
import { HospitalLogo } from '../../components/common/HospitalLogo';
import { Button } from '../../components/common/Button';

const ROLE_ICONS = {
  'Super Admin': ShieldCheck,
  Doctor: Stethoscope,
  Receptionist: ClipboardList,
  'Lab Technician': FlaskConical,
  Pharmacist: Pill,
  Nurse: HeartPulse,
};

export function LoginPage() {
  const { login, demoLogin, patientLogin } = useAuth();
  const { beds, staff, appointments, patients } = useHospital();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const initialTab = searchParams.get('tab') === 'patient' ? 'patient' : 'staff';
  const [loginMode, setLoginMode] = useState(initialTab);

  // Staff Login State
  const [email, setEmail] = useState('admin@arogyacare.in');
  const [password, setPassword] = useState('admin123');

  // Patient Login State
  const [uhidInput, setUhidInput] = useState('UHID-2026-0001');
  const [mobileInput, setMobileInput] = useState('9810145210');

  const [error, setError] = useState('');

  useEffect(() => {
    const tab = searchParams.get('tab');
    if (tab === 'patient' || tab === 'staff') {
      setLoginMode(tab);
      setError('');
    }
  }, [searchParams]);

  const availBeds = beds.filter((b) => b.status === 'Available').length;
  const onDutyStaff = staff.filter((s) => s.status === 'On Duty').length;

  const handleStaffSubmit = (e) => {
    e.preventDefault();
    setError('');
    const res = login(email, password);
    if (res.success) {
      navigate('/dashboard');
    } else {
      setError(res.error);
    }
  };

  const handlePatientSubmit = (e) => {
    e.preventDefault();
    setError('');
    const res = patientLogin(uhidInput, mobileInput, patients);
    if (res.success) {
      navigate('/patient-portal');
    } else {
      setError(res.error);
    }
  };

  const handleQuickDemo = (account) => {
    setEmail(account.email);
    setPassword(account.password);
    const res = demoLogin(account.role);
    if (res.success) {
      navigate('/dashboard');
    }
  };

  const handleQuickPatientDemo = (pt) => {
    setUhidInput(pt.uhid);
    setMobileInput(pt.phone);
    const res = patientLogin(pt.uhid, pt.phone, patients);
    if (res.success) {
      navigate('/patient-portal');
    } else {
      setError(res.error);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] lg:grid lg:grid-cols-12">
      {/* Left Clinical Branding & Live Telemetry Panel */}
      <div className="relative flex flex-col justify-between bg-[#0F172A] px-6 py-8 text-white lg:col-span-5 lg:px-10 lg:py-10">
        <div>
          <div className="flex items-center justify-between">
            <HospitalLogo variant="dark" />
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/70 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:bg-slate-700"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Public Site
            </Link>
          </div>

          <div className="mt-10 space-y-4">
            <span className="inline-flex items-center gap-2 rounded-full border border-teal-500/30 bg-[#0F766E]/25 px-3 py-1 text-xs font-semibold text-[#CCFBF1]">
              <ShieldCheck className="h-4 w-4" />
              NABH &amp; NABL Digital Clinical &amp; Patient Portal
            </span>
            <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              {loginMode === 'patient'
                ? 'Your Personal Health Records, Anytime.'
                : 'Unified Hospital Operations & EMR'}
            </h1>
            <p className="text-sm leading-relaxed text-slate-300">
              {loginMode === 'patient'
                ? 'Patients can sign in with their UHID and registered mobile number to view and print NABL lab reports, doctor prescriptions, vitals trends, OPD tokens, and GST hospital bills.'
                : 'Role-segregated clinical workspace covering OPD Appointments, Doctor EMR & E-Prescriptions, IPD Bed Maps, NABL Pathology Lab, Pharmacy POS, Emergency Triage, and GST Billing.'}
            </p>
          </div>

          <div className="mt-8 grid grid-cols-3 gap-3">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-3.5">
              <p className="text-[11px] font-semibold uppercase text-slate-400">On-Duty Staff</p>
              <p className="mt-1 text-2xl font-extrabold text-[#CCFBF1]">{onDutyStaff}</p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-3.5">
              <p className="text-[11px] font-semibold uppercase text-slate-400">Available Beds</p>
              <p className="mt-1 text-2xl font-extrabold text-emerald-400">{availBeds}</p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-3.5">
              <p className="text-[11px] font-semibold uppercase text-slate-400">Registered UHIDs</p>
              <p className="mt-1 text-2xl font-extrabold text-sky-400">{patients.length}</p>
            </div>
          </div>
        </div>

        <div className="mt-8 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs text-slate-300">
          <p className="font-bold text-white">Real-Time LocalStorage Sync</p>
          <p className="mt-1 text-slate-400">
            Appointments booked on the home page ({appointments.length} active) and lab reports verified by technicians appear immediately in the Patient Health Portal.
          </p>
        </div>
      </div>

      {/* Right Authentication Card + Mode Switcher */}
      <div className="flex flex-col justify-center px-4 py-8 sm:px-8 lg:col-span-7 lg:px-12">
        <div className="mx-auto w-full max-w-2xl space-y-6">
          {/* Staff vs Patient Mode Switcher */}
          <div className="grid grid-cols-2 gap-2 rounded-2xl border border-[#E2E8F0] bg-white p-1.5 shadow-clinical">
            <button
              type="button"
              onClick={() => {
                setLoginMode('patient');
                setError('');
              }}
              className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-extrabold transition ${
                loginMode === 'patient'
                  ? 'bg-[#0F766E] text-white shadow-sm'
                  : 'text-[#64748B] hover:bg-slate-50 hover:text-[#0F172A]'
              }`}
            >
              <UserRound className="h-4 w-4" />
              Patient Login (Reports &amp; Bills)
            </button>
            <button
              type="button"
              onClick={() => {
                setLoginMode('staff');
                setError('');
              }}
              className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-extrabold transition ${
                loginMode === 'staff'
                  ? 'bg-[#0F172A] text-white shadow-sm'
                  : 'text-[#64748B] hover:bg-slate-50 hover:text-[#0F172A]'
              }`}
            >
              <Stethoscope className="h-4 w-4" />
              Staff &amp; Doctor Portal
            </button>
          </div>

          {loginMode === 'patient' ? (
            <>
              {/* PATIENT LOGIN CARD */}
              <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-card sm:p-8">
                <div className="mb-6">
                  <h2 className="text-2xl font-extrabold text-[#0F172A]">Patient Health Portal Sign In</h2>
                  <p className="mt-1 text-sm text-[#64748B]">
                    Enter your UHID (e.g., <span className="font-mono-id font-bold text-[#0F766E]">UHID-2026-0001</span>) and registered mobile number to view your personal lab reports, prescriptions, vitals, and bills.
                  </p>
                </div>

                {error && (
                  <div className="mb-4 flex items-center gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-[#DC2626]">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <form onSubmit={handlePatientSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#64748B]">
                        Patient UHID or Mobile
                      </label>
                      <div className="relative">
                        <FileText className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                        <input
                          type="text"
                          required
                          value={uhidInput}
                          onChange={(e) => setUhidInput(e.target.value)}
                          placeholder="UHID-2026-0001"
                          className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] py-2.5 pl-9 pr-3 font-mono-id text-sm font-semibold text-[#0F172A] focus:border-[#0F766E] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0F766E]/20"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#64748B]">
                        Registered Mobile Number
                      </label>
                      <div className="relative">
                        <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                        <input
                          type="text"
                          required
                          value={mobileInput}
                          onChange={(e) => setMobileInput(e.target.value)}
                          placeholder="10-digit mobile or patient123"
                          className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] py-2.5 pl-9 pr-3 font-mono-id text-sm font-semibold text-[#0F172A] focus:border-[#0F766E] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0F766E]/20"
                        />
                      </div>
                    </div>
                  </div>

                  <Button type="submit" variant="primary" size="lg" className="w-full">
                    <UserCheck className="h-4 w-4" />
                    Access My Reports &amp; Health Details
                  </Button>
                </form>
              </div>

              {/* 1-CLICK DEMO PATIENT ACCOUNTS */}
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
                    One-Click Demo Patient Logins
                  </h3>
                  <span className="text-xs font-medium text-[#0F766E]">Click any patient to inspect their portal</span>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {DEMO_PATIENT_ACCOUNTS.map((pt) => (
                    <button
                      key={pt.uhid}
                      type="button"
                      onClick={() => handleQuickPatientDemo(pt)}
                      className="group flex items-start gap-3 rounded-2xl border border-[#E2E8F0] bg-white p-3.5 text-left shadow-clinical transition hover:border-[#0F766E] hover:bg-[#CCFBF1]/20"
                    >
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#CCFBF1] text-[#0F766E] transition group-hover:bg-[#0F766E] group-hover:text-white">
                        <UserRound className="h-5 w-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate text-sm font-bold text-[#0F172A]">{pt.name}</p>
                          <span className="font-mono-id rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-[#0F766E]">
                            {pt.uhid}
                          </span>
                        </div>
                        <p className="font-mono-id text-[11px] font-medium text-[#475569]">{pt.phone}</p>
                        <p className="mt-1 line-clamp-1 text-[11px] text-[#64748B]">{pt.tag}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <>
              {/* STAFF LOGIN CARD */}
              <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-card sm:p-8">
                <div className="mb-6">
                  <h2 className="text-2xl font-extrabold text-[#0F172A]">Staff Portal Sign In</h2>
                  <p className="mt-1 text-sm text-[#64748B]">
                    Enter your clinical credentials or click any role card below for instant 1-click access.
                  </p>
                </div>

                {error && (
                  <div className="mb-4 flex items-center gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-[#DC2626]">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <form onSubmit={handleStaffSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#64748B]">
                        Clinical Email
                      </label>
                      <div className="relative">
                        <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="role@arogyacare.in"
                          className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] py-2.5 pl-9 pr-3 text-sm font-medium text-[#0F172A] focus:border-[#0F766E] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0F766E]/20"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#64748B]">
                        Password
                      </label>
                      <div className="relative">
                        <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                        <input
                          type="password"
                          required
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="••••••"
                          className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] py-2.5 pl-9 pr-3 text-sm font-medium text-[#0F172A] focus:border-[#0F766E] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0F766E]/20"
                        />
                      </div>
                    </div>
                  </div>

                  <Button type="submit" variant="primary" size="lg" className="w-full">
                    <UserCheck className="h-4 w-4" />
                    Sign In to Clinical Dashboard
                  </Button>
                </form>
              </div>

              {/* 6 One-Click Demo Role Cards */}
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
                    One-Click Role-Based Demo Access
                  </h3>
                  <span className="text-xs font-medium text-[#0F766E]">Click any role to sign in immediately</span>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {DEMO_ACCOUNTS.map((acc) => {
                    const Icon = ROLE_ICONS[acc.role] || ShieldCheck;
                    return (
                      <button
                        key={acc.role}
                        type="button"
                        onClick={() => handleQuickDemo(acc)}
                        className="group flex items-start gap-3 rounded-2xl border border-[#E2E8F0] bg-white p-3.5 text-left shadow-clinical transition hover:border-[#0F766E] hover:bg-[#CCFBF1]/20"
                      >
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#CCFBF1] text-[#0F766E] transition group-hover:bg-[#0F766E] group-hover:text-white">
                          <Icon className="h-5 w-5" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-sm font-bold text-[#0F172A]">{acc.role}</p>
                            <span className="font-mono-id rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-[#475569]">
                              {acc.password}
                            </span>
                          </div>
                          <p className="truncate font-mono-id text-[11px] font-medium text-[#0F766E]">{acc.email}</p>
                          <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-[#64748B]">{acc.modulesLabel}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
