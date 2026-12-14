import React from 'react';
import { Printer } from 'lucide-react';
import { Button } from '../common/Button';
import { formatDateIN } from '../../utils/formatters';
import { useHospital } from '../../context/HospitalContext';

export function PrintablePrescription({ data, onClose }) {
  const { settings } = useHospital();
  if (!data) return null;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3 no-print">
        <span className="text-xs font-medium text-[#64748B]">OPD Clinical Prescription & Case Sheet</span>
        <div className="flex items-center gap-2">
          <Button variant="primary" size="sm" onClick={() => window.print()}>
            <Printer className="h-4 w-4" />
            Print Rx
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
          <div className="text-right text-xs">
            <p className="font-bold text-[#0F172A]">{data.doctor}</p>
            <p className="text-[#0F766E]">{data.department}</p>
            <p className="mt-1 text-[#64748B]">Date: {formatDateIN(data.date)}</p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-[#F8FAFC] p-3.5 text-xs sm:grid-cols-4">
          <div>
            <span className="text-[#64748B]">Patient Name:</span>
            <p className="font-bold text-[#0F172A]">{data.patientName}</p>
          </div>
          <div>
            <span className="text-[#64748B]">UHID:</span>
            <p className="font-mono-id font-bold">{data.uhid}</p>
          </div>
          <div>
            <span className="text-[#64748B]">Age / Gender:</span>
            <p className="font-semibold">{data.age} Y / {data.gender}</p>
          </div>
          <div>
            <span className="text-[#64748B]">Allergies:</span>
            <p className="font-semibold text-[#DC2626]">{data.allergies?.join(', ') || 'None Known'}</p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 text-xs">
          <div className="rounded-xl border border-[#E2E8F0] p-3">
            <p className="font-bold uppercase tracking-wider text-[#64748B]">Chief Complaints</p>
            <p className="mt-1 text-[#0F172A]">{data.complaint}</p>
          </div>
          <div className="rounded-xl border border-[#E2E8F0] bg-[#CCFBF1]/25 p-3">
            <p className="font-bold uppercase tracking-wider text-[#0F766E]">Clinical Diagnosis</p>
            <p className="mt-1 font-bold text-[#0F172A]">{data.diagnosis}</p>
          </div>
        </div>

        <div className="mt-5">
          <h4 className="mb-2 text-base font-extrabold text-[#0F766E]">Rx (Medications)</h4>
          {data.items && data.items.length > 0 ? (
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-y border-[#E2E8F0] bg-[#F8FAFC] text-[#64748B]">
                  <th className="py-2 px-3">#</th>
                  <th className="py-2 px-3">Medicine Name</th>
                  <th className="py-2 px-3">Dosage</th>
                  <th className="py-2 px-3">Timing</th>
                  <th className="py-2 px-3">Duration</th>
                  <th className="py-2 px-3 text-right">Qty</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {data.items.map((item, idx) => (
                  <tr key={idx}>
                    <td className="py-2.5 px-3">{idx + 1}</td>
                    <td className="py-2.5 px-3 font-semibold text-[#0F172A]">{item.medicineName}</td>
                    <td className="py-2.5 px-3 font-mono-id">{item.dosage}</td>
                    <td className="py-2.5 px-3">{item.timing}</td>
                    <td className="py-2.5 px-3">{item.duration}</td>
                    <td className="py-2.5 px-3 text-right font-mono-id font-bold">{item.qty}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="text-xs italic text-[#64748B]">No medicines prescribed.</p>
          )}
        </div>

        {data.orderedTests && data.orderedTests.length > 0 && (
          <div className="mt-4 rounded-xl border border-[#E2E8F0] p-3 text-xs">
            <p className="font-bold uppercase tracking-wider text-[#64748B]">Advised Investigations</p>
            <p className="mt-1 font-semibold text-[#0F172A]">{data.orderedTests.join(' • ')}</p>
          </div>
        )}

        {data.notes && (
          <div className="mt-4 text-xs">
            <p className="font-bold text-[#64748B]">Clinical Advice & Follow-up:</p>
            <p className="mt-1 text-[#1E293B]">{data.notes}</p>
          </div>
        )}

        <div className="mt-10 flex items-end justify-between border-t border-dashed border-[#CBD5E1] pt-4 text-xs">
          <span className="text-[#64748B]">24x7 Pharmacy Counter Available on Ground Floor</span>
          <div className="text-right">
            <p className="font-bold text-[#0F172A]">{data.doctor}</p>
            <p className="text-[#64748B]">Signature & Reg. Stamp</p>
          </div>
        </div>
      </div>
    </div>
  );
}
