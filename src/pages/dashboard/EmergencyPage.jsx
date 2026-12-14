import React, { useMemo, useState } from 'react';
import { Siren, Ambulance, Droplets, Plus, Minus, ShieldAlert } from 'lucide-react';
import { useHospital } from '../../context/HospitalContext';
import { Button } from '../../components/common/Button';
import { Badge, getStatusVariant } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';

export function EmergencyPage() {
  const {
    emergencyCases,
    ambulances,
    bloodBank,
    staff,
    addEmergencyCase,
    updateEmergencyStatus,
    updateAmbulance,
    updateBloodBankUnits,
  } = useHospital();

  const doctors = useMemo(() => staff.filter((s) => s.role === 'Doctor'), [staff]);
  const [erModalOpen, setErModalOpen] = useState(false);

  const [form, setForm] = useState({
    patientName: '',
    age: '35',
    gender: 'Male',
    phone: '',
    triageLevel: 'Red - Resuscitation',
    complaint: '',
    bp: '100/70',
    pulse: '110',
    spo2: '94',
    temp: '98.6',
    assignedDoctor: doctors[6]?.name || 'Dr. Siddharth Malhotra',
    mlc: false,
    bay: 'Resus Bay 2',
  });

  const handleLogEr = (e) => {
    e.preventDefault();
    if (!form.patientName.trim() || !form.complaint.trim()) return;
    addEmergencyCase({
      patientName: form.patientName,
      age: Number(form.age),
      gender: form.gender,
      phone: form.phone,
      triageLevel: form.triageLevel,
      complaint: form.complaint,
      vitals: { bp: form.bp, pulse: Number(form.pulse), spo2: Number(form.spo2), temp: form.temp },
      assignedDoctor: form.assignedDoctor,
      mlc: form.mlc,
      bay: form.bay,
    });
    setErModalOpen(false);
    setForm({ ...form, patientName: '', phone: '', complaint: '' });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0F172A]">Emergency Triage, Ambulance &amp; Blood Bank</h1>
          <p className="text-sm text-[#64748B]">
            24x7 Casualty ESI triage bays, ALS/BLS ambulance fleet dispatch, and real-time blood component stock.
          </p>
        </div>
        <Button variant="danger" onClick={() => setErModalOpen(true)}>
          <Siren className="h-4 w-4" /> Log Emergency Arrival
        </Button>
      </div>

      {/* ER Triage Queue */}
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-clinical">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-[#DC2626]" />
            <h2 className="text-base font-extrabold text-[#0F172A]">Active Casualty &amp; Trauma Bays ({emergencyCases.length})</h2>
          </div>
          <Badge variant="danger" dot>24x7 Resuscitation Active</Badge>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {emergencyCases.map((er) => (
            <div key={er.id} className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="font-mono-id text-xs font-extrabold text-[#0F172A]">{er.id} • {er.bay}</span>
                  <h3 className="text-sm font-extrabold text-[#0F172A]">{er.patientName}</h3>
                  <p className="text-[11px] text-[#64748B]">{er.age}Y / {er.gender} • {er.phone}</p>
                </div>
                <Badge variant={getStatusVariant(er.triageLevel)}>{er.triageLevel.split(' ')[0]}</Badge>
              </div>

              <p className="rounded-lg bg-white p-2.5 text-xs font-semibold text-[#1E293B] border border-[#E2E8F0]">
                {er.complaint}
              </p>

              <div className="flex flex-wrap gap-2 font-mono-id text-[11px] font-bold text-[#475569]">
                <span>BP: {er.vitals?.bp}</span>
                <span>• HR: {er.vitals?.pulse}</span>
                <span>• SpO2: {er.vitals?.spo2}%</span>
                {er.mlc && <Badge variant="warning">MLC Case</Badge>}
              </div>

              <div className="flex items-center justify-between border-t border-[#E2E8F0] pt-2.5 text-xs">
                <span className="font-semibold text-[#0F766E]">{er.assignedDoctor}</span>
                <select
                  value={er.status}
                  onChange={(e) => updateEmergencyStatus(er.id, e.target.value)}
                  className="rounded-lg border border-[#E2E8F0] bg-white px-2 py-1 text-[11px] font-bold"
                >
                  <option value="Under Stabilization">Under Stabilization</option>
                  <option value="X-Ray Ordered">Diagnostics Ordered</option>
                  <option value="Observation">Observation</option>
                  <option value="Shifted to ICU">Shifted to ICU</option>
                  <option value="Discharged">Discharged</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Ambulance Fleet Dispatch */}
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-clinical lg:col-span-5 space-y-4">
          <div className="flex items-center gap-2">
            <Ambulance className="h-5 w-5 text-[#0F766E]" />
            <h2 className="text-base font-extrabold text-[#0F172A]">Ambulance Fleet (108 Desk)</h2>
          </div>
          <div className="space-y-3">
            {ambulances.map((amb) => (
              <div key={amb.id} className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 text-xs">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-mono-id font-extrabold text-[#0F172A]">{amb.vehicleNo}</span>
                    <span className="ml-2 text-[#0F766E] font-bold">{amb.type}</span>
                  </div>
                  <Badge variant={getStatusVariant(amb.status)} dot>{amb.status}</Badge>
                </div>
                <p className="mt-1 text-[#64748B]">Driver: {amb.driver} ({amb.phone})</p>
                <p className="mt-0.5 font-medium text-[#1E293B]">Location: {amb.location}</p>
                <div className="mt-2.5 flex gap-2">
                  {amb.status === 'Available' ? (
                    <Button
                      size="xs"
                      variant="primary"
                      onClick={() => updateAmbulance(amb.id, { status: 'On Trip', location: 'Dispatched to Emergency Call' })}
                    >
                      Dispatch Now
                    </Button>
                  ) : (
                    <Button
                      size="xs"
                      variant="soft"
                      onClick={() => updateAmbulance(amb.id, { status: 'Available', location: 'Hospital Gate 1 Bay' })}
                    >
                      Mark Returned / Available
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Blood Bank Inventory */}
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-clinical lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Droplets className="h-5 w-5 text-[#DC2626]" />
              <h2 className="text-base font-extrabold text-[#0F172A]">Blood Bank Component Inventory</h2>
            </div>
            <Badge variant="info">Licensed BB/HR/2026</Badge>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-y border-[#E2E8F0] bg-[#F8FAFC] text-[#64748B]">
                <tr>
                  <th className="py-2.5 px-3 font-bold">Blood Grp</th>
                  <th className="py-2.5 px-3 font-bold text-center">Whole Blood</th>
                  <th className="py-2.5 px-3 font-bold text-center">PRBC</th>
                  <th className="py-2.5 px-3 font-bold text-center">Platelets (RDP)</th>
                  <th className="py-2.5 px-3 font-bold text-center">FFP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {bloodBank.map((row) => (
                  <tr key={row.group}>
                    <td className="py-2.5 px-3">
                      <span className="inline-flex h-8 w-10 items-center justify-center rounded-lg bg-red-50 font-mono-id font-extrabold text-[#DC2626] border border-red-200">
                        {row.group}
                      </span>
                    </td>
                    {['wholeBlood', 'prbc', 'platelets', 'ffp'].map((comp) => (
                      <td key={comp} className="py-2.5 px-2 text-center">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => updateBloodBankUnits(row.group, comp, -1)}
                            className="rounded border border-[#E2E8F0] p-0.5 hover:bg-slate-100"
                            title="Issue 1 Unit"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className={`font-mono-id w-6 font-extrabold ${row[comp] <= 2 ? 'text-[#DC2626]' : 'text-[#0F172A]'}`}>
                            {row[comp]}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateBloodBankUnits(row.group, comp, 1)}
                            className="rounded border border-[#E2E8F0] p-0.5 hover:bg-slate-100"
                            title="Add 1 Unit"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Log Emergency Arrival Modal */}
      <Modal open={erModalOpen} onClose={() => setErModalOpen(false)} title="Log Emergency / Trauma Arrival">
        <form onSubmit={handleLogEr} className="space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-bold text-[#475569]">Patient Name *</label>
              <input type="text" required value={form.patientName} onChange={(e) => setForm({ ...form, patientName: e.target.value })} className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2" />
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#475569]">Triage Level</label>
              <select value={form.triageLevel} onChange={(e) => setForm({ ...form, triageLevel: e.target.value })} className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 font-bold">
                <option value="Red - Resuscitation">Red - Resuscitation</option>
                <option value="Orange - Emergent">Orange - Emergent</option>
                <option value="Yellow - Urgent">Yellow - Urgent</option>
                <option value="Green - Non-Urgent">Green - Non-Urgent</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block font-bold text-[#475569]">Age</label>
              <input type="number" value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2" />
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#475569]">Gender</label>
              <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })} className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2">
                <option>Male</option>
                <option>Female</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#475569]">Phone</label>
              <input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2" />
            </div>
          </div>
          <div>
            <label className="mb-1 block font-bold text-[#475569]">Presenting Emergency Complaint *</label>
            <input type="text" required value={form.complaint} onChange={(e) => setForm({ ...form, complaint: e.target.value })} placeholder="e.g., Acute dyspnea, RTA head injury..." className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2" />
          </div>
          <div className="grid grid-cols-4 gap-2">
            <div>
              <label className="mb-1 block font-bold text-[#475569]">BP</label>
              <input type="text" value={form.bp} onChange={(e) => setForm({ ...form, bp: e.target.value })} className="w-full rounded-xl border border-[#E2E8F0] px-2.5 py-2 font-mono-id" />
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#475569]">Pulse</label>
              <input type="number" value={form.pulse} onChange={(e) => setForm({ ...form, pulse: e.target.value })} className="w-full rounded-xl border border-[#E2E8F0] px-2.5 py-2 font-mono-id" />
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#475569]">SpO2 %</label>
              <input type="number" value={form.spo2} onChange={(e) => setForm({ ...form, spo2: e.target.value })} className="w-full rounded-xl border border-[#E2E8F0] px-2.5 py-2 font-mono-id" />
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#475569]">Bay</label>
              <input type="text" value={form.bay} onChange={(e) => setForm({ ...form, bay: e.target.value })} className="w-full rounded-xl border border-[#E2E8F0] px-2.5 py-2" />
            </div>
          </div>
          <label className="inline-flex items-center gap-2 font-bold text-[#D97706]">
            <input type="checkbox" checked={form.mlc} onChange={(e) => setForm({ ...form, mlc: e.target.checked })} />
            Flag as Medico-Legal Case (MLC)
          </label>
          <Button type="submit" variant="danger" className="w-full">Admit to Emergency Triage</Button>
        </form>
      </Modal>
    </div>
  );
}
