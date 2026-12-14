import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CalendarPlus,
  CheckCircle2,
  Clock,
  Stethoscope,
  XCircle,
  CalendarClock,
  ReceiptIndianRupee,
} from 'lucide-react';
import { useHospital } from '../../context/HospitalContext';
import { Button } from '../../components/common/Button';
import { Badge, getStatusVariant } from '../../components/common/Badge';
import { DataTable } from '../../components/common/DataTable';
import { SearchBar } from '../../components/common/SearchBar';
import { Modal } from '../../components/common/Modal';
import { DEPARTMENTS } from '../../data/mockHospitalMeta';
import { formatDateIN, formatINR, getTodayISO } from '../../utils/formatters';

export function AppointmentsPage() {
  const {
    appointments,
    patients,
    staff,
    bookAppointment,
    updateAppointmentStatus,
    rescheduleAppointment,
    createInvoice,
  } = useHospital();
  const navigate = useNavigate();

  const doctors = useMemo(() => staff.filter((s) => s.role === 'Doctor'), [staff]);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [doctorFilter, setDoctorFilter] = useState('All');
  const [newModalOpen, setNewModalOpen] = useState(false);
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [rescheduleDate, setRescheduleDate] = useState(getTodayISO());
  const [rescheduleSlot, setRescheduleSlot] = useState('11:00 AM');
  const [billNotice, setBillNotice] = useState('');

  // New Appointment Form State
  const [selectedUhid, setSelectedUhid] = useState('');
  const [walkinName, setWalkinName] = useState('');
  const [walkinPhone, setWalkinPhone] = useState('');
  const [dept, setDept] = useState('Cardiology');
  const [doctor, setDoctor] = useState('Dr. Arvind Deshmukh');
  const [date, setDate] = useState(getTodayISO());
  const [timeSlot, setTimeSlot] = useState('11:00 AM');
  const [apptType, setApptType] = useState('OPD New');
  const [notes, setNotes] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return appointments.filter((a) => {
      const matchStatus = statusFilter === 'All' || a.status === statusFilter;
      const matchDoc = doctorFilter === 'All' || a.doctor === doctorFilter;
      const matchSearch =
        !q ||
        a.patientName.toLowerCase().includes(q) ||
        a.uhid.toLowerCase().includes(q) ||
        a.token.toLowerCase().includes(q) ||
        a.id.toLowerCase().includes(q);
      return matchStatus && matchDoc && matchSearch;
    });
  }, [appointments, search, statusFilter, doctorFilter]);

  const counts = useMemo(() => {
    return {
      total: appointments.length,
      checkedIn: appointments.filter((a) => a.status === 'Checked-In' || a.status === 'In Consultation').length,
      scheduled: appointments.filter((a) => a.status === 'Scheduled').length,
      completed: appointments.filter((a) => a.status === 'Completed').length,
    };
  }, [appointments]);

  const handleBook = (e) => {
    e.preventDefault();
    const existing = patients.find((p) => p.uhid === selectedUhid);
    bookAppointment(
      {
        uhid: existing?.uhid,
        patientName: existing ? existing.name : walkinName,
        phone: existing ? existing.phone : walkinPhone,
        department: dept,
        doctor,
        date,
        timeSlot,
        type: apptType,
        notes,
        status: 'Scheduled',
      },
      'Reception Desk'
    );
    setNewModalOpen(false);
    setSelectedUhid('');
    setWalkinName('');
    setWalkinPhone('');
    setNotes('');
  };

  const handleQuickOpdBill = (appt) => {
    const inv = createInvoice({
      uhid: appt.uhid,
      patientName: appt.patientName,
      phone: appt.phone,
      category: 'OPD Consultation',
      paymentMode: 'UPI',
      gstPercent: 0,
      discount: 0,
      paidAmount: appt.fee || 800,
      items: [{ description: `OPD Consultation — ${appt.doctor} (${appt.department})`, category: 'OPD', qty: 1, rate: appt.fee || 800 }],
    });
    setBillNotice(`Generated Paid OPD Invoice ${inv.id} (${formatINR(appt.fee || 800)}) for ${appt.patientName}`);
    setTimeout(() => setBillNotice(''), 5000);
  };

  const columns = [
    {
      key: 'token',
      header: 'Token & ID',
      render: (row) => (
        <div>
          <span className="font-mono-id rounded-lg bg-[#CCFBF1] px-2 py-0.5 text-xs font-extrabold text-[#0F766E]">
            {row.token}
          </span>
          <p className="mt-1 font-mono-id text-[11px] text-[#64748B]">{row.id}</p>
        </div>
      ),
    },
    {
      key: 'patientName',
      header: 'Patient Details',
      render: (row) => (
        <div>
          <p className="font-bold text-[#0F172A]">{row.patientName}</p>
          <p className="font-mono-id text-[11px] text-[#64748B]">
            {row.uhid} • {row.phone}
          </p>
        </div>
      ),
    },
    {
      key: 'doctor',
      header: 'Doctor & Dept',
      render: (row) => (
        <div>
          <p className="font-semibold text-[#0F172A]">{row.doctor}</p>
          <p className="text-xs text-[#64748B]">{row.department} • {row.type}</p>
        </div>
      ),
    },
    {
      key: 'date',
      header: 'Schedule',
      render: (row) => (
        <div>
          <p className="font-semibold text-[#0F172A]">{formatDateIN(row.date)}</p>
          <p className="text-xs text-[#0F766E] font-medium">{row.timeSlot}</p>
        </div>
      ),
    },
    {
      key: 'fee',
      header: 'Fee',
      render: (row) => <span className="font-mono-id font-bold">{formatINR(row.fee)}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <Badge variant={getStatusVariant(row.status)} dot>{row.status}</Badge>,
    },
    {
      key: 'actions',
      header: 'Workflow Actions',
      align: 'right',
      render: (row) => (
        <div className="flex flex-wrap items-center justify-end gap-1.5">
          {row.status === 'Scheduled' && (
            <Button
              size="xs"
              variant="soft"
              onClick={() => updateAppointmentStatus(row.id, 'Checked-In')}
              title="Check-In Patient"
            >
              <CheckCircle2 className="h-3.5 w-3.5" /> Check-In
            </Button>
          )}
          {(row.status === 'Checked-In' || row.status === 'In Consultation') && (
            <Button
              size="xs"
              variant="primary"
              onClick={() => {
                updateAppointmentStatus(row.id, 'In Consultation');
                navigate(`/dashboard/emr?uhid=${row.uhid}&appt=${row.id}`);
              }}
            >
              <Stethoscope className="h-3.5 w-3.5" /> Consult
            </Button>
          )}
          {row.status !== 'Completed' && row.status !== 'Cancelled' && (
            <>
              <Button
                size="xs"
                variant="outline"
                onClick={() => {
                  setRescheduleTarget(row);
                  setRescheduleDate(row.date);
                  setRescheduleSlot(row.timeSlot);
                }}
                title="Reschedule"
              >
                <CalendarClock className="h-3.5 w-3.5" />
              </Button>
              <Button
                size="xs"
                variant="ghost"
                onClick={() => updateAppointmentStatus(row.id, 'Cancelled')}
                className="!text-[#DC2626] hover:!bg-red-50"
                title="Cancel Appointment"
              >
                <XCircle className="h-3.5 w-3.5" />
              </Button>
            </>
          )}
          <Button
            size="xs"
            variant="outline"
            onClick={() => handleQuickOpdBill(row)}
            title="Generate OPD Fee Receipt"
          >
            <ReceiptIndianRupee className="h-3.5 w-3.5 text-[#0F766E]" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0F172A]">OPD Appointments &amp; Token Queue</h1>
          <p className="text-sm text-[#64748B]">
            Schedule visits, check-in arriving patients, assign token numbers, and launch Doctor EMR consultations.
          </p>
        </div>
        <Button variant="primary" onClick={() => setNewModalOpen(true)}>
          <CalendarPlus className="h-4 w-4" />
          Book New Appointment
        </Button>
      </div>

      {billNotice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-[#16A34A]">
          {billNotice}
        </div>
      )}

      {/* Queue Summary Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4">
          <p className="text-xs font-bold uppercase text-[#64748B]">Total Appointments</p>
          <p className="mt-1 text-2xl font-extrabold text-[#0F172A]">{counts.total}</p>
        </div>
        <div className="rounded-2xl border border-sky-200 bg-sky-50/50 p-4">
          <p className="text-xs font-bold uppercase text-[#0284C7]">Checked-In / Waiting</p>
          <p className="mt-1 text-2xl font-extrabold text-[#0284C7]">{counts.checkedIn}</p>
        </div>
        <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-4">
          <p className="text-xs font-bold uppercase text-[#D97706]">Scheduled</p>
          <p className="mt-1 text-2xl font-extrabold text-[#D97706]">{counts.scheduled}</p>
        </div>
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4">
          <p className="text-xs font-bold uppercase text-[#16A34A]">Completed</p>
          <p className="mt-1 text-2xl font-extrabold text-[#16A34A]">{counts.completed}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-clinical">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search patient, UHID, token (TKN-01)..."
          className="flex-1 min-w-[220px]"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs font-semibold text-[#0F172A] focus:border-[#0F766E] focus:outline-none"
        >
          {['All', 'Scheduled', 'Checked-In', 'In Consultation', 'Completed', 'Cancelled'].map((s) => (
            <option key={s} value={s}>{s === 'All' ? 'All Statuses' : s}</option>
          ))}
        </select>
        <select
          value={doctorFilter}
          onChange={(e) => setDoctorFilter(e.target.value)}
          className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs font-semibold text-[#0F172A] focus:border-[#0F766E] focus:outline-none"
        >
          <option value="All">All Doctors</option>
          {doctors.map((d) => (
            <option key={d.id} value={d.name}>{d.name}</option>
          ))}
        </select>
      </div>

      <DataTable columns={columns} data={filtered} emptyMessage="No matching OPD appointments found." />

      {/* Book New Appointment Modal */}
      <Modal
        open={newModalOpen}
        onClose={() => setNewModalOpen(false)}
        title="Schedule OPD Appointment"
        subtitle="Select a registered patient or enter walk-in patient details"
      >
        <form onSubmit={handleBook} className="space-y-4 text-sm">
          <div>
            <label className="mb-1 block text-xs font-bold text-[#475569]">Registered Patient (Optional)</label>
            <select
              value={selectedUhid}
              onChange={(e) => setSelectedUhid(e.target.value)}
              className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs font-semibold"
            >
              <option value="">-- New / Walk-in Patient --</option>
              {patients.map((p) => (
                <option key={p.uhid} value={p.uhid}>
                  {p.name} ({p.uhid}) — {p.phone}
                </option>
              ))}
            </select>
          </div>

          {!selectedUhid && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#475569]">Patient Full Name *</label>
                <input
                  type="text"
                  required={!selectedUhid}
                  value={walkinName}
                  onChange={(e) => setWalkinName(e.target.value)}
                  className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs"
                  placeholder="Enter patient name"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#475569]">Mobile Number *</label>
                <input
                  type="tel"
                  required={!selectedUhid}
                  value={walkinPhone}
                  onChange={(e) => setWalkinPhone(e.target.value)}
                  className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs"
                  placeholder="+91-98XXX-XXXXX"
                />
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#475569]">Department</label>
              <select
                value={dept}
                onChange={(e) => {
                  const val = e.target.value;
                  setDept(val);
                  const d = doctors.find((doc) => doc.department === val);
                  if (d) setDoctor(d.name);
                }}
                className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs font-semibold"
              >
                {DEPARTMENTS.map((d) => (
                  <option key={d.id} value={d.name}>{d.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#475569]">Consultant Doctor</label>
              <select
                value={doctor}
                onChange={(e) => setDoctor(e.target.value)}
                className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs font-semibold"
              >
                {doctors.map((d) => (
                  <option key={d.id} value={d.name}>
                    {d.name} ({d.department}) — {formatINR(d.fee)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#475569]">Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#475569]">Time Slot</label>
              <select
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value)}
                className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs"
              >
                {['09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', '03:30 PM', '05:00 PM', '06:30 PM'].map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#475569]">Visit Type</label>
              <select
                value={apptType}
                onChange={(e) => setApptType(e.target.value)}
                className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs"
              >
                <option value="OPD New">OPD New</option>
                <option value="Follow-up">Follow-up</option>
                <option value="Priority">Priority</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#475569]">Reason / Chief Complaint</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g., Routine BP check, chest discomfort..."
              className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs"
            />
          </div>

          <Button type="submit" variant="primary" className="w-full">
            <Clock className="h-4 w-4" />
            Save Appointment &amp; Assign Token
          </Button>
        </form>
      </Modal>

      {/* Reschedule Modal */}
      <Modal
        open={!!rescheduleTarget}
        onClose={() => setRescheduleTarget(null)}
        title="Reschedule Appointment"
        subtitle={rescheduleTarget ? `${rescheduleTarget.id} — ${rescheduleTarget.patientName}` : ''}
        size="sm"
      >
        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-bold text-[#475569]">New Date</label>
            <input
              type="date"
              value={rescheduleDate}
              onChange={(e) => setRescheduleDate(e.target.value)}
              className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-[#475569]">New Slot</label>
            <select
              value={rescheduleSlot}
              onChange={(e) => setRescheduleSlot(e.target.value)}
              className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs"
            >
              {['09:30 AM', '10:30 AM', '11:30 AM', '02:00 PM', '04:30 PM', '06:00 PM'].map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <Button
            variant="primary"
            className="w-full"
            onClick={() => {
              rescheduleAppointment(rescheduleTarget.id, rescheduleDate, rescheduleSlot);
              setRescheduleTarget(null);
            }}
          >
            Update Schedule
          </Button>
        </div>
      </Modal>
    </div>
  );
}
