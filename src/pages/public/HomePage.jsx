import React, { useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  HeartPulse,
  Bone,
  Brain,
  Baby,
  HeartHandshake,
  Stethoscope,
  Siren,
  Scan,
  CalendarCheck,
  FileText,
  Clock,
  ShieldCheck,
  CheckCircle2,
  Star,
  Pill,
  Truck,
  ArrowRight,
  PhoneCall,
  Award,
  Search,
  Sparkles,
  UserRound,
} from 'lucide-react';
import { PublicNavbar } from '../../components/layout/PublicNavbar';
import { PublicFooter } from '../../components/layout/PublicFooter';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { PrintableLabReport } from '../../components/print/PrintableLabReport';
import { useHospital } from '../../context/HospitalContext';
import { useAuth } from '../../context/AuthContext';
import {
  DEPARTMENTS,
  HEALTH_PACKAGES,
  INSURANCE_PARTNERS,
  TESTIMONIALS,
} from '../../data/mockHospitalMeta';
import { formatDateIN, formatINR, getTodayISO } from '../../utils/formatters';

const DEPT_ICONS = {
  HeartPulse,
  Bone,
  Brain,
  Baby,
  HeartHandshake,
  Stethoscope,
  Siren,
  Scan,
};

export function HomePage() {
  const { staff, labOrders, labCatalog, bookAppointment, settings, patients } = useHospital();
  const { patientLogin } = useAuth();
  const navigate = useNavigate();
  const bookingFormRef = useRef(null);

  const doctors = useMemo(() => staff.filter((s) => s.role === 'Doctor'), [staff]);

  // Quick OPD Booking state
  const [selectedDept, setSelectedDept] = useState('Cardiology');
  const [selectedDoctor, setSelectedDoctor] = useState('Dr. Arvind Deshmukh');
  const [apptDate, setApptDate] = useState(getTodayISO());
  const [timeSlot, setTimeSlot] = useState('10:30 AM');
  const [patientName, setPatientName] = useState('');
  const [patientPhone, setPatientPhone] = useState('');
  const [patientAge, setPatientAge] = useState('34');
  const [patientGender, setPatientGender] = useState('Male');
  const [bookingConfirmation, setBookingConfirmation] = useState(null);

  // Doctor Directory filter
  const [docDeptFilter, setDocDeptFilter] = useState('All');
  const [docSearch, setDocSearch] = useState('');

  // Modals
  const [activeDeptModal, setActiveDeptModal] = useState(null);
  const [reportLookupOpen, setReportLookupOpen] = useState(false);
  const [reportQuery, setReportQuery] = useState('LAB-2026-101');
  const [selectedReportOrder, setSelectedReportOrder] = useState(null);
  const [packageModal, setPackageModal] = useState(null);
  const [pkgPatientName, setPkgPatientName] = useState('');
  const [pkgPatientPhone, setPkgPatientPhone] = useState('');
  const [pkgBookedSuccess, setPkgBookedSuccess] = useState(null);

  const deptDoctors = useMemo(
    () => doctors.filter((d) => d.department === selectedDept),
    [doctors, selectedDept]
  );

  const filteredDoctors = useMemo(() => {
    return doctors.filter((d) => {
      const matchDept = docDeptFilter === 'All' || d.department === docDeptFilter;
      const q = docSearch.toLowerCase();
      const matchQuery =
        !q ||
        d.name.toLowerCase().includes(q) ||
        d.department.toLowerCase().includes(q) ||
        d.qualification.toLowerCase().includes(q);
      return matchDept && matchQuery;
    });
  }, [doctors, docDeptFilter, docSearch]);

  const matchingReports = useMemo(() => {
    const q = reportQuery.trim().toLowerCase();
    if (!q) return [];
    return labOrders.filter(
      (o) =>
        o.id.toLowerCase().includes(q) ||
        o.uhid.toLowerCase().includes(q) ||
        o.barcode.toLowerCase().includes(q) ||
        o.patientName.toLowerCase().includes(q)
    );
  }, [labOrders, reportQuery]);

  const handleDeptChange = (deptName) => {
    setSelectedDept(deptName);
    const firstDoc = doctors.find((d) => d.department === deptName);
    if (firstDoc) setSelectedDoctor(firstDoc.name);
  };

  const scrollToBooking = (doctorObj) => {
    if (doctorObj) {
      setSelectedDept(doctorObj.department);
      setSelectedDoctor(doctorObj.name);
    }
    bookingFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleQuickBooking = (e) => {
    e.preventDefault();
    if (!patientName.trim() || !patientPhone.trim()) return;
    const created = bookAppointment(
      {
        patientName,
        phone: patientPhone,
        age: patientAge,
        gender: patientGender,
        department: selectedDept,
        doctor: selectedDoctor,
        date: apptDate,
        timeSlot,
        type: 'OPD Online',
        notes: 'Booked via Public Hospital Portal',
      },
      'Public Web Portal'
    );
    setBookingConfirmation(created);
    setPatientName('');
    setPatientPhone('');
  };

  const handlePackageBook = (e) => {
    e.preventDefault();
    if (!pkgPatientName.trim() || !pkgPatientPhone.trim() || !packageModal) return;
    const created = bookAppointment(
      {
        patientName: pkgPatientName,
        phone: pkgPatientPhone,
        department: 'General Medicine',
        doctor: 'Dr. Rajeshwar Nair',
        date: getTodayISO(),
        timeSlot: '08:30 AM',
        type: 'Health Package',
        fee: packageModal.price,
        notes: `Preventive Package: ${packageModal.name}`,
      },
      'Health Package Portal'
    );
    setPkgBookedSuccess({ ...created, packageName: packageModal.name, price: packageModal.price });
    setPkgPatientName('');
    setPkgPatientPhone('');
  };

  return (
    <div id="top" className="min-h-screen bg-[#F8FAFC] text-[#1E293B]">
      <PublicNavbar
        onOpenReportLookup={() => setReportLookupOpen(true)}
        onOpenBooking={() => scrollToBooking()}
      />

      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#0F172A] via-[#0F293A] to-[#0F766E] text-white">
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-[#CCFBF1]/10 blur-3xl" />
        <div className="mx-auto max-w-7xl px-4 py-12 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-teal-400/30 bg-[#0F766E]/40 px-3.5 py-1.5 text-xs font-semibold text-[#CCFBF1]">
                <ShieldCheck className="h-4 w-4" />
                NABH Accredited • NABL Certified Lab • 24x7 Trauma &amp; Cardiac ICU
              </div>

              <h1 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
                Trusted Multispeciality Care,{' '}
                <span className="text-[#CCFBF1]">Digitally Connected</span> for Every Patient.
              </h1>

              <p className="max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg">
                From instant OPD token booking and 5-minute emergency triage to NABL pathology reports and
                cashless TPA support — {settings.name} delivers compassionate clinical excellence across 8+ centres.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button
                  variant="primary"
                  size="lg"
                  onClick={() => scrollToBooking()}
                  className="bg-[#CCFBF1] !text-[#0F172A] hover:!bg-white"
                >
                  <CalendarCheck className="h-4 w-4 text-[#0F766E]" />
                  Book OPD Appointment
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => setReportLookupOpen(true)}
                  className="border-white/30 bg-white/10 !text-white hover:bg-white/20"
                >
                  <FileText className="h-4 w-4" />
                  View Lab Reports
                </Button>
                <a
                  href="tel:108"
                  className="inline-flex items-center gap-2 rounded-xl border border-red-400/50 bg-[#DC2626] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-red-700"
                >
                  <PhoneCall className="h-4 w-4" />
                  Emergency 108
                </a>
              </div>

              {/* Live Stat Strip */}
              <div className="grid grid-cols-2 gap-3 pt-4 sm:grid-cols-4">
                {[
                  { value: '50+', label: 'Specialist Doctors' },
                  { value: '200+', label: 'ICU & Ward Beds' },
                  { value: '24x7', label: 'Pharmacy & Pathology' },
                  { value: '1 Lakh+', label: 'Patients Treated' },
                ].map((stat) => (
                  <div key={stat.label} className="rounded-2xl border border-white/15 bg-white/10 p-3.5 backdrop-blur-sm">
                    <p className="text-xl font-extrabold text-[#CCFBF1] sm:text-2xl">{stat.value}</p>
                    <p className="mt-0.5 text-xs font-medium text-slate-200">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* QUICK OPD APPOINTMENT FORM CARD */}
            <div ref={bookingFormRef} className="lg:col-span-5">
              <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 text-[#1E293B] shadow-2xl">
                <div className="mb-4 flex items-center justify-between border-b border-[#E2E8F0] pb-3">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#0F766E]">
                      Instant Token Generation
                    </span>
                    <h2 className="text-lg font-extrabold text-[#0F172A]">Quick OPD Appointment</h2>
                  </div>
                  <Badge variant="teal" dot>Live Queue</Badge>
                </div>

                {bookingConfirmation ? (
                  <div className="space-y-4 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-[#16A34A]" />
                      <div>
                        <h3 className="text-sm font-extrabold text-[#0F172A]">
                          Appointment Confirmed!
                        </h3>
                        <p className="mt-0.5 text-xs text-[#475569]">
                          Your OPD slot is saved in our live hospital queue. Present this token at Reception.
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 rounded-xl border border-emerald-200 bg-white p-3 text-xs">
                      <div>
                        <span className="text-[#64748B]">Token Number</span>
                        <p className="font-mono-id text-lg font-extrabold text-[#0F766E]">{bookingConfirmation.token}</p>
                      </div>
                      <div>
                        <span className="text-[#64748B]">Patient UHID</span>
                        <p className="font-mono-id font-bold text-[#0F172A]">{bookingConfirmation.uhid}</p>
                      </div>
                      <div>
                        <span className="text-[#64748B]">Doctor</span>
                        <p className="font-semibold text-[#0F172A]">{bookingConfirmation.doctor}</p>
                      </div>
                      <div>
                        <span className="text-[#64748B]">Date &amp; Slot</span>
                        <p className="font-semibold text-[#0F172A]">
                          {formatDateIN(bookingConfirmation.date)} • {bookingConfirmation.timeSlot}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <Button
                        variant="primary"
                        size="sm"
                        className="flex-1"
                        onClick={() => {
                          const res = patientLogin(bookingConfirmation.uhid, bookingConfirmation.phone, patients);
                          if (res.success) {
                            navigate('/patient-portal');
                          } else {
                            navigate('/login?tab=patient');
                          }
                        }}
                      >
                        Open My Patient Portal
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        onClick={() => setBookingConfirmation(null)}
                      >
                        Book Another Slot
                      </Button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleQuickBooking} className="space-y-3.5">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-bold text-[#475569]">Department</label>
                        <select
                          value={selectedDept}
                          onChange={(e) => handleDeptChange(e.target.value)}
                          className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs font-semibold text-[#0F172A] focus:border-[#0F766E] focus:outline-none"
                        >
                          {DEPARTMENTS.filter((d) => d.name !== 'Radiology').map((d) => (
                            <option key={d.id} value={d.name}>{d.name}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-bold text-[#475569]">Specialist Doctor</label>
                        <select
                          value={selectedDoctor}
                          onChange={(e) => setSelectedDoctor(e.target.value)}
                          className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs font-semibold text-[#0F172A] focus:border-[#0F766E] focus:outline-none"
                        >
                          {(deptDoctors.length > 0 ? deptDoctors : doctors).map((d) => (
                            <option key={d.id} value={d.name}>
                              {d.name} ({formatINR(d.fee)})
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="mb-1 block text-xs font-bold text-[#475569]">Preferred Date</label>
                        <input
                          type="date"
                          required
                          value={apptDate}
                          onChange={(e) => setApptDate(e.target.value)}
                          className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs font-semibold text-[#0F172A] focus:border-[#0F766E] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-bold text-[#475569]">OPD Time Slot</label>
                        <select
                          value={timeSlot}
                          onChange={(e) => setTimeSlot(e.target.value)}
                          className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs font-semibold text-[#0F172A] focus:border-[#0F766E] focus:outline-none"
                        >
                          {['09:30 AM', '10:30 AM', '11:30 AM', '12:30 PM', '04:00 PM', '05:30 PM', '06:30 PM'].map((slot) => (
                            <option key={slot} value={slot}>{slot}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <div className="sm:col-span-2">
                        <label className="mb-1 block text-xs font-bold text-[#475569]">Patient Full Name *</label>
                        <input
                          type="text"
                          required
                          value={patientName}
                          onChange={(e) => setPatientName(e.target.value)}
                          placeholder="e.g., Rahul Sharma"
                          className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs font-medium focus:border-[#0F766E] focus:bg-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-bold text-[#475569]">Age / Gender</label>
                        <div className="flex gap-1.5">
                          <input
                            type="number"
                            min="0"
                            max="120"
                            value={patientAge}
                            onChange={(e) => setPatientAge(e.target.value)}
                            className="w-16 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-2 text-xs font-semibold focus:border-[#0F766E] focus:outline-none"
                          />
                          <select
                            value={patientGender}
                            onChange={(e) => setPatientGender(e.target.value)}
                            className="flex-1 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-2 text-xs font-semibold focus:border-[#0F766E] focus:outline-none"
                          >
                            <option value="Male">M</option>
                            <option value="Female">F</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-bold text-[#475569]">Mobile Number (10-digit) *</label>
                      <input
                        type="tel"
                        required
                        value={patientPhone}
                        onChange={(e) => setPatientPhone(e.target.value)}
                        placeholder="+91-98XXX-XXXXX"
                        className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs font-medium focus:border-[#0F766E] focus:bg-white focus:outline-none"
                      />
                    </div>

                    <Button type="submit" variant="primary" size="lg" className="w-full">
                      Confirm OPD Slot &amp; Generate Token
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CENTRES OF EXCELLENCE (8 DEPARTMENTS) */}
      <section id="departments" className="mx-auto max-w-7xl px-4 py-14">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#0F766E]">Clinical Specialities</span>
            <h2 className="mt-1 text-2xl font-extrabold text-[#0F172A] sm:text-3xl">
              Centres of Excellence
            </h2>
            <p className="mt-1 text-sm text-[#64748B]">
              Integrated multi-disciplinary departments equipped with modular OTs and dedicated ICUs.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {DEPARTMENTS.map((dept) => {
            const Icon = DEPT_ICONS[dept.icon] || Stethoscope;
            return (
              <div
                key={dept.id}
                onClick={() => setActiveDeptModal(dept)}
                className="group cursor-pointer rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-clinical transition hover:-translate-y-0.5 hover:border-[#0F766E]/50 hover:shadow-card"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#CCFBF1] text-[#0F766E] transition group-hover:bg-[#0F766E] group-hover:text-white">
                    <Icon className="h-6 w-6" />
                  </div>
                  <span className="text-[11px] font-semibold text-[#64748B]">{dept.floor}</span>
                </div>
                <h3 className="mt-4 text-base font-bold text-[#0F172A] group-hover:text-[#0F766E]">
                  {dept.name}
                </h3>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#64748B]">
                  {dept.description}
                </p>
                <div className="mt-4 flex items-center justify-between border-t border-[#E2E8F0] pt-3 text-xs">
                  <span className="font-semibold text-[#0F766E]">HOD: {dept.head.replace('Dr. ', '')}</span>
                  <ArrowRight className="h-3.5 w-3.5 text-[#64748B] transition group-hover:translate-x-0.5 group-hover:text-[#0F766E]" />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* SPECIALIST DOCTORS DIRECTORY */}
      <section id="doctors" className="border-y border-[#E2E8F0] bg-white py-14">
        <div className="mx-auto max-w-7xl px-4">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#0F766E]">Medical Board</span>
              <h2 className="mt-1 text-2xl font-extrabold text-[#0F172A] sm:text-3xl">
                Our Specialist Doctors
              </h2>
              <p className="mt-1 text-sm text-[#64748B]">
                Filter by department or search by name/qualification and book an OPD slot instantly.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                <input
                  type="text"
                  value={docSearch}
                  onChange={(e) => setDocSearch(e.target.value)}
                  placeholder="Search doctor..."
                  className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] py-2 pl-9 pr-3 text-xs font-medium focus:border-[#0F766E] focus:bg-white focus:outline-none"
                />
              </div>
              <select
                value={docDeptFilter}
                onChange={(e) => setDocDeptFilter(e.target.value)}
                className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs font-semibold text-[#0F172A] focus:border-[#0F766E] focus:outline-none"
              >
                <option value="All">All Departments ({doctors.length})</option>
                {DEPARTMENTS.map((d) => (
                  <option key={d.id} value={d.name}>{d.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {filteredDoctors.map((doc) => (
              <div
                key={doc.id}
                className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 transition hover:border-[#0F766E]/50 hover:bg-white hover:shadow-card"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0F766E] text-white font-bold shadow-sm">
                      <UserRound className="h-6 w-6" />
                    </div>
                    <Badge variant={doc.status === 'On Duty' ? 'success' : 'warning'} dot>
                      {doc.status === 'On Duty' ? 'Available' : 'On Leave'}
                    </Badge>
                  </div>

                  <h3 className="mt-3.5 text-base font-bold text-[#0F172A]">{doc.name}</h3>
                  <p className="text-xs font-bold text-[#0F766E]">{doc.department}</p>
                  <p className="mt-1 text-xs text-[#64748B]">{doc.qualification}</p>

                  <div className="mt-3 space-y-1.5 border-t border-[#E2E8F0] pt-3 text-xs text-[#475569]">
                    <div className="flex items-center justify-between">
                      <span>Experience</span>
                      <span className="font-semibold text-[#0F172A]">{doc.experience}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>OPD Timings</span>
                      <span className="font-semibold text-[#0F172A]">{doc.shiftTiming}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Consultation Fee</span>
                      <span className="font-mono-id font-extrabold text-[#0F766E]">{formatINR(doc.fee)}</span>
                    </div>
                  </div>
                </div>

                <Button
                  variant="primary"
                  size="sm"
                  className="mt-4 w-full"
                  onClick={() => scrollToBooking(doc)}
                >
                  <CalendarCheck className="h-4 w-4" />
                  Book Slot
                </Button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* DIAGNOSTIC LAB & PREVENTIVE HEALTH PACKAGES */}
      <section id="diagnostics" className="mx-auto max-w-7xl px-4 py-14">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#0284C7]">NABL Pathology &amp; 1.5T MRI / CT</span>
            <h2 className="mt-1 text-2xl font-extrabold text-[#0F172A] sm:text-3xl">
              Diagnostic Lab &amp; Preventive Health Packages
            </h2>
            <p className="mt-1 text-sm text-[#64748B]">
              Fully automated NABL biochemistry analyzers, digital X-ray, ECG, and same-day online lab reports.
            </p>
          </div>
          <Button variant="outline" onClick={() => setReportLookupOpen(true)}>
            <FileText className="h-4 w-4 text-[#0284C7]" />
            Download Patient Lab Report
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
          {HEALTH_PACKAGES.map((pkg) => (
            <div
              key={pkg.id}
              className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-clinical transition hover:border-[#0F766E]/50 hover:shadow-card"
            >
              <div>
                <div className="flex items-center justify-between">
                  <Badge variant="info">{pkg.badge}</Badge>
                  <span className="text-xs font-bold text-[#64748B]">{pkg.testsCount} Tests</span>
                </div>
                <h3 className="mt-3 text-base font-extrabold text-[#0F172A]">{pkg.name}</h3>

                <div className="mt-3 flex items-baseline gap-2">
                  <span className="font-mono-id text-2xl font-extrabold text-[#0F766E]">
                    {formatINR(pkg.price)}
                  </span>
                  <span className="font-mono-id text-xs text-[#94A3B8] line-through">
                    {formatINR(pkg.mrp)}
                  </span>
                </div>

                <div className="mt-3 flex items-center gap-1.5 text-[11px] font-medium text-[#64748B]">
                  <Clock className="h-3.5 w-3.5 text-[#0284C7]" />
                  {pkg.reportTime} • {pkg.fasting}
                </div>

                <ul className="mt-4 space-y-1.5 border-t border-[#E2E8F0] pt-3 text-xs text-[#475569]">
                  {pkg.includes.map((test) => (
                    <li key={test} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#16A34A]" />
                      <span>{test}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Button
                variant="soft"
                size="sm"
                className="mt-5 w-full"
                onClick={() => {
                  setPkgBookedSuccess(null);
                  setPackageModal(pkg);
                }}
              >
                Book Checkup Package
              </Button>
            </div>
          ))}
        </div>

        {/* Popular Standalone Lab Tests Strip */}
        <div className="mt-8 rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-clinical">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-extrabold text-[#0F172A]">Common Pathology &amp; Radiology Tariffs</h3>
            <span className="text-xs text-[#64748B]">Walk-in Sample Collection: 06:30 AM – 09:00 PM Daily</span>
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {labCatalog.slice(0, 8).map((test) => (
              <div
                key={test.code}
                className="flex items-center justify-between rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-xs"
              >
                <div className="min-w-0 pr-2">
                  <p className="truncate font-bold text-[#0F172A]">{test.name}</p>
                  <p className="text-[11px] text-[#64748B]">{test.turnaround}</p>
                </div>
                <span className="font-mono-id shrink-0 font-extrabold text-[#0F766E]">
                  {formatINR(test.price)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 24x7 PHARMACY & INSURANCE HIGHLIGHT */}
      <section id="pharmacy" className="border-y border-[#E2E8F0] bg-[#0F172A] py-14 text-white">
        <div className="mx-auto max-w-7xl px-4">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-6">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0F766E]/40 px-3 py-1 text-xs font-bold text-[#CCFBF1]">
                <Pill className="h-3.5 w-3.5" />
                24x7 In-House Clinical Pharmacy
              </span>
              <h2 className="text-2xl font-extrabold sm:text-3xl">
                100% Authentic Medicines, Cold-Chain Vaccines &amp; Express Ward Dispensing
              </h2>
              <p className="text-sm leading-relaxed text-slate-300">
                Directly integrated with Doctor E-Prescriptions for zero transcription errors. Available round-the-clock
                for OPD, IPD wards, and home delivery within 10 km of Sector 14, Gurugram.
              </p>
              <div className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-2 text-xs">
                <div className="flex items-start gap-2.5 rounded-xl border border-slate-800 bg-slate-900/70 p-3.5">
                  <Truck className="h-5 w-5 shrink-0 text-[#CCFBF1]" />
                  <div>
                    <p className="font-bold text-white">2-Hour Home Delivery</p>
                    <p className="mt-0.5 text-slate-400">Free delivery on orders above ₹499</p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5 rounded-xl border border-slate-800 bg-slate-900/70 p-3.5">
                  <Sparkles className="h-5 w-5 shrink-0 text-[#CCFBF1]" />
                  <div>
                    <p className="font-bold text-white">GST Itemized Billing</p>
                    <p className="mt-0.5 text-slate-400">Batch-tracked &amp; expiry-verified stock</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 lg:col-span-6">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#CCFBF1]">
                <Award className="h-4 w-4" />
                Cashless Insurance, Ayushman Bharat &amp; TPA Desk
              </div>
              <p className="mt-2 text-sm text-slate-300">
                Dedicated pre-authorization desk for major health insurers, PM-JAY, CGHS, and ECHS beneficiaries.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {INSURANCE_PARTNERS.map((partner) => (
                  <span
                    key={partner}
                    className="rounded-xl border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-semibold text-slate-200"
                  >
                    {partner}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS & ACCREDITATIONS */}
      <section className="mx-auto max-w-7xl px-4 py-14">
        <div className="mb-8 text-center">
          <span className="text-xs font-bold uppercase tracking-wider text-[#0F766E]">Patient Voices</span>
          <h2 className="mt-1 text-2xl font-extrabold text-[#0F172A] sm:text-3xl">
            Stories of Recovery &amp; Trust
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {TESTIMONIALS.map((t) => (
            <div key={t.id} className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-clinical">
              <div className="flex items-center justify-between">
                <div className="flex gap-1 text-amber-400">
                  {Array.from({ length: t.rating }).map((_, idx) => (
                    <Star key={idx} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <Badge variant="teal">{t.department}</Badge>
              </div>
              <p className="mt-4 text-xs leading-relaxed text-[#475569]">“{t.quote}”</p>
              <div className="mt-5 border-t border-[#E2E8F0] pt-3">
                <p className="text-sm font-bold text-[#0F172A]">{t.name}</p>
                <p className="text-[11px] text-[#64748B]">{t.city} • {t.date}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <PublicFooter />

      {/* DEPARTMENT DETAILS MODAL */}
      <Modal
        open={!!activeDeptModal}
        onClose={() => setActiveDeptModal(null)}
        title={activeDeptModal?.name}
        subtitle={`Head of Department: ${activeDeptModal?.head} • ${activeDeptModal?.floor}`}
      >
        {activeDeptModal && (
          <div className="space-y-4 text-sm">
            <p className="text-[#475569]">{activeDeptModal.description}</p>
            <div className="grid grid-cols-2 gap-3 rounded-xl bg-[#F8FAFC] p-3.5 text-xs">
              <div>
                <span className="text-[#64748B]">OPD Consultation Hours</span>
                <p className="font-bold text-[#0F172A]">{activeDeptModal.opdHours}</p>
              </div>
              <div>
                <span className="text-[#64748B]">Dedicated Beds</span>
                <p className="font-bold text-[#0F766E]">
                  {activeDeptModal.beds > 0 ? `${activeDeptModal.beds} Speciality Beds` : 'Diagnostic Imaging Wing'}
                </p>
              </div>
            </div>
            <div>
              <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-[#64748B]">Key Facilities</h4>
              <ul className="space-y-2 text-xs">
                {activeDeptModal.highlights.map((h) => (
                  <li key={h} className="flex items-center gap-2 font-medium text-[#0F172A]">
                    <CheckCircle2 className="h-4 w-4 text-[#16A34A]" />
                    {h}
                  </li>
                ))}
              </ul>
            </div>
            <div className="pt-2">
              <Button
                variant="primary"
                className="w-full"
                onClick={() => {
                  handleDeptChange(activeDeptModal.name);
                  setActiveDeptModal(null);
                  scrollToBooking();
                }}
              >
                Book Appointment in {activeDeptModal.name}
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* PUBLIC LAB REPORT LOOKUP MODAL */}
      <Modal
        open={reportLookupOpen}
        onClose={() => {
          setReportLookupOpen(false);
          setSelectedReportOrder(null);
        }}
        title="Patient Diagnostic Report Portal"
        subtitle="Enter Lab Order ID (e.g., LAB-2026-101), UHID (UHID-2026-0001), or Patient Name"
        size="lg"
      >
        {selectedReportOrder ? (
          <PrintableLabReport
            order={selectedReportOrder}
            testMeta={labCatalog.find((t) => t.code === selectedReportOrder.testCode)}
            onClose={() => setSelectedReportOrder(null)}
          />
        ) : (
          <div className="space-y-4">
            <div className="flex gap-2">
              <input
                type="text"
                value={reportQuery}
                onChange={(e) => setReportQuery(e.target.value)}
                placeholder="Search by UHID, LAB-2026-XXX, or Name..."
                className="flex-1 rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm font-medium focus:border-[#0F766E] focus:outline-none"
              />
            </div>

            <div className="space-y-2.5">
              {matchingReports.length === 0 ? (
                <p className="rounded-xl bg-[#F8FAFC] p-6 text-center text-xs text-[#64748B]">
                  No reports matched “{reportQuery}”. Try <span className="font-mono-id font-bold">LAB-2026-101</span> or{' '}
                  <span className="font-mono-id font-bold">UHID-2026-0003</span>.
                </p>
              ) : (
                matchingReports.map((order) => (
                  <div
                    key={order.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono-id text-xs font-bold text-[#0F766E]">{order.id}</span>
                        <Badge variant={order.status === 'Completed' ? 'success' : 'warning'}>
                          {order.status}
                        </Badge>
                      </div>
                      <p className="mt-1 text-sm font-bold text-[#0F172A]">{order.testName}</p>
                      <p className="text-xs text-[#64748B]">
                        {order.patientName} ({order.uhid}) • {formatDateIN(order.orderDate)}
                      </p>
                    </div>
                    {order.status === 'Completed' ? (
                      <Button variant="primary" size="sm" onClick={() => setSelectedReportOrder(order)}>
                        <FileText className="h-4 w-4" />
                        View &amp; Print Report
                      </Button>
                    ) : (
                      <span className="text-xs font-semibold text-[#D97706]">Report Processing ({order.status})</span>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* PREVENTIVE HEALTH PACKAGE BOOKING MODAL */}
      <Modal
        open={!!packageModal}
        onClose={() => setPackageModal(null)}
        title={packageModal ? `Book ${packageModal.name}` : 'Book Package'}
        subtitle={packageModal ? `Package Tariff: ${formatINR(packageModal.price)} (${packageModal.testsCount} Parameters)` : ''}
      >
        {pkgBookedSuccess ? (
          <div className="space-y-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs">
            <p className="text-sm font-extrabold text-[#16A34A]">Health Package Scheduled!</p>
            <p>
              Token <span className="font-mono-id font-bold">{pkgBookedSuccess.token}</span> generated for{' '}
              <strong>{pkgBookedSuccess.patientName}</strong> ({pkgBookedSuccess.uhid}). Please report at Preventive
              Health Lounge at 08:30 AM (fasting).
            </p>
            <Button variant="primary" size="sm" onClick={() => setPackageModal(null)}>
              Done
            </Button>
          </div>
        ) : (
          <form onSubmit={handlePackageBook} className="space-y-3.5 text-sm">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#475569]">Patient Name *</label>
              <input
                type="text"
                required
                value={pkgPatientName}
                onChange={(e) => setPkgPatientName(e.target.value)}
                placeholder="Enter full name"
                className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 text-sm focus:border-[#0F766E] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#475569]">Mobile Number *</label>
              <input
                type="tel"
                required
                value={pkgPatientPhone}
                onChange={(e) => setPkgPatientPhone(e.target.value)}
                placeholder="+91-98XXX-XXXXX"
                className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 text-sm focus:border-[#0F766E] focus:outline-none"
              />
            </div>
            <Button type="submit" variant="primary" className="w-full">
              Confirm Package Slot ({packageModal ? formatINR(packageModal.price) : ''})
            </Button>
          </form>
        )}
      </Modal>
    </div>
  );
}
