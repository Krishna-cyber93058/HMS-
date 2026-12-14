import React, { useMemo, useState } from 'react';
import { UserPlus, Edit2, Clock, CheckCircle2, XCircle } from 'lucide-react';
import { useHospital } from '../../context/HospitalContext';
import { Button } from '../../components/common/Button';
import { Badge, getStatusVariant } from '../../components/common/Badge';
import { DataTable } from '../../components/common/DataTable';
import { SearchBar } from '../../components/common/SearchBar';
import { Modal } from '../../components/common/Modal';
import { DEPARTMENTS } from '../../data/mockHospitalMeta';
import { formatINR } from '../../utils/formatters';

const SHIFT_TIMINGS = {
  Morning: '08:00 AM – 04:00 PM',
  Evening: '04:00 PM – 12:00 AM',
  Night: '12:00 AM – 08:00 AM',
};

export function StaffPage() {
  const { staff, addStaff, updateStaff, toggleStaffDuty } = useHospital();

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [deptFilter, setDeptFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState(null);

  const [form, setForm] = useState({
    name: '',
    role: 'Doctor',
    department: 'General Medicine',
    qualification: '',
    experience: '5 Years',
    phone: '',
    email: '',
    shift: 'Morning',
    fee: 800,
    salary: 65000,
    status: 'On Duty',
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return staff.filter((s) => {
      const matchRole = roleFilter === 'All' || s.role === roleFilter;
      const matchDept = deptFilter === 'All' || s.department === deptFilter;
      const matchSearch =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.id.toLowerCase().includes(q) ||
        s.department.toLowerCase().includes(q) ||
        s.qualification.toLowerCase().includes(q);
      return matchRole && matchDept && matchSearch;
    });
  }, [staff, search, roleFilter, deptFilter]);

  const rosterSummary = useMemo(() => {
    return {
      onDuty: staff.filter((s) => s.status === 'On Duty').length,
      morning: staff.filter((s) => s.shift === 'Morning').length,
      evening: staff.filter((s) => s.shift === 'Evening').length,
      night: staff.filter((s) => s.shift === 'Night').length,
    };
  }, [staff]);

  const openAdd = () => {
    setEditingStaff(null);
    setForm({
      name: '',
      role: 'Doctor',
      department: 'General Medicine',
      qualification: '',
      experience: '5 Years',
      phone: '',
      email: '',
      shift: 'Morning',
      fee: 800,
      salary: 65000,
      status: 'On Duty',
    });
    setModalOpen(true);
  };

  const openEdit = (member) => {
    setEditingStaff(member);
    setForm({ ...member });
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    const payload = {
      ...form,
      shiftTiming: SHIFT_TIMINGS[form.shift] || form.shiftTiming || '09:00 AM – 05:00 PM',
    };
    if (editingStaff) {
      updateStaff(editingStaff.id, payload);
    } else {
      addStaff(payload);
    }
    setModalOpen(false);
  };

  const columns = [
    {
      key: 'id',
      header: 'Emp ID',
      render: (row) => <span className="font-mono-id font-bold text-[#0F766E]">{row.id}</span>,
    },
    {
      key: 'name',
      header: 'Staff Member',
      render: (row) => (
        <div>
          <p className="font-bold text-[#0F172A]">{row.name}</p>
          <p className="text-xs text-[#64748B]">{row.qualification} • {row.phone}</p>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Role & Dept',
      render: (row) => (
        <div>
          <Badge variant="teal">{row.role}</Badge>
          <p className="mt-1 text-xs font-medium text-[#475569]">{row.department}</p>
        </div>
      ),
    },
    {
      key: 'shift',
      header: 'Shift Roster',
      render: (row) => (
        <div className="flex items-center gap-2">
          <select
            value={row.shift}
            onChange={(e) =>
              updateStaff(row.id, { shift: e.target.value, shiftTiming: SHIFT_TIMINGS[e.target.value] })
            }
            className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-1 text-xs font-bold text-[#0F172A]"
          >
            <option value="Morning">Morning</option>
            <option value="Evening">Evening</option>
            <option value="Night">Night</option>
          </select>
        </div>
      ),
    },
    {
      key: 'fee',
      header: 'Fee / Salary',
      render: (row) => (
        <div className="font-mono-id text-xs">
          {row.fee > 0 ? (
            <p className="font-bold text-[#0F766E]">OPD: {formatINR(row.fee)}</p>
          ) : (
            <p className="font-bold text-[#0F172A]">Sal: {formatINR(row.salary)}</p>
          )}
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Duty Status',
      render: (row) => (
        <button
          type="button"
          onClick={() => toggleStaffDuty(row.id)}
          className="cursor-pointer"
          title="Click to toggle On Duty / On Leave"
        >
          <Badge variant={getStatusVariant(row.status)} dot>
            {row.status === 'On Duty' ? (
              <span className="inline-flex items-center gap-1"><CheckCircle2 className="h-3 w-3" /> On Duty</span>
            ) : (
              <span className="inline-flex items-center gap-1"><XCircle className="h-3 w-3" /> On Leave</span>
            )}
          </Badge>
        </button>
      ),
    },
    {
      key: 'actions',
      header: 'Edit',
      align: 'right',
      render: (row) => (
        <Button size="xs" variant="outline" onClick={() => openEdit(row)}>
          <Edit2 className="h-3.5 w-3.5" /> Edit
        </Button>
      ),
    },
  ];

  const allDepts = useMemo(
    () => Array.from(new Set([...DEPARTMENTS.map((d) => d.name), ...staff.map((s) => s.department)])),
    [staff]
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0F172A]">Staff Directory &amp; Shift Roster</h1>
          <p className="text-sm text-[#64748B]">
            Manage doctors, nurses, technicians, and administrative personnel with live shift rotation and duty toggles.
          </p>
        </div>
        <Button variant="primary" onClick={openAdd}>
          <UserPlus className="h-4 w-4" /> Add Staff Member
        </Button>
      </div>

      {/* Roster Summary */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4">
          <p className="text-xs font-bold uppercase text-[#16A34A]">On Duty Right Now</p>
          <p className="mt-1 text-2xl font-extrabold text-[#16A34A]">{rosterSummary.onDuty} / {staff.length}</p>
        </div>
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4">
          <p className="text-xs font-bold uppercase text-[#64748B] inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5 text-[#0F766E]" /> Morning Shift</p>
          <p className="mt-1 text-2xl font-extrabold text-[#0F172A]">{rosterSummary.morning}</p>
        </div>
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4">
          <p className="text-xs font-bold uppercase text-[#64748B] inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5 text-[#D97706]" /> Evening Shift</p>
          <p className="mt-1 text-2xl font-extrabold text-[#0F172A]">{rosterSummary.evening}</p>
        </div>
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4">
          <p className="text-xs font-bold uppercase text-[#64748B] inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5 text-[#0284C7]" /> Night Shift</p>
          <p className="mt-1 text-2xl font-extrabold text-[#0F172A]">{rosterSummary.night}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-clinical">
        <SearchBar value={search} onChange={setSearch} placeholder="Search by Emp ID, Name, Qualification..." className="flex-1 min-w-[220px]" />
        <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs font-semibold">
          {['All', 'Doctor', 'Nurse', 'Lab Technician', 'Pharmacist', 'Receptionist', 'Super Admin'].map((r) => (
            <option key={r} value={r}>{r === 'All' ? 'All Roles' : r}</option>
          ))}
        </select>
        <select value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)} className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs font-semibold">
          <option value="All">All Departments</option>
          {allDepts.map((d) => <option key={d} value={d}>{d}</option>)}
        </select>
      </div>

      <DataTable columns={columns} data={filtered} />

      {/* Add / Edit Staff Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingStaff ? `Edit Staff — ${editingStaff.id}` : 'Onboard New Hospital Staff'}
      >
        <form onSubmit={handleSave} className="space-y-3 text-xs">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-bold text-[#475569]">Full Name *</label>
              <input type="text" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Dr. / Sr. Name" className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2" />
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#475569]">Role *</label>
              <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 font-semibold">
                {['Doctor', 'Nurse', 'Lab Technician', 'Pharmacist', 'Receptionist', 'Super Admin'].map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-bold text-[#475569]">Department</label>
              <input type="text" required value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2" />
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#475569]">Qualification *</label>
              <input type="text" required value={form.qualification} onChange={(e) => setForm({ ...form, qualification: e.target.value })} placeholder="MBBS, MD / B.Sc Nursing" className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2" />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block font-bold text-[#475569]">Phone *</label>
              <input type="tel" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2" />
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#475569]">Shift</label>
              <select value={form.shift} onChange={(e) => setForm({ ...form, shift: e.target.value })} className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2">
                <option value="Morning">Morning</option>
                <option value="Evening">Evening</option>
                <option value="Night">Night</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#475569]">Status</label>
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2">
                <option value="On Duty">On Duty</option>
                <option value="On Leave">On Leave</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-bold text-[#475569]">OPD Consultation Fee (₹)</label>
              <input type="number" min="0" value={form.fee} onChange={(e) => setForm({ ...form, fee: Number(e.target.value) })} className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 font-mono-id" />
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#475569]">Monthly Salary (₹)</label>
              <input type="number" min="0" value={form.salary} onChange={(e) => setForm({ ...form, salary: Number(e.target.value) })} className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 font-mono-id" />
            </div>
          </div>

          <Button type="submit" variant="primary" className="w-full">
            {editingStaff ? 'Save Changes' : 'Add Staff Member'}
          </Button>
        </form>
      </Modal>
    </div>
  );
}
