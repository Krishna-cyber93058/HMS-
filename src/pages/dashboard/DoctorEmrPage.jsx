import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Stethoscope,
  Plus,
  Trash2,
  FlaskConical,
  Pill,
  CheckCircle2,
  AlertTriangle,
  Printer,
} from 'lucide-react';
import { useHospital } from '../../context/HospitalContext';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/common/Button';
import { Badge, getStatusVariant } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { PrintablePrescription } from '../../components/print/PrintablePrescription';
import { formatDateIN } from '../../utils/formatters';

export function DoctorEmrPage() {
  const { user } = useAuth();
  const {
    patients,
    appointments,
    medicines,
    labCatalog,
    labOrders,
    saveConsultationEMR,
  } = useHospital();

  const [searchParams] = useSearchParams();
  const initialUhid = searchParams.get('uhid') || 'UHID-2026-0007';
  const initialAppt = searchParams.get('appt') || '';

  const [selectedUhid, setSelectedUhid] = useState(initialUhid);
  const [selectedApptId, setSelectedApptId] = useState(initialAppt);

  // Clinical Form State
  const [complaint, setComplaint] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [notes, setNotes] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');

  // E-Prescription Builder State
  const [rxItems, setRxItems] = useState([
    { medicineId: 'MED-101', medicineName: 'Dolo 650mg Strip (15 Tabs)', dosage: '1-0-1', timing: 'After Food', duration: '5 Days', qty: 1 },
  ]);
  const [pickMedId, setPickMedId] = useState(medicines[0]?.id || 'MED-101');

  // Lab Order Selection
  const [selectedLabCodes, setSelectedLabCodes] = useState([]);

  // Printable Preview Modal
  const [printRxData, setPrintRxData] = useState(null);
  const [savedBanner, setSavedBanner] = useState('');

  useEffect(() => {
    const qUhid = searchParams.get('uhid');
    const qAppt = searchParams.get('appt');
    if (qUhid) setSelectedUhid(qUhid);
    if (qAppt) setSelectedApptId(qAppt);
  }, [searchParams]);

  const activePatient = useMemo(
    () => patients.find((p) => p.uhid === selectedUhid) || patients[0],
    [patients, selectedUhid]
  );

  const queueAppts = useMemo(
    () =>
      appointments.filter((a) =>
        ['Checked-In', 'In Consultation', 'Scheduled'].includes(a.status)
      ),
    [appointments]
  );

  const patientLabHistory = useMemo(
    () => labOrders.filter((l) => l.uhid === activePatient?.uhid),
    [labOrders, activePatient]
  );

  const handleSelectAppt = (appt) => {
    setSelectedUhid(appt.uhid);
    setSelectedApptId(appt.id);
    if (appt.notes && !complaint) setComplaint(appt.notes);
  };

  const handleAddMedToRx = () => {
    const med = medicines.find((m) => m.id === pickMedId);
    if (!med) return;
    setRxItems((prev) => [
      ...prev,
      {
        medicineId: med.id,
        medicineName: med.name,
        dosage: '1-0-1',
        timing: 'After Food',
        duration: '5 Days',
        qty: 1,
      },
    ]);
  };

  const handleUpdateRxField = (index, field, val) => {
    setRxItems((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, [field]: val } : item))
    );
  };

  const toggleLabTest = (code) => {
    setSelectedLabCodes((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]
    );
  };

  const handleSaveEMR = (e) => {
    e.preventDefault();
    if (!activePatient || !diagnosis.trim()) return;

    const consultantName = user?.role === 'Doctor' ? user.name : 'Dr. Arvind Deshmukh';
    const consultantDept = user?.role === 'Doctor' ? user.department : 'General Medicine';

    const result = saveConsultationEMR({
      appointmentId: selectedApptId,
      uhid: activePatient.uhid,
      doctor: consultantName,
      department: consultantDept,
      complaint: complaint || 'Routine clinical evaluation',
      diagnosis,
      notes,
      prescribedItems: rxItems,
      orderedTests: selectedLabCodes,
      followUpDate,
    });

    const orderedNames = selectedLabCodes
      .map((c) => labCatalog.find((t) => t.code === c)?.name)
      .filter(Boolean);

    setPrintRxData({
      patientName: activePatient.name,
      uhid: activePatient.uhid,
      age: activePatient.age,
      gender: activePatient.gender,
      allergies: activePatient.allergies,
      doctor: consultantName,
      department: consultantDept,
      date: new Date().toISOString().split('T')[0],
      complaint: complaint || 'Clinical Consultation',
      diagnosis,
      items: rxItems,
      orderedTests: orderedNames,
      notes: followUpDate ? `${notes} • Follow-up on ${followUpDate}` : notes,
    });

    setSavedBanner(
      `Consultation saved to ${activePatient.uhid} EMR${result?.createdRx ? ` • Rx ${result.createdRx.id} sent to Pharmacy` : ''}${result?.createdLabs?.length ? ` • ${result.createdLabs.length} Lab Order(s) queued` : ''}.`
    );
    setComplaint('');
    setDiagnosis('');
    setNotes('');
    setSelectedLabCodes([]);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0F172A]">Doctor Consultation &amp; EMR Workbench</h1>
          <p className="text-sm text-[#64748B]">
            Capture clinical notes, prescribe pharmacy-stocked medicines, order pathology/radiology tests, and print Rx.
          </p>
        </div>
      </div>

      {savedBanner && (
        <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-bold text-[#16A34A]">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4" />
            {savedBanner}
          </span>
          <button type="button" onClick={() => setSavedBanner('')} className="underline">Dismiss</button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left OPD Queue & Patient Selector */}
        <div className="space-y-4 lg:col-span-4">
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-clinical">
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#64748B]">
              Select Any Registered Patient
            </label>
            <select
              value={selectedUhid}
              onChange={(e) => {
                setSelectedUhid(e.target.value);
                setSelectedApptId('');
              }}
              className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs font-semibold text-[#0F172A]"
            >
              {patients.map((p) => (
                <option key={p.uhid} value={p.uhid}>
                  {p.name} ({p.uhid})
                </option>
              ))}
            </select>
          </div>

          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-clinical">
            <h3 className="mb-3 text-xs font-extrabold uppercase tracking-wider text-[#64748B]">
              Active OPD Consultation Queue ({queueAppts.length})
            </h3>
            <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
              {queueAppts.map((appt) => {
                const active = appt.uhid === activePatient?.uhid && appt.id === selectedApptId;
                return (
                  <button
                    key={appt.id}
                    type="button"
                    onClick={() => handleSelectAppt(appt)}
                    className={`w-full rounded-xl border p-3 text-left transition ${
                      active
                        ? 'border-[#0F766E] bg-[#CCFBF1]/35'
                        : 'border-[#E2E8F0] bg-[#F8FAFC] hover:border-[#0F766E]/40'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono-id text-xs font-extrabold text-[#0F766E]">{appt.token}</span>
                      <Badge variant={getStatusVariant(appt.status)}>{appt.status}</Badge>
                    </div>
                    <p className="mt-1 text-xs font-bold text-[#0F172A]">{appt.patientName}</p>
                    <p className="text-[11px] text-[#64748B]">
                      {appt.department} • {appt.timeSlot}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Patient History & Lab Snapshot */}
          {activePatient && (
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-clinical space-y-3">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#64748B]">
                Recent Lab Orders &amp; History
              </h3>
              {patientLabHistory.length === 0 ? (
                <p className="text-xs text-[#64748B]">No prior lab orders for this UHID.</p>
              ) : (
                <div className="space-y-2 text-xs">
                  {patientLabHistory.slice(0, 4).map((l) => (
                    <div key={l.id} className="flex items-center justify-between rounded-lg bg-[#F8FAFC] p-2">
                      <div>
                        <p className="font-bold text-[#0F172A]">{l.testName}</p>
                        <p className="font-mono-id text-[10px] text-[#64748B]">{l.id} • {formatDateIN(l.orderDate)}</p>
                      </div>
                      <Badge variant={getStatusVariant(l.status)}>{l.status}</Badge>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Clinical Encounter Form */}
        <div className="lg:col-span-8">
          {activePatient && (
            <form onSubmit={handleSaveEMR} className="space-y-5">
              {/* Patient Clinical Banner */}
              <div className="rounded-2xl border border-[#0F766E]/30 bg-white p-5 shadow-clinical">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono-id rounded-lg bg-[#0F172A] px-2.5 py-1 text-xs font-bold text-white">
                        {activePatient.uhid}
                      </span>
                      <h2 className="text-lg font-extrabold text-[#0F172A]">{activePatient.name}</h2>
                      <Badge variant="teal">{activePatient.bloodGroup}</Badge>
                    </div>
                    <p className="mt-1 text-xs text-[#64748B]">
                      {activePatient.age} Years • {activePatient.gender} • {activePatient.phone} • Insurance: {activePatient.insurance}
                    </p>
                  </div>

                  {activePatient.allergies && activePatient.allergies[0] !== 'None Known' && (
                    <div className="flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-bold text-[#DC2626]">
                      <AlertTriangle className="h-4 w-4" />
                      Allergies: {activePatient.allergies.join(', ')}
                    </div>
                  )}
                </div>
              </div>

              {/* Clinical Assessment */}
              <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-clinical space-y-4">
                <div className="flex items-center gap-2 border-b border-[#E2E8F0] pb-2">
                  <Stethoscope className="h-4 w-4 text-[#0F766E]" />
                  <h3 className="text-sm font-extrabold text-[#0F172A]">Clinical Assessment &amp; Diagnosis</h3>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#475569]">Chief Complaints</label>
                    <textarea
                      rows={2}
                      value={complaint}
                      onChange={(e) => setComplaint(e.target.value)}
                      placeholder="Presenting symptoms, duration, severity..."
                      className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs focus:border-[#0F766E] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#475569]">Provisional / Final Diagnosis *</label>
                    <textarea
                      rows={2}
                      required
                      value={diagnosis}
                      onChange={(e) => setDiagnosis(e.target.value)}
                      placeholder="e.g., Essential Hypertension / Acute Viral Pyrexia"
                      className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs font-semibold focus:border-[#0F766E] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-bold text-[#475569]">Examination &amp; Clinical Notes</label>
                    <input
                      type="text"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Chest clear, S1 S2 normal, diet/lifestyle counseling..."
                      className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs focus:border-[#0F766E] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#475569]">Follow-Up Date</label>
                    <input
                      type="date"
                      value={followUpDate}
                      onChange={(e) => setFollowUpDate(e.target.value)}
                      className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs focus:border-[#0F766E] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* E-Prescription Builder */}
              <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-clinical space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-2">
                  <div className="flex items-center gap-2">
                    <Pill className="h-4 w-4 text-[#0F766E]" />
                    <h3 className="text-sm font-extrabold text-[#0F172A]">E-Prescription (Auto-Routed to Pharmacy)</h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={pickMedId}
                      onChange={(e) => setPickMedId(e.target.value)}
                      className="max-w-[230px] rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1.5 text-xs font-semibold"
                    >
                      {medicines.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name} (Stock: {m.stock})
                        </option>
                      ))}
                    </select>
                    <Button type="button" size="xs" variant="soft" onClick={handleAddMedToRx}>
                      <Plus className="h-3.5 w-3.5" /> Add Med
                    </Button>
                  </div>
                </div>

                {rxItems.length === 0 ? (
                  <p className="text-xs text-[#64748B]">No medicines added yet. Pick from Pharmacy inventory above.</p>
                ) : (
                  <div className="space-y-2.5">
                    {rxItems.map((item, idx) => (
                      <div
                        key={idx}
                        className="grid grid-cols-1 gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 sm:grid-cols-12 sm:items-center"
                      >
                        <div className="sm:col-span-4">
                          <p className="text-xs font-bold text-[#0F172A]">{item.medicineName}</p>
                        </div>
                        <div className="sm:col-span-2">
                          <select
                            value={item.dosage}
                            onChange={(e) => handleUpdateRxField(idx, 'dosage', e.target.value)}
                            className="w-full rounded-lg border border-[#E2E8F0] bg-white px-2 py-1 text-xs font-mono-id"
                          >
                            {['1-0-1', '1-0-0', '0-0-1', '1-1-1', 'SOS'].map((d) => (
                              <option key={d} value={d}>{d}</option>
                            ))}
                          </select>
                        </div>
                        <div className="sm:col-span-2">
                          <select
                            value={item.timing}
                            onChange={(e) => handleUpdateRxField(idx, 'timing', e.target.value)}
                            className="w-full rounded-lg border border-[#E2E8F0] bg-white px-2 py-1 text-xs"
                          >
                            {['After Food', 'Before Food', 'Empty Stomach', 'Bedtime'].map((t) => (
                              <option key={t} value={t}>{t}</option>
                            ))}
                          </select>
                        </div>
                        <div className="sm:col-span-2">
                          <input
                            type="text"
                            value={item.duration}
                            onChange={(e) => handleUpdateRxField(idx, 'duration', e.target.value)}
                            className="w-full rounded-lg border border-[#E2E8F0] bg-white px-2 py-1 text-xs"
                          />
                        </div>
                        <div className="flex items-center justify-between gap-2 sm:col-span-2">
                          <input
                            type="number"
                            min="1"
                            value={item.qty}
                            onChange={(e) => handleUpdateRxField(idx, 'qty', Number(e.target.value))}
                            className="w-14 rounded-lg border border-[#E2E8F0] bg-white px-2 py-1 text-xs font-bold text-center"
                          />
                          <button
                            type="button"
                            onClick={() => setRxItems((prev) => prev.filter((_, i) => i !== idx))}
                            className="rounded-lg p-1 text-[#DC2626] hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Lab & Diagnostic Order Checkboxes */}
              <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-clinical space-y-3">
                <div className="flex items-center gap-2 border-b border-[#E2E8F0] pb-2">
                  <FlaskConical className="h-4 w-4 text-[#0284C7]" />
                  <h3 className="text-sm font-extrabold text-[#0F172A]">Order Pathology &amp; Radiology Tests</h3>
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-3">
                  {labCatalog.map((test) => {
                    const checked = selectedLabCodes.includes(test.code);
                    return (
                      <label
                        key={test.code}
                        className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-xs transition ${
                          checked
                            ? 'border-[#0284C7] bg-sky-50 font-bold text-[#0F172A]'
                            : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:border-slate-300'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleLabTest(test.code)}
                          className="accent-[#0F766E]"
                        />
                        <span className="truncate">{test.name}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-3">
                <Button type="submit" variant="primary" size="lg">
                  <Printer className="h-4 w-4" />
                  Save EMR, Send Orders &amp; Preview Prescription
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Printable Prescription Modal */}
      <Modal
        open={!!printRxData}
        onClose={() => setPrintRxData(null)}
        title="Printable OPD Prescription"
        size="lg"
      >
        <PrintablePrescription data={printRxData} onClose={() => setPrintRxData(null)} />
      </Modal>
    </div>
  );
}
