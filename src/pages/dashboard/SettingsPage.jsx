import React, { useState } from 'react';
import { Save, RotateCcw, Download, ShieldCheck, History } from 'lucide-react';
import { useHospital } from '../../context/HospitalContext';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';

export function SettingsPage() {
  const {
    settings,
    auditLogs,
    patients,
    appointments,
    invoices,
    labOrders,
    medicines,
    updateHospitalSettings,
    resetAllDemoData,
  } = useHospital();

  const [form, setForm] = useState({ ...settings });
  const [savedMsg, setSavedMsg] = useState('');

  const handleSave = (e) => {
    e.preventDefault();
    updateHospitalSettings(form);
    setSavedMsg('Hospital configuration saved to localStorage.');
    setTimeout(() => setSavedMsg(''), 3500);
  };

  const handleExportJSON = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      settings,
      counts: {
        patients: patients.length,
        appointments: appointments.length,
        labOrders: labOrders.length,
        medicines: medicines.length,
        invoices: invoices.length,
      },
      patients,
      appointments,
      labOrders,
      medicines,
      invoices,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `arogyacare-hms-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0F172A]">Hospital Settings, Backup &amp; Audit Log</h1>
          <p className="text-sm text-[#64748B]">
            Configure hospital GSTIN/NABH metadata, export clinical data backups, and inspect live operational logs.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleExportJSON}>
            <Download className="h-4 w-4" /> Export JSON Backup
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              if (window.confirm('Reset all HMS records back to factory demo data?')) {
                resetAllDemoData();
              }
            }}
          >
            <RotateCcw className="h-4 w-4" /> Reset Demo Data
          </Button>
        </div>
      </div>

      {savedMsg && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-[#16A34A]">
          {savedMsg}
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <form onSubmit={handleSave} className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-clinical lg:col-span-6 space-y-3.5 text-xs">
          <div className="flex items-center gap-2 border-b border-[#E2E8F0] pb-2">
            <ShieldCheck className="h-4 w-4 text-[#0F766E]" />
            <h2 className="text-sm font-extrabold text-[#0F172A]">Hospital Profile &amp; Statutory Metadata</h2>
          </div>

          <div>
            <label className="mb-1 block font-bold text-[#475569]">Hospital Name</label>
            <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 font-semibold" />
          </div>
          <div>
            <label className="mb-1 block font-bold text-[#475569]">Accreditation Tagline</label>
            <input type="text" value={form.tagline} onChange={(e) => setForm({ ...form, tagline: e.target.value })} className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-bold text-[#475569]">GSTIN</label>
              <input type="text" value={form.gstin} onChange={(e) => setForm({ ...form, gstin: e.target.value })} className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 font-mono-id" />
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#475569]">Registration No</label>
              <input type="text" value={form.registrationNo} onChange={(e) => setForm({ ...form, registrationNo: e.target.value })} className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 font-mono-id" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-bold text-[#475569]">Emergency Helpline</label>
              <input type="text" value={form.emergencyHelpline} onChange={(e) => setForm({ ...form, emergencyHelpline: e.target.value })} className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2" />
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#475569]">Main Contact Phone</label>
              <input type="text" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2" />
            </div>
          </div>
          <div>
            <label className="mb-1 block font-bold text-[#475569]">Hospital Address</label>
            <input type="text" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2" />
          </div>

          <Button type="submit" variant="primary" className="w-full">
            <Save className="h-4 w-4" /> Save Configuration
          </Button>
        </form>

        {/* Live Clinical Audit Trail */}
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-clinical lg:col-span-6 space-y-3">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2">
            <div className="flex items-center gap-2">
              <History className="h-4 w-4 text-[#0284C7]" />
              <h2 className="text-sm font-extrabold text-[#0F172A]">Clinical &amp; Operational Audit Trail</h2>
            </div>
            <Badge variant="info">{auditLogs.length} Events</Badge>
          </div>
          <div className="max-h-[380px] divide-y divide-[#E2E8F0] overflow-y-auto pr-1">
            {auditLogs.map((log) => (
              <div key={log.id} className="py-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <Badge variant="teal">{log.module}</Badge>
                  <span className="font-mono-id text-[11px] text-[#64748B]">{log.timestamp}</span>
                </div>
                <p className="mt-1 font-semibold text-[#0F172A]">{log.action}</p>
                <p className="text-[11px] text-[#64748B]">By: {log.actor}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
