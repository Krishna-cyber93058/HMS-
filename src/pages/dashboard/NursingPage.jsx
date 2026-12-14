import React, { useMemo, useState } from 'react';
import { Activity, CheckCircle2, Clock, Plus } from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import { useHospital } from '../../context/HospitalContext';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';

export function NursingPage() {
  const { user } = useAuth();
  const { beds, nursingVitals, marTasks, addNursingVitals, toggleMarTask } = useHospital();

  const occupiedBeds = useMemo(() => beds.filter((b) => b.status === 'Occupied'), [beds]);
  const [selectedBedId, setSelectedBedId] = useState(occupiedBeds[0]?.id || 'ICU-01');
  const [vitalsModalOpen, setVitalsModalOpen] = useState(false);

  const activeBed = useMemo(
    () => occupiedBeds.find((b) => b.id === selectedBedId) || occupiedBeds[0],
    [occupiedBeds, selectedBedId]
  );

  const patientVitals = useMemo(
    () =>
      activeBed
        ? nursingVitals
            .filter((v) => v.uhid === activeBed.uhid)
            .slice()
            .reverse()
        : [],
    [nursingVitals, activeBed]
  );

  const [form, setForm] = useState({
    bpSys: '124',
    bpDia: '80',
    pulse: '82',
    temp: '98.4',
    spo2: '97',
    rr: '18',
    sugar: '120',
    pain: '1',
    notes: '',
  });

  const handleSaveVitals = (e) => {
    e.preventDefault();
    if (!activeBed) return;
    addNursingVitals(
      {
        uhid: activeBed.uhid,
        patientName: activeBed.patientName,
        bedId: activeBed.id,
        ...form,
      },
      user?.name || 'Sr. Sunita Mathew'
    );
    setVitalsModalOpen(false);
    setForm({ ...form, notes: '' });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0F172A]">Nursing Station, Vitals &amp; MAR</h1>
          <p className="text-sm text-[#64748B]">
            Chart inpatient vitals trends, monitor SpO2/BP curves, and track Medication Administration Records (MAR).
          </p>
        </div>
        {activeBed && (
          <Button variant="primary" onClick={() => setVitalsModalOpen(true)}>
            <Plus className="h-4 w-4" />
            Chart Vitals ({activeBed.id})
          </Button>
        )}
      </div>

      {/* Active IPD Patients Strip */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {occupiedBeds.map((b) => {
          const isSelected = activeBed?.id === b.id;
          return (
            <button
              key={b.id}
              type="button"
              onClick={() => setSelectedBedId(b.id)}
              className={`rounded-2xl border p-3.5 text-left transition ${
                isSelected
                  ? 'border-[#0F766E] bg-[#CCFBF1]/30 shadow-sm'
                  : 'border-[#E2E8F0] bg-white hover:border-[#0F766E]/40'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono-id text-xs font-extrabold text-[#0F766E]">{b.id}</span>
                <Badge variant="navy">{b.ward}</Badge>
              </div>
              <p className="mt-1 text-sm font-bold text-[#0F172A]">{b.patientName}</p>
              <p className="truncate text-[11px] text-[#64748B]">{b.diagnosis}</p>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Vitals Trend Chart */}
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-clinical lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-extrabold text-[#0F172A]">
                Vitals Flowsheet — {activeBed?.patientName || 'Select Bed'}
              </h3>
              <p className="text-xs text-[#64748B]">Systolic BP, Pulse Rate &amp; SpO2% monitoring curve</p>
            </div>
            <Activity className="h-5 w-5 text-[#0F766E]" />
          </div>

          {patientVitals.length === 0 ? (
            <div className="flex h-60 items-center justify-center text-xs text-[#64748B]">
              No vitals charted yet for {activeBed?.patientName}. Click “Chart Vitals” above to add the baseline reading.
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={patientVitals} margin={{ top: 5, right: 15, left: -15, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="recordedAt" tick={{ fontSize: 10, fill: '#64748B' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
                  <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #E2E8F0', fontSize: '12px' }} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Line type="monotone" dataKey="bpSys" name="BP Systolic" stroke="#0F766E" strokeWidth={2.5} dot={{ r: 4 }} />
                  <Line type="monotone" dataKey="pulse" name="Pulse (bpm)" stroke="#DC2626" strokeWidth={2} dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="spo2" name="SpO2 (%)" stroke="#0284C7" strokeWidth={2} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Recent Vitals Entries */}
          <div className="mt-4 space-y-2 border-t border-[#E2E8F0] pt-4">
            {patientVitals.slice().reverse().slice(0, 3).map((v) => (
              <div key={v.id} className="rounded-xl bg-[#F8FAFC] p-3 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono-id font-bold text-[#0F766E]">{v.recordedAt}</span>
                  <span className="font-semibold text-[#0F172A]">
                    BP {v.bpSys}/{v.bpDia} • HR {v.pulse} • SpO2 {v.spo2}% • Temp {v.temp}°F • Sugar {v.sugar} mg/dL
                  </span>
                </div>
                {v.notes && <p className="mt-1 text-[#64748B]">Note ({v.nurse}): {v.notes}</p>}
              </div>
            ))}
          </div>
        </div>

        {/* Medication Administration Record (MAR) */}
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-clinical lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-extrabold text-[#0F172A]">Medication Administration (MAR)</h3>
              <p className="text-xs text-[#64748B]">Click to mark scheduled ward doses as administered</p>
            </div>
            <Badge variant="teal">Active Ward Rounds</Badge>
          </div>

          <div className="space-y-2.5">
            {marTasks.map((task) => {
              const isGiven = task.status === 'Given';
              return (
                <div
                  key={task.id}
                  className={`flex items-start justify-between gap-3 rounded-xl border p-3 text-xs transition ${
                    isGiven ? 'border-emerald-200 bg-emerald-50/40' : 'border-amber-200 bg-amber-50/50'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono-id font-bold text-[#0F172A]">{task.bedId}</span>
                      <span className="truncate font-bold text-[#0F766E]">{task.patientName}</span>
                    </div>
                    <p className="mt-1 font-bold text-[#0F172A]">{task.medicine}</p>
                    <p className="text-[11px] text-[#64748B]">
                      Schedule: {task.schedule} • Last: {task.lastGivenAt}
                    </p>
                  </div>
                  <Button
                    size="xs"
                    variant={isGiven ? 'soft' : 'primary'}
                    onClick={() => toggleMarTask(task.id, user?.name || 'Ward Nurse')}
                  >
                    {isGiven ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" /> Given
                      </>
                    ) : (
                      <>
                        <Clock className="h-3.5 w-3.5" /> Mark Given
                      </>
                    )}
                  </Button>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Record Vitals Modal */}
      <Modal
        open={vitalsModalOpen}
        onClose={() => setVitalsModalOpen(false)}
        title={`Chart Vitals — ${activeBed?.patientName}`}
        subtitle={`Bed ${activeBed?.id} (${activeBed?.uhid})`}
      >
        <form onSubmit={handleSaveVitals} className="space-y-3.5 text-xs">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div>
              <label className="mb-1 block font-bold text-[#475569]">BP Systolic</label>
              <input type="number" required value={form.bpSys} onChange={(e) => setForm({ ...form, bpSys: e.target.value })} className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 font-mono-id font-bold" />
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#475569]">BP Diastolic</label>
              <input type="number" required value={form.bpDia} onChange={(e) => setForm({ ...form, bpDia: e.target.value })} className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 font-mono-id font-bold" />
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#475569]">Pulse (bpm)</label>
              <input type="number" required value={form.pulse} onChange={(e) => setForm({ ...form, pulse: e.target.value })} className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 font-mono-id font-bold" />
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#475569]">SpO2 (%)</label>
              <input type="number" required value={form.spo2} onChange={(e) => setForm({ ...form, spo2: e.target.value })} className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 font-mono-id font-bold" />
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#475569]">Temp (°F)</label>
              <input type="number" step="0.1" required value={form.temp} onChange={(e) => setForm({ ...form, temp: e.target.value })} className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 font-mono-id font-bold" />
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#475569]">Resp Rate</label>
              <input type="number" value={form.rr} onChange={(e) => setForm({ ...form, rr: e.target.value })} className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 font-mono-id font-bold" />
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#475569]">RBS (mg/dL)</label>
              <input type="number" value={form.sugar} onChange={(e) => setForm({ ...form, sugar: e.target.value })} className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 font-mono-id font-bold" />
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#475569]">Pain (0-10)</label>
              <input type="number" min="0" max="10" value={form.pain} onChange={(e) => setForm({ ...form, pain: e.target.value })} className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 font-mono-id font-bold" />
            </div>
          </div>
          <div>
            <label className="mb-1 block font-bold text-[#475569]">Nursing Observation Notes</label>
            <textarea rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Patient alert, IV cannula patent, intake/output normal..." className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2" />
          </div>
          <Button type="submit" variant="primary" className="w-full">
            Save Vitals Entry
          </Button>
        </form>
      </Modal>
    </div>
  );
}
