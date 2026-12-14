import React, { useMemo, useState } from 'react';
import {
  UserPlus,
  Eye,
  FileText,
  Pill,
  Activity,
  ReceiptIndianRupee,
  AlertTriangle,
} from 'lucide-react';
import { useHospital } from '../../context/HospitalContext';
import { Button } from '../../components/common/Button';
import { Badge, getStatusVariant } from '../../components/common/Badge';
import { DataTable } from '../../components/common/DataTable';
import { SearchBar } from '../../components/common/SearchBar';
import { Modal } from '../../components/common/Modal';
import { PrintableLabReport } from '../../components/print/PrintableLabReport';
import { formatDateIN, formatINR } from '../../utils/formatters';

export function PatientsPage() {
  const {
    patients,
    labOrders,
    labCatalog,
    prescriptions,
    invoices,
    nursingVitals,
    beds,
    registerPatient,
  } = useHospital();

  const [search, setSearch] = useState('');
  const [bloodFilter, setBloodFilter] = useState('All');
  const [registerOpen, setRegisterOpen] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [profileTab, setProfileTab] = useState('visits');
  const [previewLab, setPreviewLab] = useState(null);

  // New Patient Form
  const [form, setForm] = useState({
    name: '',
    age: '',
    gender: 'Male',
    bloodGroup: 'B+',
    phone: '',
    address: '',
    emergencyContact: '',
    allergies: '',
    insurance: 'Self Pay',
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return patients.filter((p) => {
      const matchBlood = bloodFilter === 'All' || p.bloodGroup === bloodFilter;
      const matchSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.uhid.toLowerCase().includes(q) ||
        p.phone.toLowerCase().includes(q) ||
        p.insurance.toLowerCase().includes(q);
      return matchBlood && matchSearch;
    });
  }, [patients, search, bloodFilter]);

  const handleRegister = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim()) return;
    const created = registerPatient(form);
    setRegisterOpen(false);
    setForm({
      name: '',
      age: '',
      gender: 'Male',
      bloodGroup: 'B+',
      phone: '',
      address: '',
      emergencyContact: '',
      allergies: '',
      insurance: 'Self Pay',
    });
    setSelectedPatient(created);
  };

  const patientLabs = useMemo(
    () => (selectedPatient ? labOrders.filter((l) => l.uhid === selectedPatient.uhid) : []),
    [selectedPatient, labOrders]
  );

  const patientRx = useMemo(
    () => (selectedPatient ? prescriptions.filter((r) => r.uhid === selectedPatient.uhid) : []),
    [selectedPatient, prescriptions]
  );

  const patientBills = useMemo(
    () => (selectedPatient ? invoices.filter((i) => i.uhid === selectedPatient.uhid) : []),
    [selectedPatient, invoices]
  );

  const patientVitals = useMemo(
    () => (selectedPatient ? nursingVitals.filter((v) => v.uhid === selectedPatient.uhid) : []),
    [selectedPatient, nursingVitals]
  );

  const patientBed = useMemo(
    () => (selectedPatient ? beds.find((b) => b.uhid === selectedPatient.uhid && b.status === 'Occupied') : null),
    [selectedPatient, beds]
  );

  const columns = [
    {
      key: 'uhid',
      header: 'UHID & ABHA',
      render: (row) => (
        <div>
          <span className="font-mono-id rounded bg-[#CCFBF1]/60 px-2 py-0.5 text-xs font-bold text-[#0F766E]">
            {row.uhid}
          </span>
          <p className="mt-1 font-mono-id text-[10px] text-[#64748B]">ABHA: {row.abhaId}</p>
        </div>
      ),
    },
    {
      key: 'name',
      header: 'Patient Demographics',
      render: (row) => (
        <div>
          <p className="font-bold text-[#0F172A]">{row.name}</p>
          <p className="text-xs text-[#64748B]">
            {row.age} Yrs • {row.gender} • {row.phone}
          </p>
        </div>
      ),
    },
    {
      key: 'bloodGroup',
      header: 'Blood Grp',
      render: (row) => <Badge variant="danger">{row.bloodGroup}</Badge>,
    },
    {
      key: 'insurance',
      header: 'Insurance / TPA',
      render: (row) => <span className="text-xs font-semibold text-[#1E293B]">{row.insurance}</span>,
    },
    {
      key: 'visits',
      header: 'Visits',
      render: (row) => (
        <span className="font-mono-id text-xs font-bold text-[#0F766E]">
          {(row.visitHistory || []).length} record(s)
        </span>
      ),
    },
    {
      key: 'actions',
      header: '360° Record',
      align: 'right',
      render: (row) => (
        <Button
          size="xs"
          variant="soft"
          onClick={() => {
            setProfileTab('visits');
            setSelectedPatient(row);
          }}
        >
          <Eye className="h-3.5 w-3.5" /> View 360° EMR
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0F172A]">Patient Registry &amp; UHID Master</h1>
          <p className="text-sm text-[#64748B]">
            Register patients with auto-generated UHIDs, track allergies, ABHA health IDs, and view 360° clinical records.
          </p>
        </div>
        <Button variant="primary" onClick={() => setRegisterOpen(true)}>
          <UserPlus className="h-4 w-4" />
          Register New Patient
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-clinical">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search by UHID, Name, Phone, or Insurance..."
          className="flex-1 min-w-[220px]"
        />
        <select
          value={bloodFilter}
          onChange={(e) => setBloodFilter(e.target.value)}
          className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs font-semibold text-[#0F172A]"
        >
          <option value="All">All Blood Groups</option>
          {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((bg) => (
            <option key={bg} value={bg}>{bg}</option>
          ))}
        </select>
      </div>

      <DataTable columns={columns} data={filtered} emptyMessage="No patient records found." />

      {/* Register Patient Modal */}
      <Modal
        open={registerOpen}
        onClose={() => setRegisterOpen(false)}
        title="Register New Patient"
        subtitle="Unique UHID (UHID-2026-XXXX) is generated automatically upon registration"
      >
        <form onSubmit={handleRegister} className="space-y-3.5 text-sm">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#475569]">Full Name *</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g., Aarav Sharma"
                className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#475569]">Mobile Number *</label>
              <input
                type="tel"
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+91-98XXX-XXXXX"
                className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#475569]">Age *</label>
              <input
                type="number"
                required
                min="0"
                max="120"
                value={form.age}
                onChange={(e) => setForm({ ...form, age: e.target.value })}
                className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#475569]">Gender</label>
              <select
                value={form.gender}
                onChange={(e) => setForm({ ...form, gender: e.target.value })}
                className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#475569]">Blood Group</label>
              <select
                value={form.bloodGroup}
                onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}
                className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs"
              >
                {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((bg) => (
                  <option key={bg} value={bg}>{bg}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#475569]">Insurance / TPA</label>
              <input
                type="text"
                value={form.insurance}
                onChange={(e) => setForm({ ...form, insurance: e.target.value })}
                placeholder="Self Pay / Star Health / Ayushman"
                className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#475569]">Known Allergies (comma separated)</label>
              <input
                type="text"
                value={form.allergies}
                onChange={(e) => setForm({ ...form, allergies: e.target.value })}
                placeholder="e.g., Penicillin, Sulfa"
                className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#475569]">Residential Address</label>
            <input
              type="text"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              placeholder="House No, Sector, City, State"
              className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#475569]">Emergency Contact Person &amp; Phone</label>
            <input
              type="text"
              value={form.emergencyContact}
              onChange={(e) => setForm({ ...form, emergencyContact: e.target.value })}
              placeholder="Name (Relation) - +91-98XXX-XXXXX"
              className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs"
            />
          </div>

          <Button type="submit" variant="primary" className="w-full">
            Save &amp; Generate UHID
          </Button>
        </form>
      </Modal>

      {/* Patient 360° Profile Modal */}
      <Modal
        open={!!selectedPatient}
        onClose={() => {
          setSelectedPatient(null);
          setPreviewLab(null);
        }}
        title={selectedPatient ? `${selectedPatient.name} (${selectedPatient.uhid})` : ''}
        subtitle={
          selectedPatient
            ? `${selectedPatient.age} Yrs • ${selectedPatient.gender} • Blood: ${selectedPatient.bloodGroup} • ${selectedPatient.phone}`
            : ''
        }
        size="xl"
      >
        {selectedPatient && (
          previewLab ? (
            <PrintableLabReport
              order={previewLab}
              testMeta={labCatalog.find((t) => t.code === previewLab.testCode)}
              onClose={() => setPreviewLab(null)}
            />
          ) : (
            <div className="space-y-4">
              {/* Top Demographics & Active Admission */}
              <div className="grid grid-cols-1 gap-3 rounded-xl bg-[#F8FAFC] p-4 text-xs sm:grid-cols-3">
                <div>
                  <span className="text-[#64748B]">Address</span>
                  <p className="font-semibold text-[#0F172A]">{selectedPatient.address}</p>
                </div>
                <div>
                  <span className="text-[#64748B]">Emergency Contact</span>
                  <p className="font-semibold text-[#0F172A]">{selectedPatient.emergencyContact}</p>
                </div>
                <div>
                  <span className="text-[#64748B]">Insurance &amp; Allergies</span>
                  <p className="font-semibold text-[#0F766E]">{selectedPatient.insurance}</p>
                  {selectedPatient.allergies?.[0] !== 'None Known' && (
                    <p className="mt-0.5 inline-flex items-center gap-1 font-bold text-[#DC2626]">
                      <AlertTriangle className="h-3.5 w-3.5" /> {selectedPatient.allergies?.join(', ')}
                    </p>
                  )}
                </div>
              </div>

              {patientBed && (
                <div className="rounded-xl border border-sky-200 bg-sky-50 px-4 py-2.5 text-xs font-bold text-[#0284C7]">
                  Currently Admitted (IPD): {patientBed.ward} Bed {patientBed.id} under {patientBed.doctor} (Since {formatDateIN(patientBed.admitDate)})
                </div>
              )}

              {/* 360 Tabs */}
              <div className="flex flex-wrap gap-2 border-b border-[#E2E8F0] pb-2">
                {[
                  { id: 'visits', label: `Visit History (${(selectedPatient.visitHistory || []).length})`, icon: FileText },
                  { id: 'labs', label: `Lab Reports (${patientLabs.length})`, icon: FileText },
                  { id: 'rx', label: `Prescriptions (${patientRx.length})`, icon: Pill },
                  { id: 'vitals', label: `Vitals (${patientVitals.length})`, icon: Activity },
                  { id: 'billing', label: `Invoices (${patientBills.length})`, icon: ReceiptIndianRupee },
                ].map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setProfileTab(tab.id)}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                        profileTab === tab.id
                          ? 'bg-[#0F766E] text-white'
                          : 'bg-[#F8FAFC] text-[#64748B] hover:bg-slate-200/70'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {profileTab === 'visits' && (
                <div className="space-y-2.5">
                  {(selectedPatient.visitHistory || []).length === 0 ? (
                    <p className="py-6 text-center text-xs text-[#64748B]">No clinical visits recorded yet.</p>
                  ) : (
                    selectedPatient.visitHistory.map((v) => (
                      <div key={v.id} className="rounded-xl border border-[#E2E8F0] p-3.5 text-xs">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Badge variant={v.type === 'IPD' ? 'info' : 'teal'}>{v.type}</Badge>
                            <span className="font-bold text-[#0F172A]">{v.diagnosis}</span>
                          </div>
                          <span className="text-[#64748B]">{formatDateIN(v.date)}</span>
                        </div>
                        <p className="mt-1.5 text-[#475569]">
                          <strong>Complaint:</strong> {v.complaint}
                        </p>
                        <p className="mt-1 text-[#64748B]">
                          <strong>Consultant:</strong> {v.doctor} ({v.department}) — {v.notes}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              )}

              {profileTab === 'labs' && (
                <div className="space-y-2.5">
                  {patientLabs.length === 0 ? (
                    <p className="py-6 text-center text-xs text-[#64748B]">No lab orders for this patient.</p>
                  ) : (
                    patientLabs.map((l) => (
                      <div key={l.id} className="flex items-center justify-between rounded-xl border border-[#E2E8F0] p-3 text-xs">
                        <div>
                          <span className="font-mono-id font-bold text-[#0F766E]">{l.id}</span>
                          <p className="font-bold text-[#0F172A]">{l.testName}</p>
                          <p className="text-[#64748B]">{formatDateIN(l.orderDate)} • Referred by {l.doctor}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant={getStatusVariant(l.status)}>{l.status}</Badge>
                          {l.status === 'Completed' && (
                            <Button size="xs" variant="soft" onClick={() => setPreviewLab(l)}>
                              Print Report
                            </Button>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {profileTab === 'rx' && (
                <div className="space-y-2.5">
                  {patientRx.length === 0 ? (
                    <p className="py-6 text-center text-xs text-[#64748B]">No prescriptions recorded.</p>
                  ) : (
                    patientRx.map((rx) => (
                      <div key={rx.id} className="rounded-xl border border-[#E2E8F0] p-3.5 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-mono-id font-bold text-[#0F766E]">{rx.id} — {rx.doctor}</span>
                          <Badge variant={getStatusVariant(rx.status)}>{rx.status}</Badge>
                        </div>
                        <ul className="mt-2 list-disc pl-5 text-[#475569]">
                          {rx.items.map((m, i) => (
                            <li key={i}>{m.medicineName} ({m.dosage}, {m.timing} for {m.duration})</li>
                          ))}
                        </ul>
                      </div>
                    ))
                  )}
                </div>
              )}

              {profileTab === 'vitals' && (
                <div className="space-y-2">
                  {patientVitals.length === 0 ? (
                    <p className="py-6 text-center text-xs text-[#64748B]">No nursing vitals logged.</p>
                  ) : (
                    patientVitals.map((v) => (
                      <div key={v.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E2E8F0] p-3 text-xs">
                        <span className="font-mono-id font-semibold text-[#64748B]">{v.recordedAt} ({v.bedId})</span>
                        <span className="font-bold text-[#0F172A]">
                          BP: {v.bpSys}/{v.bpDia} | Pulse: {v.pulse} | SpO2: {v.spo2}% | Temp: {v.temp}°F
                        </span>
                      </div>
                    ))
                  )}
                </div>
              )}

              {profileTab === 'billing' && (
                <div className="space-y-2">
                  {patientBills.length === 0 ? (
                    <p className="py-6 text-center text-xs text-[#64748B]">No invoices found.</p>
                  ) : (
                    patientBills.map((inv) => (
                      <div key={inv.id} className="flex items-center justify-between rounded-xl border border-[#E2E8F0] p-3 text-xs">
                        <div>
                          <span className="font-mono-id font-bold text-[#0F172A]">{inv.id}</span>
                          <p className="text-[#64748B]">{formatDateIN(inv.date)} • {inv.category} ({inv.paymentMode})</p>
                        </div>
                        <div className="text-right">
                          <Badge variant={getStatusVariant(inv.status)}>{inv.status}</Badge>
                          <p className="mt-1 font-mono-id font-bold text-[#0F766E]">Paid: {formatINR(inv.paidAmount)}</p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          )
        )}
      </Modal>
    </div>
  );
}
