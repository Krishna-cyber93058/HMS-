import React from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, Clock, ShieldCheck, ArrowRight } from 'lucide-react';
import { HospitalLogo } from '../common/HospitalLogo';
import { useHospital } from '../../context/HospitalContext';
import { DEPARTMENTS } from '../../data/mockHospitalMeta';

export function PublicFooter() {
  const { settings } = useHospital();

  return (
    <footer id="contact" className="bg-[#0F172A] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:py-14">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <HospitalLogo variant="dark" />
            <p className="text-xs leading-relaxed text-slate-400">
              {settings.tagline}. Providing evidence-based, ethical tertiary care with 24x7 Trauma, Cardiac ICU,
              NABL Diagnostics, and Clinical Pharmacy in Delhi NCR.
            </p>
            <div className="inline-flex items-center gap-2 rounded-xl border border-teal-800/60 bg-[#0F766E]/20 px-3 py-2 text-xs font-semibold text-[#CCFBF1]">
              <ShieldCheck className="h-4 w-4 shrink-0" />
              NABH & NABL Accredited Hospital
            </div>
          </div>

          {/* Centres of Excellence */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white">Centres of Excellence</h4>
            <ul className="mt-4 grid grid-cols-1 gap-2 text-xs">
              {DEPARTMENTS.slice(0, 6).map((dept) => (
                <li key={dept.id}>
                  <a href="#departments" className="inline-flex items-center gap-1.5 text-slate-400 hover:text-[#CCFBF1]">
                    <ArrowRight className="h-3 w-3 text-[#0F766E]" />
                    {dept.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* OPD & Emergency Hours */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white">Hospital Timings</h4>
            <div className="mt-4 space-y-3 text-xs">
              <div className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]" />
                <div>
                  <p className="font-semibold text-white">OPD Consultation Hours</p>
                  <p className="text-slate-400">{settings.opdTimings}</p>
                </div>
              </div>
              <div className="rounded-xl border border-red-900/50 bg-red-950/30 p-3">
                <p className="font-bold text-red-400">24x7 Casualty & Ambulance</p>
                <p className="mt-0.5 text-sm font-extrabold text-white">Helpline: {settings.emergencyHelpline}</p>
                <p className="text-slate-400">Toll-Free: {settings.tollFree}</p>
              </div>
            </div>
          </div>

          {/* Contact & Staff Portal */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white">Reach Us</h4>
            <div className="mt-4 space-y-2.5 text-xs">
              <div className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]" />
                <span>{settings.address}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#0F766E]" />
                <span>{settings.phone}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#0F766E]" />
                <span>{settings.email}</span>
              </div>
            </div>
            <Link
              to="/login"
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#115E59]"
            >
              Open Staff & Doctor Portal
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-6 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} {settings.name}. All rights reserved. Reg: {settings.registrationNo}</p>
          <p className="font-mono-id">GSTIN: {settings.gstin} &nbsp;|&nbsp; IST (UTC+05:30)</p>
        </div>
      </div>
    </footer>
  );
}
