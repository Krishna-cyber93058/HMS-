import React from 'react';
import { Printer } from 'lucide-react';
import { Button } from '../common/Button';
import { formatDateIN } from '../../utils/formatters';
import { useHospital } from '../../context/HospitalContext';

export function PrintableDischargeSummary({ summary, onClose }) {
  const { settings } = useHospital();
  if (!summary) return null;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3 no-print">
        <span className="text-xs font-medium text-[#64748B]">IPD Discharge Summary & Clinical Handover</span>
        <div className="flex items-center gap-2">
          <Button variant="primary" size="sm" onClick={() => window.print()}>
            <Printer className="h-4 w-4" />
            Print Summary
          </Button>
          {onClose && (
            <Button variant="outline" size="sm" onClick={onClose}>
              Close
            </Button>
          )}
        </div>
      </div>

      <div className="print-area rounded-xl border border-[#E2E8F0] bg-white p-6 text-[#1E293B]">
        <div className="flex items-start justify-between border-b-2 border-[#0F766E] pb-4">
          <div>
            <h2 className="text-xl font-extrabold text-[#0F172A]">{settings.name}</h2>
            <p className="text-xs font-semibold text-[#0F766E]">{settings.tagline}</p>
            <p className="mt-1 text-xs text-[#64748B]">{settings.address}</p>
          </div>
          <div className="text-right">
            <span className="rounded-lg bg-[#0F172A] px-3 py-1 text-xs font-bold uppercase text-white">
              Discharge Summary
            </span>
            <p className="mt-1.5 text-xs text-[#64748B]">Discharged: {formatDateIN(summary.dischargeDate)}</p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-[#F8FAFC] p-4 text-xs sm:grid-cols-3">
          <div>
            <span className="text-[#64748B]">Patient Name:</span>
            <p className="font-bold text-[#0F172A]">{summary.patientName}</p>
          </div>
          <div>
            <span className="text-[#64748B]">UHID:</span>
            <p className="font-mono-id font-bold">{summary.uhid}</p>
          </div>
          <div>
            <span className="text-[#64748B]">Age / Gender:</span>
            <p className="font-semibold">{summary.age || '—'} Yrs / {summary.gender || '—'}</p>
          </div>
          <div>
            <span className="text-[#64748B]">Ward / Bed:</span>
            <p className="font-semibold">{summary.ward} ({summary.bedId})</p>
          </div>
          <div>
            <span className="text-[#64748B]">Date of Admission:</span>
            <p className="font-semibold">{formatDateIN(summary.admitDate)}</p>
          </div>
          <div>
            <span className="text-[#64748B]">Length of Stay:</span>
            <p className="font-semibold">{summary.daysStayed} Day(s)</p>
          </div>
        </div>

        <div className="mt-5 space-y-4 text-xs">
          <div>
            <h4 className="font-bold uppercase tracking-wider text-[#0F766E]">Primary Diagnosis</h4>
            <p className="mt-1 rounded-lg border border-[#E2E8F0] p-3 font-semibold text-[#0F172A]">
              {summary.diagnosis}
            </p>
          </div>
          <div>
            <h4 className="font-bold uppercase tracking-wider text-[#0F766E]">Hospital Course & Discharge Advice</h4>
            <p className="mt-1 rounded-lg border border-[#E2E8F0] p-3 leading-relaxed text-[#1E293B]">
              {summary.summaryNotes}
            </p>
          </div>
          {summary.invoice && (
            <div className="rounded-lg bg-[#CCFBF1]/40 p-3 font-semibold text-[#0F766E]">
              Final IPD Bill Generated: <span className="font-mono-id">{summary.invoice.id}</span> ({summary.invoice.status})
            </div>
          )}
        </div>

        <div className="mt-10 flex items-end justify-between border-t border-dashed border-[#CBD5E1] pt-4 text-xs">
          <p className="text-[#64748B]">In case of emergency after discharge, call 108 / {settings.phone}</p>
          <div className="text-right">
            <p className="font-bold text-[#0F172A]">{summary.doctor}</p>
            <p className="text-[#64748B]">Attending Consultant</p>
          </div>
        </div>
      </div>
    </div>
  );
}
