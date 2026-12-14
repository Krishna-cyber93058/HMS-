import React, { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Users,
  BedDouble,
  FlaskConical,
  Pill,
  IndianRupee,
  Siren,
  CalendarPlus,
  Stethoscope,
  ReceiptIndianRupee,
  AlertTriangle,
  Clock,
  ArrowRight,
  UserPlus,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  Legend,
} from 'recharts';
import { StatCard } from '../../components/common/StatCard';
import { Badge, getStatusVariant } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { useHospital } from '../../context/HospitalContext';
import { useAuth } from '../../context/AuthContext';
import {
  DEPARTMENT_REVENUE_SERIES,
  MONTHLY_TREND_SERIES,
  WEEKLY_ADMISSIONS_SERIES,
} from '../../data/mockBilling';
import { formatINR, getDaysBetween, getTodayISO } from '../../utils/formatters';

export function Overview() {
  const { user, hasAccess } = useAuth();
  const navigate = useNavigate();
  const {
    patients,
    appointments,
    beds,
    labOrders,
    medicines,
    invoices,
    emergencyCases,
  } = useHospital();

  const today = getTodayISO();

  const stats = useMemo(() => {
    const todayAppts = appointments.filter((a) => a.date === today || a.date === '2026-12-15');
    const occupiedBeds = beds.filter((b) => b.status === 'Occupied').length;
    const availBeds = beds.filter((b) => b.status === 'Available').length;
    const icuAvail = beds.filter((b) => b.ward === 'ICU' && b.status === 'Available').length;
    const pendingLabs = labOrders.filter((l) => l.status !== 'Completed');
    const statLabs = pendingLabs.filter((l) => l.priority === 'STAT').length;

    const lowOrExpiringMeds = medicines.filter((m) => {
      const days = getDaysBetween(m.expiryDate, new Date());
      return m.stock <= m.reorderLevel || days <= 30;
    });

    const todayRevenue = invoices
      .filter((inv) => inv.date === today || inv.date === '2026-12-15')
      .reduce((sum, inv) => sum + Number(inv.paidAmount || 0), 0);

    const totalCollected = invoices.reduce((sum, inv) => sum + Number(inv.paidAmount || 0), 0);

    return {
      todayPatientsCount: todayAppts.length + occupiedBeds,
      todayOpdCount: todayAppts.length,
      availBeds,
      occupiedBeds,
      totalBeds: beds.length,
      icuAvail,
      pendingLabsCount: pendingLabs.length,
      statLabs,
      pharmacyAlertsCount: lowOrExpiringMeds.length,
      todayRevenue,
      totalCollected,
      activeErCount: emergencyCases.length,
    };
  }, [appointments, beds, labOrders, medicines, invoices, emergencyCases, today]);

  const upcomingQueue = useMemo(() => {
    return appointments
      .filter((a) => ['Checked-In', 'In Consultation', 'Scheduled'].includes(a.status))
      .slice(0, 6);
  }, [appointments]);

  const urgentLabs = useMemo(() => {
    return labOrders
      .filter((l) => l.status !== 'Completed' || l.priority === 'STAT')
      .slice(0, 5);
  }, [labOrders]);

  const expiringOrLowMeds = useMemo(() => {
    return medicines
      .map((m) => ({
        ...m,
        daysToExpiry: getDaysBetween(m.expiryDate, new Date()),
      }))
      .filter((m) => m.stock <= m.reorderLevel || m.daysToExpiry <= 30)
      .slice(0, 5);
  }, [medicines]);

  return (
    <div className="space-y-6">
      {/* Welcome & Quick Actions Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#0F172A]">
            Clinical Operations Overview
          </h1>
          <p className="mt-0.5 text-sm text-[#64748B]">
            Welcome back, <span className="font-bold text-[#0F766E]">{user?.name}</span> ({user?.role}) — Live Hospital Telemetry
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {hasAccess('patients') && (
            <Link to="/dashboard/patients">
              <Button variant="outline" size="sm">
                <UserPlus className="h-4 w-4 text-[#0F766E]" />
                Register Patient
              </Button>
            </Link>
          )}
          {hasAccess('appointments') && (
            <Link to="/dashboard/appointments">
              <Button variant="primary" size="sm">
                <CalendarPlus className="h-4 w-4" />
                New OPD Token
              </Button>
            </Link>
          )}
          {hasAccess('emr') && (
            <Link to="/dashboard/emr">
              <Button variant="soft" size="sm">
                <Stethoscope className="h-4 w-4" />
                Doctor EMR
              </Button>
            </Link>
          )}
          {hasAccess('billing') && (
            <Link to="/dashboard/billing">
              <Button variant="secondary" size="sm">
                <ReceiptIndianRupee className="h-4 w-4" />
                Quick Invoice
              </Button>
            </Link>
          )}
        </div>
      </div>

      {/* 6 KPI Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard
          title="Patients Today"
          value={stats.todayPatientsCount}
          subtitle={`${stats.todayOpdCount} OPD • ${patients.length} Total UHID`}
          icon={Users}
          tone="teal"
          trend="Live"
          onClick={hasAccess('patients') ? () => navigate('/dashboard/patients') : undefined}
        />
        <StatCard
          title="Available Beds"
          value={`${stats.availBeds}/${stats.totalBeds}`}
          subtitle={`${stats.occupiedBeds} Occupied • ${stats.icuAvail} ICU Free`}
          icon={BedDouble}
          tone="emerald"
          trend={`${Math.round((stats.occupiedBeds / stats.totalBeds) * 100)}% Occ`}
          onClick={hasAccess('wards') ? () => navigate('/dashboard/wards') : undefined}
        />
        <StatCard
          title="Pending Lab Tests"
          value={stats.pendingLabsCount}
          subtitle={`${stats.statLabs} STAT Priority`}
          icon={FlaskConical}
          tone="sky"
          trend="NABL Queue"
          onClick={hasAccess('lab') ? () => navigate('/dashboard/lab') : undefined}
        />
        <StatCard
          title="Pharmacy Alerts"
          value={stats.pharmacyAlertsCount}
          subtitle="Low stock & <30d expiry"
          icon={Pill}
          tone="amber"
          trend="Check Stock"
          onClick={hasAccess('pharmacy') ? () => navigate('/dashboard/pharmacy') : undefined}
        />
        <StatCard
          title="Today's Collection"
          value={formatINR(stats.todayRevenue)}
          subtitle={`Total Ledger: ${formatINR(stats.totalCollected)}`}
          icon={IndianRupee}
          tone="navy"
          trend="INR / GST"
          onClick={hasAccess('billing') ? () => navigate('/dashboard/billing') : undefined}
        />
        <StatCard
          title="Casualty / ER"
          value={stats.activeErCount}
          subtitle="24x7 Trauma & Resus"
          icon={Siren}
          tone="crimson"
          trend="Active"
          onClick={hasAccess('emergency') ? () => navigate('/dashboard/emergency') : undefined}
        />
      </div>

      {/* Recharts Analytics Row */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Bar Chart: Weekly OPD vs IPD */}
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-clinical lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-extrabold text-[#0F172A]">Weekly OPD vs IPD Admissions</h3>
              <p className="text-xs text-[#64748B]">Patient inflow breakdown across last 7 days</p>
            </div>
            <Badge variant="teal">OPD + IPD</Badge>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={WEEKLY_ADMISSIONS_SERIES} margin={{ top: 5, right: 10, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ borderRadius: '12px', border: '1px solid #E2E8F0', fontSize: '12px' }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="opd" name="OPD Visits" fill="#0F766E" radius={[6, 6, 0, 0]} />
                <Bar dataKey="ipd" name="IPD Admissions" fill="#0284C7" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Donut Chart: Department Revenue Split */}
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-clinical lg:col-span-4">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-extrabold text-[#0F172A]">Department Revenue Split</h3>
              <p className="text-xs text-[#64748B]">Monthly billing share by speciality (₹)</p>
            </div>
            <Badge variant="info">INR</Badge>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={DEPARTMENT_REVENUE_SERIES}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="45%"
                  innerRadius={52}
                  outerRadius={80}
                  paddingAngle={3}
                >
                  {DEPARTMENT_REVENUE_SERIES.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => formatINR(value)}
                  contentStyle={{ borderRadius: '12px', border: '1px solid #E2E8F0', fontSize: '12px' }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Area Chart: Monthly Patient Trend */}
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-clinical lg:col-span-3">
          <div className="mb-4">
            <h3 className="text-sm font-extrabold text-[#0F172A]">6-Month Footfall Trend</h3>
            <p className="text-xs text-[#64748B]">Monthly hospital patient volume</p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={MONTHLY_TREND_SERIES} margin={{ top: 5, right: 8, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="tealGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0F766E" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#0F766E" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #E2E8F0', fontSize: '12px' }} />
                <Area type="monotone" dataKey="patients" name="Patients" stroke="#0F766E" strokeWidth={2.5} fill="url(#tealGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Live Operational Activity Feeds */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Feed 1: Live OPD Queue */}
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-clinical">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#0F766E]" />
              <h3 className="text-sm font-extrabold text-[#0F172A]">Live OPD Token Queue</h3>
            </div>
            <Link to="/dashboard/appointments" className="text-xs font-bold text-[#0F766E] hover:underline inline-flex items-center gap-1">
              Manage <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="divide-y divide-[#E2E8F0]">
            {upcomingQueue.map((appt) => (
              <div key={appt.id} className="flex items-center justify-between py-2.5 text-xs">
                <div className="min-w-0 pr-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono-id rounded bg-[#CCFBF1] px-1.5 py-0.5 font-bold text-[#0F766E]">
                      {appt.token}
                    </span>
                    <span className="truncate font-bold text-[#0F172A]">{appt.patientName}</span>
                  </div>
                  <p className="mt-0.5 truncate text-[11px] text-[#64748B]">
                    {appt.doctor} • {appt.timeSlot}
                  </p>
                </div>
                <Badge variant={getStatusVariant(appt.status)}>{appt.status}</Badge>
              </div>
            ))}
          </div>
        </div>

        {/* Feed 2: Urgent Lab Reports & Orders */}
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-clinical">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FlaskConical className="h-4 w-4 text-[#0284C7]" />
              <h3 className="text-sm font-extrabold text-[#0F172A]">STAT &amp; Pending Lab Feed</h3>
            </div>
            <Link to="/dashboard/lab" className="text-xs font-bold text-[#0F766E] hover:underline inline-flex items-center gap-1">
              Lab Desk <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="divide-y divide-[#E2E8F0]">
            {urgentLabs.map((order) => (
              <div key={order.id} className="flex items-center justify-between py-2.5 text-xs">
                <div className="min-w-0 pr-2">
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono-id font-bold text-[#0F172A]">{order.id}</span>
                    {order.priority === 'STAT' && <Badge variant="danger">STAT</Badge>}
                  </div>
                  <p className="mt-0.5 truncate font-semibold text-[#1E293B]">{order.testName}</p>
                  <p className="truncate text-[11px] text-[#64748B]">{order.patientName}</p>
                </div>
                <Badge variant={getStatusVariant(order.status)}>{order.status}</Badge>
              </div>
            ))}
          </div>
        </div>

        {/* Feed 3: Pharmacy Expiring (<30d) & Low Stock */}
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-clinical">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-[#D97706]" />
              <h3 className="text-sm font-extrabold text-[#0F172A]">Pharmacy Stock &amp; Expiry Watch</h3>
            </div>
            <Link to="/dashboard/pharmacy" className="text-xs font-bold text-[#0F766E] hover:underline inline-flex items-center gap-1">
              Inventory <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="divide-y divide-[#E2E8F0]">
            {expiringOrLowMeds.map((med) => {
              const isExpired = med.daysToExpiry < 0;
              const isExpiring = med.daysToExpiry >= 0 && med.daysToExpiry <= 30;
              return (
                <div key={med.id} className="flex items-center justify-between py-2.5 text-xs">
                  <div className="min-w-0 pr-2">
                    <p className="truncate font-bold text-[#0F172A]">{med.name}</p>
                    <p className="font-mono-id text-[11px] text-[#64748B]">
                      Batch: {med.batchNo} • Qty: {med.stock}
                    </p>
                  </div>
                  {isExpired ? (
                    <Badge variant="danger">Expired</Badge>
                  ) : isExpiring ? (
                    <Badge variant="danger">Exp {med.daysToExpiry}d</Badge>
                  ) : (
                    <Badge variant="warning">Low ({med.stock})</Badge>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
