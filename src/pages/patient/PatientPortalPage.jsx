import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarCheck,
  FlaskConical,
  Pill,
  Activity,
  ReceiptIndianRupee,
  BedDouble,
  AlertTriangle,
  Printer,
  LogOut,
  Globe,
  ShieldCheck,
  Phone,
  MapPin,
  Stethoscope,
  CalendarPlus,
  CheckCircle2,
  FileText,
  UserRound,
} from 'lucide-react';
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
import { useAuth } from '../../context/AuthContext';
import { useHospital } from '../../context/HospitalContext';
import { HospitalLogo } from '../../components/common/HospitalLogo';
import { Button } from '../../components/common/Button';
import { Badge, getStatusVariant } from '../../components/common/Badge';
import { StatCard } from '../../components/common/StatCard';
import { Modal } from '../../components/common/Modal';
import { PrintableLabReport } from '../../components/print/PrintableLabReport';
import { PrintableInvoice } from '../../components/print/PrintableInvoice';
import { PrintablePrescription } from '../../components/print/PrintablePrescription';
import { DEPARTMENTS } from '../../data/mockHospitalMeta';
import {
  evaluateLabFlag,
  formatDateIN,
  formatINR,
  getDaysStayed,
  getTodayISO,
} from '../../utils/formatters';

function getInvoiceGrandTotal(inv) {
  const subTotal = (inv.items || []).reduce((s, i) => s + Number(i.qty) * Number(i.rate), 0);
  const taxable = Math.max(0, subTotal - Number(inv.discount || 0));
  const gst = Math.round(taxable * (Number(inv.gstPercent || 0) / 100));
  return taxable + gst;
}

export function PatientPortalPage() {
  const { user, logout } = useAuth();
  const {
    patients,
    appointments,
    labOrders,
    labCatalog,
    prescriptions,
    invoices,
    nursingVitals,
    beds,
    staff,
    bookAppointment,
  } = useHospital();

  const [activeTab, setActiveTab] = useState('overview');
  const [printLab, setPrintLab] = useState(null);
  const [printInvoice, setPrintInvoice] = useState(null);
  const [printRx, setPrintRx] = useState(null);
  const [bookModalOpen, setBookModalOpen] = useState(false);

  const doctors = useMemo(() => staff.filter((s) => s.role === 'Doctor'), [staff]);

  const patient = useMemo(
    () => patients.find((p) => p.uhid === (user?.uhid || user?.id)) || null,
    [patients, user]
  );

  // Patient-scoped clinical & billing records
  const myAppointments = useMemo(
    () => (patient ? appointments.filter((a) => a.uhid === patient.uhid) : []),
    [appointments, patient]
  );

  const myLabOrders = useMemo(
    () => (patient ? labOrders.filter((l) => l.uhid === patient.uhid) : []),
    [labOrders, patient]
  );

  const myPrescriptions = useMemo(
    () => (patient ? prescriptions.filter((r) => r.uhid === patient.uhid) : []),
    [prescriptions, patient]
  );

  const myInvoices = useMemo(
    () => (patient ? invoices.filter((i) => i.uhid === patient.uhid) : []),
    [invoices, patient]
  );

  const myVitals = useMemo(
    () => (patient ? nursingVitals.filter((v) => v.uhid === patient.uhid) : []),
    [nursingVitals, patient]
  );

  const activeBed = useMemo(
    () => (patient ? beds.find((b) => b.uhid === patient.uhid && b.status === 'Occupied') : null),
    [beds, patient]
  );

  // Quick booking state inside Patient Portal
  const [bookDept, setBookDept] = useState('Cardiology');
  const [bookDoc, setBookDoc] = useState('Dr. Arvind Deshmukh');
  const [bookDate, setBookDate] = useState(getTodayISO());
  const [bookSlot, setBookSlot] = useState('10:30 AM');
  const [bookNotes, setBookNotes] = useState('');
  const [bookedConfirm, setBookedConfirm] = useState(null);

  const billingSummary = useMemo(() => {
    let billed = 0;
    let paid = 0;
    myInvoices.forEach((inv) => {
      billed += getInvoiceGrandTotal(inv);
      paid += Number(inv.paidAmount || 0);
    });
    return { billed, paid, due: Math.max(0, billed - paid) };
  }, [myInvoices]);

  const completedLabCount = myLabOrders.filter((l) => l.status === 'Completed').length;
  const upcomingApptCount = myAppointments.filter((a) =>
    ['Scheduled', 'Checked-In', 'In Consultation'].includes(a.status)
  ).length;
  const latestVitals = myVitals[0] || null;

  const handleBookForSelf = (e) => {
    e.preventDefault();
    if (!patient) return;
    const created = bookAppointment(
      {
        uhid: patient.uhid,
        patientName: patient.name,
        phone: patient.phone,
        department: bookDept,
        doctor: bookDoc,
        date: bookDate,
        timeSlot: bookSlot,
        type: 'OPD Follow-up',
        notes: bookNotes || 'Booked via Patient Portal',
      },
      patient.name
    );
    setBookedConfirm(created);
    setBookNotes('');
  };

  if (!patient) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8FAFC] p-6 text-center">
        <h2 className="text-xl font-extrabold text-[#0F172A]">Patient Profile Not Found</h2>
        <p className="mt-1 text-sm text-[#64748B]">Please sign in again using your UHID or mobile number.</p>
        <Button variant="primary" className="mt-4" onClick={logout}>
          Return to Login
        </Button>
      </div>
    );
  }

  const tabs = [
    { id: 'overview', label: 'Overview & Summary', icon: ShieldCheck },
    { id: 'labs', label: `Lab Reports (${myLabOrders.length})`, icon: FlaskConical },
    { id: 'rx', label: `Prescriptions (${myPrescriptions.length})`, icon: Pill },
    { id: 'visits', label: `Appointments & Visits (${myAppointments.length})`, icon: CalendarCheck },
    { id: 'vitals', label: `Vitals & Trends (${myVitals.length})`, icon: Activity },
    { id: 'billing', label: `Bills & Invoices (${myInvoices.length})`, icon: ReceiptIndianRupee },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#1E293B]">
      {/* Top Patient Portal Navbar */}
      <header className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-md no-print">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-4">
            <Link to="/">
              <HospitalLogo />
            </Link>
            <span className="hidden rounded-full bg-[#CCFBF1] px-3 py-1 text-xs font-bold text-[#0F766E] sm:inline-flex">
              Patient Health Portal
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                setBookedConfirm(null);
                setBookModalOpen(true);
              }}
            >
              <CalendarPlus className="h-4 w-4" />
              Book OPD Slot
            </Button>
            <Link to="/">
              <Button variant="outline" size="sm">
                <Globe className="h-4 w-4" />
                Hospital Home
              </Button>
            </Link>
            <Button variant="ghost" size="sm" onClick={logout} className="!text-[#DC2626] hover:!bg-red-50">
              <LogOut className="h-4 w-4" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:py-8">
        {/* Patient Profile Header Banner */}
        <section className="rounded-2xl border border-[#E2E8F0] bg-gradient-to-r from-[#0F172A] via-[#132C3E] to-[#0F766E] p-6 text-white shadow-card">
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#CCFBF1] text-xl font-extrabold text-[#0F172A] shadow-sm">
                {user?.avatarInitials || <UserRound className="h-8 w-8" />}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl font-extrabold tracking-tight">{patient.name}</h1>
                  <span className="font-mono-id rounded-lg bg-white/15 px-2.5 py-0.5 text-xs font-bold text-[#CCFBF1]">
                    {patient.uhid}
                  </span>
                  <Badge variant="danger">{patient.bloodGroup}</Badge>
                </div>
                <p className="mt-1 text-xs text-slate-200 sm:text-sm">
                  {patient.age} Years • {patient.gender} &nbsp;|&nbsp; ABHA ID:{' '}
                  <span className="font-mono-id font-semibold text-[#CCFBF1]">{patient.abhaId}</span>
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-slate-200">
                  <span className="inline-flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5 text-[#CCFBF1]" /> {patient.phone}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-[#CCFBF1]" /> {patient.address}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#CCFBF1]" /> {patient.insurance}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-col items-start gap-2 sm:items-end">
              <div className="rounded-xl border border-white/15 bg-white/10 px-3.5 py-2 text-xs">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#CCFBF1]">Emergency Contact</p>
                <p className="mt-0.5 font-semibold text-white">{patient.emergencyContact}</p>
              </div>
              {patient.allergies && patient.allergies[0] !== 'None Known' && (
                <div className="inline-flex items-center gap-1.5 rounded-xl border border-red-300/40 bg-red-600/30 px-3 py-1.5 text-xs font-bold text-red-100">
                  <AlertTriangle className="h-4 w-4" />
                  Allergies: {patient.allergies.join(', ')}
                </div>
              )}
            </div>
          </div>

          {activeBed && (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-teal-400/30 bg-[#0F766E]/45 px-4 py-3 text-xs">
              <div className="flex items-center gap-2.5">
                <BedDouble className="h-5 w-5 text-[#CCFBF1]" />
                <div>
                  <p className="font-extrabold text-white">
                    Currently Admitted (IPD): {activeBed.ward} — Bed {activeBed.id} ({activeBed.floor})
                  </p>
                  <p className="text-slate-200">
                    Diagnosis: {activeBed.diagnosis} • Attending: {activeBed.doctor} • Admitted {formatDateIN(activeBed.admitDate)} ({getDaysStayed(activeBed.admitDate)} day stay)
                  </p>
                </div>
              </div>
              <span className="font-mono-id rounded-lg bg-white/15 px-2.5 py-1 font-bold text-[#CCFBF1]">
                Advance Deposited: {formatINR(activeBed.advancePaid)}
              </span>
            </div>
          )}
        </section>

        {/* 5 Personal Summary Stat Cards */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <StatCard
            title="OPD Appointments"
            value={myAppointments.length}
            subtitle={`${upcomingApptCount} Upcoming / Active`}
            icon={CalendarCheck}
            tone="teal"
            onClick={() => setActiveTab('visits')}
          />
          <StatCard
            title="Lab Reports"
            value={`${completedLabCount}/${myLabOrders.length}`}
            subtitle="Verified NABL reports ready"
            icon={FlaskConical}
            tone="sky"
            onClick={() => setActiveTab('labs')}
          />
          <StatCard
            title="Prescriptions"
            value={myPrescriptions.length}
            subtitle="Doctor E-Rx & medications"
            icon={Pill}
            tone="emerald"
            onClick={() => setActiveTab('rx')}
          />
          <StatCard
            title="Latest Vitals"
            value={latestVitals ? `${latestVitals.bpSys}/${latestVitals.bpDia}` : `${(patient.visitHistory || []).length} Visits`}
            subtitle={latestVitals ? `SpO2 ${latestVitals.spo2}% • HR ${latestVitals.pulse} bpm` : 'Clinical consultations'}
            icon={Activity}
            tone="amber"
            onClick={() => setActiveTab('vitals')}
          />
          <StatCard
            title="Bills & Payments"
            value={formatINR(billingSummary.paid)}
            subtitle={billingSummary.due > 0 ? `Due: ${formatINR(billingSummary.due)}` : 'All Invoices Settled'}
            icon={ReceiptIndianRupee}
            tone={billingSummary.due > 0 ? 'crimson' : 'navy'}
            onClick={() => setActiveTab('billing')}
          />
        </section>

        {/* Tab Navigation */}
        <div className="flex flex-wrap gap-2 border-b border-[#E2E8F0] pb-3 no-print">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
                  active
                    ? 'bg-[#0F766E] text-white shadow-sm'
                    : 'border border-[#E2E8F0] bg-white text-[#475569] hover:bg-slate-50'
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* TAB 1: OVERVIEW & SUMMARY */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Latest Diagnostic Reports */}
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-clinical lg:col-span-6 space-y-3">
              <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2">
                <h2 className="text-sm font-extrabold text-[#0F172A]">My Recent Lab &amp; Radiology Reports</h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('labs')}
                  className="text-xs font-bold text-[#0F766E] hover:underline"
                >
                  View All
                </button>
              </div>
              {myLabOrders.length === 0 ? (
                <p className="py-6 text-center text-xs text-[#64748B]">No diagnostic lab orders found for your UHID.</p>
              ) : (
                <div className="space-y-2.5">
                  {myLabOrders.slice(0, 4).map((order) => (
                    <div
                      key={order.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono-id font-bold text-[#0F766E]">{order.id}</span>
                          <Badge variant={getStatusVariant(order.status)}>{order.status}</Badge>
                        </div>
                        <p className="mt-1 font-bold text-[#0F172A]">{order.testName}</p>
                        <p className="text-[11px] text-[#64748B]">{formatDateIN(order.orderDate)} • {order.doctor}</p>
                      </div>
                      {order.status === 'Completed' && (
                        <Button size="xs" variant="primary" onClick={() => setPrintLab(order)}>
                          <Printer className="h-3.5 w-3.5" /> View Report
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Upcoming Appointments & Doctor Notes */}
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-clinical lg:col-span-6 space-y-3">
              <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2">
                <h2 className="text-sm font-extrabold text-[#0F172A]">Appointments &amp; Recent Consultations</h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('visits')}
                  className="text-xs font-bold text-[#0F766E] hover:underline"
                >
                  Full History
                </button>
              </div>

              {myAppointments.slice(0, 2).map((appt) => (
                <div key={appt.id} className="flex items-center justify-between rounded-xl border border-[#0F766E]/25 bg-[#CCFBF1]/25 p-3 text-xs">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono-id rounded bg-[#0F766E] px-2 py-0.5 font-bold text-white">{appt.token}</span>
                      <span className="font-bold text-[#0F172A]">{appt.doctor}</span>
                    </div>
                    <p className="mt-1 text-[#475569]">
                      {appt.department} • {formatDateIN(appt.date)} at {appt.timeSlot}
                    </p>
                  </div>
                  <Badge variant={getStatusVariant(appt.status)}>{appt.status}</Badge>
                </div>
              ))}

              {(patient.visitHistory || []).slice(0, 2).map((v) => (
                <div key={v.id} className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#0F172A]">{v.diagnosis}</span>
                    <Badge variant={v.type === 'IPD' ? 'info' : 'teal'}>{v.type} • {formatDateIN(v.date)}</Badge>
                  </div>
                  <p className="mt-1 text-[#475569]">{v.notes}</p>
                </div>
              ))}

              {myAppointments.length === 0 && (patient.visitHistory || []).length === 0 && (
                <p className="py-6 text-center text-xs text-[#64748B]">No appointments or consultations recorded yet.</p>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: LAB & DIAGNOSTIC REPORTS */}
        {activeTab === 'labs' && (
          <div className="space-y-4">
            {myLabOrders.length === 0 ? (
              <div className="rounded-2xl border border-[#E2E8F0] bg-white p-10 text-center text-sm text-[#64748B]">
                You do not have any lab or diagnostic orders yet.
              </div>
            ) : (
              myLabOrders.map((order) => {
                const testMeta = labCatalog.find((t) => t.code === order.testCode);
                return (
                  <div key={order.id} className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-clinical">
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E2E8F0] pb-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono-id text-xs font-extrabold text-[#0F766E]">{order.id}</span>
                          <span className="font-mono-id text-xs text-[#64748B]">Barcode: {order.barcode}</span>
                          <Badge variant={getStatusVariant(order.status)} dot>{order.status}</Badge>
                          {order.priority === 'STAT' && <Badge variant="danger">STAT</Badge>}
                        </div>
                        <h3 className="mt-1 text-base font-extrabold text-[#0F172A]">{order.testName}</h3>
                        <p className="text-xs text-[#64748B]">
                          Ordered on {formatDateIN(order.orderDate)} • Referred by {order.doctor} • Tariff: {formatINR(order.price)}
                        </p>
                      </div>
                      {order.status === 'Completed' && (
                        <Button variant="primary" size="sm" onClick={() => setPrintLab(order)}>
                          <Printer className="h-4 w-4" />
                          View &amp; Print Report
                        </Button>
                      )}
                    </div>

                    {order.status === 'Completed' && testMeta ? (
                      <div className="mt-3 space-y-3">
                        <div className="overflow-x-auto">
                          <table className="w-full text-left text-xs">
                            <thead className="bg-[#F8FAFC] text-[#64748B]">
                              <tr>
                                <th className="py-2 px-3 font-bold">Parameter</th>
                                <th className="py-2 px-3 font-bold">Your Result</th>
                                <th className="py-2 px-3 font-bold">Reference Range</th>
                                <th className="py-2 px-3 text-right font-bold">Flag</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[#E2E8F0]">
                              {testMeta.parameters.map((param) => {
                                const val = order.results?.[param.key] ?? '—';
                                const flag = evaluateLabFlag(val, param.min, param.max);
                                const isAbn = ['High', 'Low', 'Critical'].includes(flag);
                                return (
                                  <tr key={param.key} className={isAbn ? 'bg-red-50/40' : ''}>
                                    <td className="py-2 px-3 font-semibold text-[#0F172A]">{param.label}</td>
                                    <td className={`py-2 px-3 font-mono-id font-extrabold ${isAbn ? 'text-[#DC2626]' : 'text-[#0F172A]'}`}>
                                      {val} <span className="font-sans text-[11px] font-normal text-[#64748B]">{param.unit}</span>
                                    </td>
                                    <td className="py-2 px-3 font-mono-id text-[#475569]">{param.rangeText}</td>
                                    <td className="py-2 px-3 text-right">
                                      <Badge variant={isAbn ? 'danger' : 'success'}>{flag}</Badge>
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                        {order.remarks && (
                          <p className="rounded-xl bg-amber-50/60 px-3.5 py-2 text-xs text-[#92400E] border border-amber-200">
                            <strong>Lab / Doctor Remarks:</strong> {order.remarks}
                          </p>
                        )}
                      </div>
                    ) : (
                      <p className="mt-3 text-xs font-medium text-[#D97706]">
                        Current Stage: {order.status}. Your verified diagnostic PDF will appear here once processing completes.
                      </p>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* TAB 3: PRESCRIPTIONS */}
        {activeTab === 'rx' && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {myPrescriptions.length === 0 ? (
              <div className="col-span-full rounded-2xl border border-[#E2E8F0] bg-white p-10 text-center text-sm text-[#64748B]">
                No prescriptions have been issued for your UHID yet.
              </div>
            ) : (
              myPrescriptions.map((rx) => (
                <div key={rx.id} className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-clinical space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono-id text-xs font-extrabold text-[#0F766E]">{rx.id}</span>
                        <Badge variant={getStatusVariant(rx.status)}>{rx.status}</Badge>
                      </div>
                      <p className="mt-1 text-sm font-bold text-[#0F172A]">{rx.diagnosis}</p>
                      <p className="text-xs text-[#64748B]">
                        {rx.doctor} ({rx.department}) • {formatDateIN(rx.date)}
                      </p>
                    </div>
                    <Button
                      size="xs"
                      variant="soft"
                      onClick={() =>
                        setPrintRx({
                          patientName: patient.name,
                          uhid: patient.uhid,
                          age: patient.age,
                          gender: patient.gender,
                          allergies: patient.allergies,
                          doctor: rx.doctor,
                          department: rx.department,
                          date: rx.date,
                          complaint: rx.diagnosis,
                          diagnosis: rx.diagnosis,
                          items: rx.items,
                          notes: `Prescription Status: ${rx.status}`,
                        })
                      }
                    >
                      <Printer className="h-3.5 w-3.5" /> Print Rx
                    </Button>
                  </div>

                  <div className="divide-y divide-[#E2E8F0] rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-xs">
                    {rx.items.map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between py-2">
                        <div>
                          <p className="font-bold text-[#0F172A]">{item.medicineName}</p>
                          <p className="text-[11px] text-[#64748B]">{item.timing} • {item.duration}</p>
                        </div>
                        <div className="text-right font-mono-id">
                          <span className="font-bold text-[#0F766E]">{item.dosage}</span>
                          <p className="text-[11px] text-[#64748B]">Qty: {item.qty}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 4: APPOINTMENTS & VISIT HISTORY */}
        {activeTab === 'visits' && (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-clinical lg:col-span-6 space-y-3">
              <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2">
                <h2 className="text-sm font-extrabold text-[#0F172A]">My OPD Appointments &amp; Tokens</h2>
                <Button
                  size="xs"
                  variant="primary"
                  onClick={() => {
                    setBookedConfirm(null);
                    setBookModalOpen(true);
                  }}
                >
                  <CalendarPlus className="h-3.5 w-3.5" /> Book New
                </Button>
              </div>
              {myAppointments.length === 0 ? (
                <p className="py-6 text-center text-xs text-[#64748B]">No appointments scheduled.</p>
              ) : (
                <div className="space-y-2.5">
                  {myAppointments.map((a) => (
                    <div key={a.id} className="flex items-center justify-between rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 text-xs">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono-id rounded bg-[#CCFBF1] px-2 py-0.5 font-extrabold text-[#0F766E]">{a.token}</span>
                          <span className="font-mono-id text-[#64748B]">{a.id}</span>
                        </div>
                        <p className="mt-1 font-bold text-[#0F172A]">{a.doctor} ({a.department})</p>
                        <p className="text-[#64748B]">{formatDateIN(a.date)} • {a.timeSlot} • Fee: {formatINR(a.fee)}</p>
                        {a.notes && <p className="mt-0.5 text-[11px] text-[#475569]">{a.notes}</p>}
                      </div>
                      <Badge variant={getStatusVariant(a.status)} dot>{a.status}</Badge>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-clinical lg:col-span-6 space-y-3">
              <div className="flex items-center gap-2 border-b border-[#E2E8F0] pb-2">
                <Stethoscope className="h-4 w-4 text-[#0F766E]" />
                <h2 className="text-sm font-extrabold text-[#0F172A]">Doctor Consultation &amp; IPD Clinical History</h2>
              </div>
              {(patient.visitHistory || []).length === 0 ? (
                <p className="py-6 text-center text-xs text-[#64748B]">No completed clinical visits recorded yet.</p>
              ) : (
                <div className="space-y-3">
                  {patient.visitHistory.map((v) => (
                    <div key={v.id} className="rounded-xl border border-[#E2E8F0] p-3.5 text-xs">
                      <div className="flex items-center justify-between">
                        <Badge variant={v.type === 'IPD' ? 'info' : 'teal'}>{v.type} Visit</Badge>
                        <span className="font-semibold text-[#64748B]">{formatDateIN(v.date)}</span>
                      </div>
                      <p className="mt-2 text-sm font-extrabold text-[#0F172A]">{v.diagnosis}</p>
                      <p className="mt-1 text-[#475569]"><strong>Chief Complaint:</strong> {v.complaint}</p>
                      <p className="mt-1 text-[#64748B]"><strong>Doctor ({v.department}):</strong> {v.doctor}</p>
                      <p className="mt-1 rounded-lg bg-[#F8FAFC] p-2 text-[#1E293B]">{v.notes}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 5: VITALS & TRENDS */}
        {activeTab === 'vitals' && (
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-clinical space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-extrabold text-[#0F172A]">My Recorded Clinical Vitals</h2>
                <p className="text-xs text-[#64748B]">Blood pressure, pulse rate, oxygen saturation (SpO2), and blood sugar history</p>
              </div>
              <Activity className="h-5 w-5 text-[#0F766E]" />
            </div>

            {myVitals.length === 0 ? (
              <p className="py-8 text-center text-xs text-[#64748B]">
                No inpatient or triage vitals logged for your UHID yet.
              </p>
            ) : (
              <>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={myVitals.slice().reverse()} margin={{ top: 5, right: 15, left: -15, bottom: 0 }}>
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

                <div className="space-y-2">
                  {myVitals.map((v) => (
                    <div key={v.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs">
                      <span className="font-mono-id font-bold text-[#0F766E]">{v.recordedAt} ({v.bedId})</span>
                      <span className="font-bold text-[#0F172A]">
                        BP: {v.bpSys}/{v.bpDia} mmHg • HR: {v.pulse} bpm • SpO2: {v.spo2}% • Temp: {v.temp}°F • RBS: {v.sugar} mg/dL
                      </span>
                      {v.notes && <p className="w-full text-[#64748B]">Nursing Note: {v.notes}</p>}
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {/* TAB 6: BILLS & GST INVOICES */}
        {activeTab === 'billing' && (
          <div className="space-y-3">
            {myInvoices.length === 0 ? (
              <div className="rounded-2xl border border-[#E2E8F0] bg-white p-10 text-center text-sm text-[#64748B]">
                No invoices generated for your UHID yet.
              </div>
            ) : (
              myInvoices.map((inv) => {
                const total = getInvoiceGrandTotal(inv);
                const balance = Math.max(0, total - Number(inv.paidAmount || 0));
                return (
                  <div key={inv.id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-clinical">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono-id text-sm font-extrabold text-[#0F172A]">{inv.id}</span>
                        <Badge variant={getStatusVariant(inv.status)} dot>{inv.status}</Badge>
                        <Badge variant="neutral">{inv.paymentMode}</Badge>
                      </div>
                      <p className="text-xs font-semibold text-[#475569]">
                        {inv.category} • Date: {formatDateIN(inv.date)} • {(inv.items || []).length} Line Item(s)
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-4">
                      <div className="text-right text-xs">
                        <p className="font-mono-id text-sm font-extrabold text-[#0F172A]">Total: {formatINR(total)}</p>
                        <p className="font-mono-id font-bold text-[#16A34A]">Paid: {formatINR(inv.paidAmount)}</p>
                        {balance > 0 && (
                          <p className="font-mono-id font-bold text-[#DC2626]">Balance Due: {formatINR(balance)}</p>
                        )}
                      </div>
                      <Button variant="primary" size="sm" onClick={() => setPrintInvoice(inv)}>
                        <FileText className="h-4 w-4" />
                        View / Print GST Bill
                      </Button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </main>

      {/* Modals */}
      <Modal open={!!printLab} onClose={() => setPrintLab(null)} title="Diagnostic Report Preview" size="lg">
        <PrintableLabReport
          order={printLab}
          testMeta={printLab ? labCatalog.find((t) => t.code === printLab.testCode) : null}
          onClose={() => setPrintLab(null)}
        />
      </Modal>

      <Modal open={!!printInvoice} onClose={() => setPrintInvoice(null)} title="Hospital GST Tax Invoice" size="lg">
        <PrintableInvoice invoice={printInvoice} onClose={() => setPrintInvoice(null)} />
      </Modal>

      <Modal open={!!printRx} onClose={() => setPrintRx(null)} title="Doctor Prescription (Rx)" size="lg">
        <PrintablePrescription data={printRx} onClose={() => setPrintRx(null)} />
      </Modal>

      <Modal open={bookModalOpen} onClose={() => setBookModalOpen(false)} title="Book OPD Appointment">
        {bookedConfirm ? (
          <div className="space-y-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs">
            <div className="flex items-center gap-2 font-extrabold text-[#16A34A]">
              <CheckCircle2 className="h-5 w-5" />
              OPD Slot Confirmed! Token: <span className="font-mono-id">{bookedConfirm.token}</span>
            </div>
            <p>
              Scheduled with <strong>{bookedConfirm.doctor}</strong> on {formatDateIN(bookedConfirm.date)} at{' '}
              {bookedConfirm.timeSlot}.
            </p>
            <Button variant="primary" size="sm" onClick={() => setBookModalOpen(false)}>
              Done
            </Button>
          </div>
        ) : (
          <form onSubmit={handleBookForSelf} className="space-y-3.5 text-xs">
            <div>
              <label className="mb-1 block font-bold text-[#475569]">Department</label>
              <select
                value={bookDept}
                onChange={(e) => {
                  const val = e.target.value;
                  setBookDept(val);
                  const d = doctors.find((doc) => doc.department === val);
                  if (d) setBookDoc(d.name);
                }}
                className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 font-semibold"
              >
                {DEPARTMENTS.filter((d) => d.name !== 'Radiology').map((d) => (
                  <option key={d.id} value={d.name}>{d.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#475569]">Doctor</label>
              <select
                value={bookDoc}
                onChange={(e) => setBookDoc(e.target.value)}
                className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 font-semibold"
              >
                {doctors.map((d) => (
                  <option key={d.id} value={d.name}>{d.name} ({formatINR(d.fee)})</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block font-bold text-[#475569]">Preferred Date</label>
                <input type="date" required value={bookDate} onChange={(e) => setBookDate(e.target.value)} className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2" />
              </div>
              <div>
                <label className="mb-1 block font-bold text-[#475569]">Slot</label>
                <select value={bookSlot} onChange={(e) => setBookSlot(e.target.value)} className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2">
                  {['09:30 AM', '10:30 AM', '11:30 AM', '04:00 PM', '05:30 PM'].map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#475569]">Reason / Symptoms</label>
              <input type="text" value={bookNotes} onChange={(e) => setBookNotes(e.target.value)} placeholder="Follow-up or symptoms..." className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2" />
            </div>
            <Button type="submit" variant="primary" className="w-full">
              Confirm OPD Appointment
            </Button>
          </form>
        )}
      </Modal>
    </div>
  );
}
