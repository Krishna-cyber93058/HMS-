import React, { useMemo, useState } from 'react';
import { BedDouble, UserCheck, Sparkles, ArrowRightLeft, LogOut, Wind } from 'lucide-react';
import { useHospital } from '../../context/HospitalContext';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { PrintableDischargeSummary } from '../../components/print/PrintableDischargeSummary';
import { formatDateIN, formatINR, getDaysStayed } from '../../utils/formatters';

const WARDS = ['All', 'ICU', 'NICU', 'Private Room', 'Semi-Private', 'General Ward'];

export function WardsPage() {
  const {
    beds,
    patients,
    staff,
    admitPatientToBed,
    dischargePatientFromBed,
    transferBed,
    setBedStatus,
  } = useHospital();

  const doctors = useMemo(() => staff.filter((s) => s.role === 'Doctor'), [staff]);

  const [wardFilter, setWardFilter] = useState('All');
  const [admitBed, setAdmitBed] = useState(null);
  const [occupiedBed, setOccupiedBed] = useState(null);
  const [dischargeSummary, setDischargeSummary] = useState(null);

  // Admit Form
  const [admitUhid, setAdmitUhid] = useState(patients[0]?.uhid || '');
  const [admitDoctor, setAdmitDoctor] = useState(doctors[0]?.name || 'Dr. Arvind Deshmukh');
  const [admitDiagnosis, setAdmitDiagnosis] = useState('');
  const [admitAdvance, setAdmitAdvance] = useState('15000');

  // Discharge & Transfer Form
  const [dischargeNotes, setDischargeNotes] = useState('');
  const [dischargePaymentMode, setDischargePaymentMode] = useState('UPI');
  const [transferTargetId, setTransferTargetId] = useState('');

  const wardStats = useMemo(() => {
    return WARDS.filter((w) => w !== 'All').map((wardName) => {
      const list = beds.filter((b) => b.ward === wardName);
      return {
        name: wardName,
        total: list.length,
        available: list.filter((b) => b.status === 'Available').length,
        occupied: list.filter((b) => b.status === 'Occupied').length,
        cleaning: list.filter((b) => b.status === 'Cleaning').length,
        tariff: list[0]?.tariff || 0,
      };
    });
  }, [beds]);

  const visibleBeds = useMemo(
    () => (wardFilter === 'All' ? beds : beds.filter((b) => b.ward === wardFilter)),
    [beds, wardFilter]
  );

  const availableBedsForTransfer = useMemo(
    () => beds.filter((b) => b.status === 'Available'),
    [beds]
  );

  const handleAdmit = (e) => {
    e.preventDefault();
    if (!admitBed || !admitUhid || !admitDiagnosis.trim()) return;
    admitPatientToBed(admitBed.id, {
      uhid: admitUhid,
      doctor: admitDoctor,
      diagnosis: admitDiagnosis,
      advancePaid: Number(admitAdvance) || 0,
    });
    setAdmitBed(null);
    setAdmitDiagnosis('');
  };

  const handleDischarge = () => {
    if (!occupiedBed) return;
    const summary = dischargePatientFromBed(occupiedBed.id, {
      summaryNotes: dischargeNotes,
      paymentMode: dischargePaymentMode,
      generateInvoice: true,
    });
    setOccupiedBed(null);
    setDischargeNotes('');
    if (summary) setDischargeSummary(summary);
  };

  const handleTransfer = () => {
    if (!occupiedBed || !transferTargetId) return;
    transferBed(occupiedBed.id, transferTargetId);
    setOccupiedBed(null);
    setTransferTargetId('');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0F172A]">IPD Ward &amp; Live Bed Map</h1>
          <p className="text-sm text-[#64748B]">
            Click any green bed to admit a patient, click an occupied bed for rounds/transfer/discharge, or clear cleaning beds.
          </p>
        </div>

        {/* Color Legend */}
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[#E2E8F0] bg-white px-4 py-2 text-xs font-bold">
          <span className="inline-flex items-center gap-1.5 text-[#16A34A]">
            <span className="h-2.5 w-2.5 rounded-full bg-[#16A34A]" /> Available
          </span>
          <span className="inline-flex items-center gap-1.5 text-[#0F172A]">
            <span className="h-2.5 w-2.5 rounded-full bg-[#0F766E]" /> Occupied
          </span>
          <span className="inline-flex items-center gap-1.5 text-[#D97706]">
            <span className="h-2.5 w-2.5 rounded-full bg-[#D97706]" /> Cleaning
          </span>
        </div>
      </div>

      {/* Ward Summary Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {wardStats.map((w) => (
          <div
            key={w.name}
            onClick={() => setWardFilter(w.name)}
            className={`cursor-pointer rounded-2xl border p-4 transition ${
              wardFilter === w.name
                ? 'border-[#0F766E] bg-[#CCFBF1]/25 shadow-sm'
                : 'border-[#E2E8F0] bg-white hover:border-[#0F766E]/40'
            }`}
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#0F172A]">{w.name}</p>
              <span className="font-mono-id text-[11px] font-bold text-[#0F766E]">{formatINR(w.tariff)}/d</span>
            </div>
            <div className="mt-2.5 flex items-baseline justify-between">
              <span className="text-2xl font-extrabold text-[#16A34A]">
                {w.available} <span className="text-xs font-semibold text-[#64748B]">Free</span>
              </span>
              <span className="text-xs font-semibold text-[#475569]">
                {w.occupied}/{w.total} Occ
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Ward Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {WARDS.map((w) => (
          <button
            key={w}
            type="button"
            onClick={() => setWardFilter(w)}
            className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
              wardFilter === w
                ? 'bg-[#0F172A] text-white'
                : 'border border-[#E2E8F0] bg-white text-[#475569] hover:bg-slate-50'
            }`}
          >
            {w}
          </button>
        ))}
      </div>

      {/* Visual Interactive Bed Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {visibleBeds.map((bed) => {
          const isAvail = bed.status === 'Available';
          const isOcc = bed.status === 'Occupied';
          const isClean = bed.status === 'Cleaning';

          return (
            <div
              key={bed.id}
              onClick={() => {
                if (isAvail) {
                  setAdmitUhid(patients[0]?.uhid || '');
                  setAdmitBed(bed);
                } else if (isOcc) {
                  setTransferTargetId(availableBedsForTransfer[0]?.id || '');
                  setOccupiedBed(bed);
                }
              }}
              className={`group relative flex flex-col justify-between rounded-2xl border-2 p-4 transition ${
                isAvail
                  ? 'cursor-pointer border-emerald-200 bg-emerald-50/40 hover:border-[#16A34A] hover:bg-emerald-50'
                  : isOcc
                    ? 'cursor-pointer border-[#0F766E]/40 bg-white shadow-clinical hover:border-[#0F172A]'
                    : 'border-amber-200 bg-amber-50/40'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <BedDouble
                      className={`h-5 w-5 ${
                        isAvail ? 'text-[#16A34A]' : isOcc ? 'text-[#0F766E]' : 'text-[#D97706]'
                      }`}
                    />
                    <span className="font-mono-id text-sm font-extrabold text-[#0F172A]">{bed.id}</span>
                  </div>
                  <Badge variant={isAvail ? 'success' : isOcc ? 'navy' : 'warning'}>{bed.status}</Badge>
                </div>

                <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#64748B]">
                  <span>{bed.ward} • {bed.floor}</span>
                  <span className="font-mono-id font-bold text-[#0F172A]">{formatINR(bed.tariff)}/day</span>
                </div>

                {bed.ventilator && (
                  <div className="mt-2 inline-flex items-center gap-1 rounded-md bg-sky-50 px-2 py-0.5 text-[10px] font-bold text-[#0284C7]">
                    <Wind className="h-3 w-3" /> Ventilator Equipped
                  </div>
                )}

                {isOcc ? (
                  <div className="mt-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs">
                    <p className="font-extrabold text-[#0F172A]">{bed.patientName}</p>
                    <p className="font-mono-id text-[10px] font-semibold text-[#0F766E]">{bed.uhid}</p>
                    <p className="mt-1 line-clamp-1 text-[11px] text-[#475569]">{bed.diagnosis}</p>
                    <div className="mt-2 flex items-center justify-between text-[10px] text-[#64748B]">
                      <span>{bed.doctor}</span>
                      <span className="font-bold text-[#0F172A]">{getDaysStayed(bed.admitDate)}d stay</span>
                    </div>
                  </div>
                ) : isClean ? (
                  <div className="mt-4 flex items-center justify-between">
                    <span className="text-xs font-medium text-[#D97706]">Housekeeping sanitization</span>
                    <Button
                      size="xs"
                      variant="soft"
                      onClick={(e) => {
                        e.stopPropagation();
                        setBedStatus(bed.id, 'Available');
                      }}
                    >
                      <Sparkles className="h-3 w-3" /> Mark Ready
                    </Button>
                  </div>
                ) : (
                  <p className="mt-4 text-xs font-bold text-[#16A34A]">Click to Admit Patient →</p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Admit Patient Modal */}
      <Modal
        open={!!admitBed}
        onClose={() => setAdmitBed(null)}
        title={admitBed ? `Admit Patient to ${admitBed.id}` : 'Admit Patient'}
        subtitle={admitBed ? `${admitBed.ward} • Tariff: ${formatINR(admitBed.tariff)} / Day` : ''}
      >
        <form onSubmit={handleAdmit} className="space-y-4 text-sm">
          <div>
            <label className="mb-1 block text-xs font-bold text-[#475569]">Select Registered Patient *</label>
            <select
              value={admitUhid}
              onChange={(e) => setAdmitUhid(e.target.value)}
              className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs font-semibold"
            >
              {patients.map((p) => (
                <option key={p.uhid} value={p.uhid}>
                  {p.name} ({p.uhid}) — {p.age}Y / {p.gender}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-[#475569]">Admitting Consultant *</label>
            <select
              value={admitDoctor}
              onChange={(e) => setAdmitDoctor(e.target.value)}
              className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs font-semibold"
            >
              {doctors.map((d) => (
                <option key={d.id} value={d.name}>{d.name} ({d.department})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-[#475569]">Provisional Diagnosis / Reason *</label>
            <input
              type="text"
              required
              value={admitDiagnosis}
              onChange={(e) => setAdmitDiagnosis(e.target.value)}
              placeholder="e.g., Acute Gastroenteritis with Dehydration"
              className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-[#475569]">Advance IPD Deposit (₹)</label>
            <input
              type="number"
              min="0"
              value={admitAdvance}
              onChange={(e) => setAdmitAdvance(e.target.value)}
              className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs font-mono-id font-bold"
            />
          </div>
          <Button type="submit" variant="primary" className="w-full">
            <UserCheck className="h-4 w-4" /> Confirm IPD Admission
          </Button>
        </form>
      </Modal>

      {/* Occupied Bed Clinical Details, Transfer & Discharge Modal */}
      <Modal
        open={!!occupiedBed}
        onClose={() => setOccupiedBed(null)}
        title={occupiedBed ? `${occupiedBed.id} — ${occupiedBed.patientName}` : ''}
        subtitle={occupiedBed ? `${occupiedBed.ward} • UHID: ${occupiedBed.uhid}` : ''}
        size="lg"
      >
        {occupiedBed && (
          <div className="space-y-5 text-xs">
            <div className="grid grid-cols-2 gap-3 rounded-xl bg-[#F8FAFC] p-4 sm:grid-cols-4">
              <div>
                <span className="text-[#64748B]">Admitted On</span>
                <p className="font-bold text-[#0F172A]">{formatDateIN(occupiedBed.admitDate)}</p>
              </div>
              <div>
                <span className="text-[#64748B]">Stay Duration</span>
                <p className="font-bold text-[#0F766E]">{getDaysStayed(occupiedBed.admitDate)} Day(s)</p>
              </div>
              <div>
                <span className="text-[#64748B]">Accrued Bed Bill</span>
                <p className="font-mono-id font-extrabold text-[#0F172A]">
                  {formatINR(getDaysStayed(occupiedBed.admitDate) * occupiedBed.tariff)}
                </p>
              </div>
              <div>
                <span className="text-[#64748B]">Advance Paid</span>
                <p className="font-mono-id font-bold text-[#16A34A]">{formatINR(occupiedBed.advancePaid)}</p>
              </div>
            </div>

            <div className="rounded-xl border border-[#E2E8F0] p-3.5">
              <p className="font-bold uppercase tracking-wider text-[#64748B]">Primary Diagnosis &amp; Consultant</p>
              <p className="mt-1 text-sm font-bold text-[#0F172A]">{occupiedBed.diagnosis}</p>
              <p className="mt-0.5 text-[#475569]">Attending: {occupiedBed.doctor}</p>
            </div>

            {/* Transfer Bed Box */}
            {availableBedsForTransfer.length > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-sky-200 bg-sky-50/50 p-3.5">
                <div className="flex items-center gap-2 font-bold text-[#0284C7]">
                  <ArrowRightLeft className="h-4 w-4" />
                  <span>Transfer Patient to Another Bed:</span>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={transferTargetId}
                    onChange={(e) => setTransferTargetId(e.target.value)}
                    className="rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs font-semibold"
                  >
                    {availableBedsForTransfer.map((b) => (
                      <option key={b.id} value={b.id}>{b.id} ({b.ward} - {formatINR(b.tariff)}/d)</option>
                    ))}
                  </select>
                  <Button size="xs" variant="secondary" onClick={handleTransfer}>
                    Transfer
                  </Button>
                </div>
              </div>
            )}

            {/* Discharge & Final Bill */}
            <div className="space-y-3 rounded-xl border border-[#E2E8F0] p-4">
              <h4 className="font-extrabold uppercase tracking-wider text-[#0F172A]">
                Discharge &amp; Generate Final IPD Bill
              </h4>
              <div>
                <label className="mb-1 block font-bold text-[#475569]">Discharge Summary &amp; Course Notes</label>
                <textarea
                  rows={2}
                  value={dischargeNotes}
                  onChange={(e) => setDischargeNotes(e.target.value)}
                  placeholder="Condition at discharge, oral medications, follow-up instructions..."
                  className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs"
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-[#475569]">Settlement Mode:</span>
                  <select
                    value={dischargePaymentMode}
                    onChange={(e) => setDischargePaymentMode(e.target.value)}
                    className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1.5 text-xs font-semibold"
                  >
                    <option value="UPI">UPI</option>
                    <option value="Card">Card</option>
                    <option value="Cash">Cash</option>
                    <option value="Insurance / TPA">Insurance / TPA</option>
                  </select>
                </div>
                <Button variant="primary" size="sm" onClick={handleDischarge}>
                  <LogOut className="h-4 w-4" />
                  Discharge &amp; Print Summary
                </Button>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Printable Discharge Summary Modal */}
      <Modal
        open={!!dischargeSummary}
        onClose={() => setDischargeSummary(null)}
        title="Patient Discharged Successfully"
        size="lg"
      >
        <PrintableDischargeSummary summary={dischargeSummary} onClose={() => setDischargeSummary(null)} />
      </Modal>
    </div>
  );
}
