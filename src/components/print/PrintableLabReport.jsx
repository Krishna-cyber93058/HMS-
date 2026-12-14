import React from 'react';
import { Printer, CheckCircle2, AlertTriangle } from 'lucide-react';
import { Button } from '../common/Button';
import { evaluateLabFlag, formatDateIN } from '../../utils/formatters';
import { useHospital } from '../../context/HospitalContext';

export function PrintableLabReport({ order, testMeta, onClose }) {
  const { settings } = useHospital();
  if (!order) return null;

  const parameters = testMeta?.parameters || [];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3 no-print">
        <span className="text-xs font-medium text-[#64748B]">
          NABL-Format Clinical Diagnostic Report (A4 Print Ready)
        </span>
        <div className="flex items-center gap-2">
          <Button variant="primary" size="sm" onClick={() => window.print()}>
            <Printer className="h-4 w-4" />
            Print Report
          </Button>
          {onClose && (
            <Button variant="outline" size="sm" onClick={onClose}>
              Close
            </Button>
          )}
        </div>
      </div>

      <div className="print-area rounded-xl border border-[#E2E8F0] bg-white p-6 text-[#1E293B]">
        {/* Hospital Diagnostic Letterhead */}
        <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-[#0F766E] pb-4">
          <div>
            <h2 className="text-xl font-extrabold text-[#0F172A]">{settings.name}</h2>
            <p className="text-xs font-bold uppercase tracking-wider text-[#0F766E]">
              Department of Pathology, Biochemistry & Molecular Diagnostics (NABL Accredited)
            </p>
            <p className="mt-1 text-xs text-[#64748B]">{settings.address}</p>
          </div>
          <div className="text-right">
            <span className="inline-block rounded-lg bg-[#CCFBF1] px-2.5 py-1 text-xs font-bold text-[#0F766E]">
              {order.category} Report
            </span>
            <p className="mt-1.5 font-mono-id text-xs font-bold text-[#0F172A]">Order: {order.id}</p>
            <p className="font-mono-id text-xs text-[#64748B]">Sample Barcode: {order.barcode}</p>
          </div>
        </div>

        {/* Patient & Referral Grid */}
        <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-[#F8FAFC] p-4 text-xs sm:grid-cols-3">
          <div>
            <span className="text-[#64748B]">Patient Name:</span>
            <p className="text-sm font-bold text-[#0F172A]">{order.patientName}</p>
          </div>
          <div>
            <span className="text-[#64748B]">UHID:</span>
            <p className="font-mono-id font-bold text-[#0F172A]">{order.uhid}</p>
          </div>
          <div>
            <span className="text-[#64748B]">Age / Gender:</span>
            <p className="font-semibold">{order.age || '—'} Yrs / {order.gender || '—'}</p>
          </div>
          <div>
            <span className="text-[#64748B]">Referred By:</span>
            <p className="font-semibold">{order.doctor}</p>
          </div>
          <div>
            <span className="text-[#64748B]">Report Date:</span>
            <p className="font-semibold">{formatDateIN(order.orderDate)}</p>
          </div>
          <div>
            <span className="text-[#64748B]">Sample Type:</span>
            <p className="font-semibold">{testMeta?.sampleType || 'Clinical Specimen'}</p>
          </div>
        </div>

        {/* Investigation Title */}
        <div className="mt-5">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2">
            <h3 className="text-sm font-extrabold uppercase tracking-wide text-[#0F172A]">
              Investigation: {order.testName} ({order.testCode})
            </h3>
            <span className="font-mono-id text-xs text-[#64748B]">Priority: {order.priority}</span>
          </div>

          <table className="mt-3 w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[#64748B]">
                <th className="py-2.5 px-3 font-bold">Test Parameter</th>
                <th className="py-2.5 px-3 font-bold">Observed Value</th>
                <th className="py-2.5 px-3 font-bold">Unit</th>
                <th className="py-2.5 px-3 font-bold">Biological Reference Range</th>
                <th className="py-2.5 px-3 text-right font-bold">Status Flag</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {parameters.map((param) => {
                const val = order.results?.[param.key] ?? '—';
                const flag = evaluateLabFlag(val, param.min, param.max);
                const isAbnormal = flag === 'High' || flag === 'Low' || flag === 'Critical';
                return (
                  <tr key={param.key} className={isAbnormal ? 'bg-red-50/40' : ''}>
                    <td className="py-3 px-3 font-semibold text-[#0F172A]">{param.label}</td>
                    <td
                      className={`py-3 px-3 font-mono-id text-sm font-bold ${
                        isAbnormal ? 'text-[#DC2626]' : 'text-[#0F172A]'
                      }`}
                    >
                      {val}
                    </td>
                    <td className="py-3 px-3 text-[#64748B]">{param.unit}</td>
                    <td className="py-3 px-3 font-mono-id text-[#475569]">{param.rangeText}</td>
                    <td className="py-3 px-3 text-right">
                      {isAbnormal ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2 py-0.5 text-[11px] font-bold text-[#DC2626]">
                          <AlertTriangle className="h-3 w-3" /> {flag.toUpperCase()}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-[#16A34A]">
                          <CheckCircle2 className="h-3 w-3" /> Normal
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Clinical Remarks */}
        {order.remarks && (
          <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50/50 p-3.5 text-xs">
            <p className="font-bold uppercase tracking-wider text-[#D97706]">Pathologist / Clinical Remarks</p>
            <p className="mt-1 text-[#1E293B]">{order.remarks}</p>
          </div>
        )}

        {/* Verification Signatures */}
        <div className="mt-10 flex items-end justify-between border-t border-dashed border-[#CBD5E1] pt-4 text-xs">
          <div className="text-[#64748B]">
            <p className="font-semibold text-[#0F172A]">Electronically Verified Report</p>
            <p>Performed & Verified By: {order.verifiedBy || 'Authorized Lab Technologist'}</p>
          </div>
          <div className="text-right">
            <p className="font-bold text-[#0F172A]">Dr. Harpreet Singh Gill, MD</p>
            <p className="text-[#64748B]">Chief Pathologist & Head of Diagnostics</p>
          </div>
        </div>
      </div>
    </div>
  );
}
