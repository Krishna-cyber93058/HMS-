import React, { useMemo, useState } from 'react';
import {
  ReceiptIndianRupee,
  Plus,
  Printer,
  Trash2,
  CreditCard,
  IndianRupee,
} from 'lucide-react';
import { useHospital } from '../../context/HospitalContext';
import { Button } from '../../components/common/Button';
import { Badge, getStatusVariant } from '../../components/common/Badge';
import { DataTable } from '../../components/common/DataTable';
import { SearchBar } from '../../components/common/SearchBar';
import { Modal } from '../../components/common/Modal';
import { PrintableInvoice } from '../../components/print/PrintableInvoice';
import { formatDateIN, formatINR } from '../../utils/formatters';

function calcInvoiceTotals(inv) {
  const subTotal = (inv.items || []).reduce((s, i) => s + Number(i.qty) * Number(i.rate), 0);
  const taxable = Math.max(0, subTotal - Number(inv.discount || 0));
  const gst = Math.round(taxable * (Number(inv.gstPercent || 0) / 100));
  const grandTotal = taxable + gst;
  const balance = Math.max(0, grandTotal - Number(inv.paidAmount || 0));
  return { subTotal, gst, grandTotal, balance };
}

export function BillingPage() {
  const { invoices, patients, labCatalog, createInvoice, recordInvoicePayment } = useHospital();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [modeFilter, setModeFilter] = useState('All');

  const [createOpen, setCreateOpen] = useState(false);
  const [printTarget, setPrintTarget] = useState(null);
  const [paymentTarget, setPaymentTarget] = useState(null);
  const [payAmount, setPayAmount] = useState('0');
  const [payMode, setPayMode] = useState('UPI');

  // Create Invoice State
  const [billUhid, setBillUhid] = useState(patients[0]?.uhid || '');
  const [billCategory, setBillCategory] = useState('OPD + Lab');
  const [billPaymentMode, setBillPaymentMode] = useState('UPI');
  const [billGst, setBillGst] = useState('5');
  const [billDiscount, setBillDiscount] = useState('0');
  const [billPaidAmount, setBillPaidAmount] = useState('');
  const [items, setItems] = useState([
    { description: 'OPD Consultation Charges', category: 'OPD', qty: 1, rate: 1000 },
  ]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return invoices.filter((inv) => {
      const matchStatus = statusFilter === 'All' || inv.status === statusFilter;
      const matchMode = modeFilter === 'All' || inv.paymentMode === modeFilter;
      const matchSearch =
        !q ||
        inv.id.toLowerCase().includes(q) ||
        inv.patientName.toLowerCase().includes(q) ||
        inv.uhid.toLowerCase().includes(q);
      return matchStatus && matchMode && matchSearch;
    });
  }, [invoices, search, statusFilter, modeFilter]);

  const summary = useMemo(() => {
    let totalBilled = 0;
    let totalCollected = 0;
    let totalPending = 0;
    let insuranceValue = 0;

    invoices.forEach((inv) => {
      const { grandTotal, balance } = calcInvoiceTotals(inv);
      totalBilled += grandTotal;
      totalCollected += Number(inv.paidAmount || 0);
      totalPending += balance;
      if (inv.paymentMode.includes('Insurance')) {
        insuranceValue += grandTotal;
      }
    });

    return { totalBilled, totalCollected, totalPending, insuranceValue };
  }, [invoices]);

  const draftTotals = useMemo(() => {
    const subTotal = items.reduce((s, i) => s + Number(i.qty) * Number(i.rate), 0);
    const disc = Number(billDiscount || 0);
    const taxable = Math.max(0, subTotal - disc);
    const gst = Math.round(taxable * (Number(billGst || 0) / 100));
    return { subTotal, gst, grandTotal: taxable + gst };
  }, [items, billDiscount, billGst]);

  const handleCreate = (e) => {
    e.preventDefault();
    const patient = patients.find((p) => p.uhid === billUhid);
    if (!patient || items.length === 0) return;

    const created = createInvoice({
      uhid: patient.uhid,
      patientName: patient.name,
      phone: patient.phone,
      category: billCategory,
      paymentMode: billPaymentMode,
      gstPercent: Number(billGst),
      discount: Number(billDiscount),
      paidAmount: billPaidAmount === '' ? draftTotals.grandTotal : Number(billPaidAmount),
      items,
    });

    setCreateOpen(false);
    setPrintTarget(created);
    setItems([{ description: 'OPD Consultation Charges', category: 'OPD', qty: 1, rate: 1000 }]);
    setBillPaidAmount('');
  };

  const columns = [
    {
      key: 'id',
      header: 'Invoice & Date',
      render: (row) => (
        <div>
          <span className="font-mono-id font-extrabold text-[#0F172A]">{row.id}</span>
          <p className="text-[11px] text-[#64748B]">{formatDateIN(row.date)}</p>
        </div>
      ),
    },
    {
      key: 'patientName',
      header: 'Patient & UHID',
      render: (row) => (
        <div>
          <p className="font-bold text-[#0F172A]">{row.patientName}</p>
          <p className="font-mono-id text-[11px] text-[#0F766E]">{row.uhid}</p>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Department / Mode',
      render: (row) => (
        <div>
          <p className="font-semibold text-[#1E293B]">{row.category}</p>
          <p className="text-xs text-[#64748B]">{row.paymentMode}</p>
        </div>
      ),
    },
    {
      key: 'grandTotal',
      header: 'Billed (GST)',
      align: 'right',
      render: (row) => {
        const { grandTotal } = calcInvoiceTotals(row);
        return <span className="font-mono-id font-bold text-[#0F172A]">{formatINR(grandTotal)}</span>;
      },
    },
    {
      key: 'paidAmount',
      header: 'Paid / Balance',
      align: 'right',
      render: (row) => {
        const { balance } = calcInvoiceTotals(row);
        return (
          <div>
            <p className="font-mono-id font-bold text-[#16A34A]">{formatINR(row.paidAmount)}</p>
            {balance > 0 && <p className="font-mono-id text-[11px] font-bold text-[#DC2626]">Due: {formatINR(balance)}</p>}
          </div>
        );
      },
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <Badge variant={getStatusVariant(row.status)} dot>{row.status}</Badge>,
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (row) => {
        const { balance } = calcInvoiceTotals(row);
        return (
          <div className="flex items-center justify-end gap-1.5">
            {balance > 0 && (
              <Button
                size="xs"
                variant="soft"
                onClick={() => {
                  setPaymentTarget({ ...row, balance });
                  setPayAmount(String(balance));
                  setPayMode(row.paymentMode);
                }}
              >
                <CreditCard className="h-3.5 w-3.5" /> Collect
              </Button>
            )}
            <Button size="xs" variant="primary" onClick={() => setPrintTarget(row)}>
              <Printer className="h-3.5 w-3.5" /> GST Bill
            </Button>
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0F172A]">Hospital Billing &amp; GST Invoices</h1>
          <p className="text-sm text-[#64748B]">
            Unified OPD, IPD, Pathology, and Pharmacy billing with CGST/SGST breakdown, TPA support, and A4 tax printing.
          </p>
        </div>
        <Button variant="primary" onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" /> Create Unified Invoice
        </Button>
      </div>

      {/* Finance KPI Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-clinical">
          <p className="text-xs font-bold uppercase text-[#64748B]">Total Gross Billed</p>
          <p className="mt-1 font-mono-id text-2xl font-extrabold text-[#0F172A]">{formatINR(summary.totalBilled)}</p>
        </div>
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 shadow-clinical">
          <p className="text-xs font-bold uppercase text-[#16A34A]">Collected Revenue</p>
          <p className="mt-1 font-mono-id text-2xl font-extrabold text-[#16A34A]">{formatINR(summary.totalCollected)}</p>
        </div>
        <div className="rounded-2xl border border-red-200 bg-red-50/50 p-4 shadow-clinical">
          <p className="text-xs font-bold uppercase text-[#DC2626]">Pending / Receivable</p>
          <p className="mt-1 font-mono-id text-2xl font-extrabold text-[#DC2626]">{formatINR(summary.totalPending)}</p>
        </div>
        <div className="rounded-2xl border border-sky-200 bg-sky-50/50 p-4 shadow-clinical">
          <p className="text-xs font-bold uppercase text-[#0284C7]">Cashless TPA / Claims</p>
          <p className="mt-1 font-mono-id text-2xl font-extrabold text-[#0284C7]">{formatINR(summary.insuranceValue)}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-clinical">
        <SearchBar value={search} onChange={setSearch} placeholder="Search Invoice No, Patient, or UHID..." className="flex-1 min-w-[220px]" />
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs font-semibold">
          {['All', 'Paid', 'Partial', 'Pending'].map((s) => <option key={s} value={s}>{s === 'All' ? 'All Statuses' : s}</option>)}
        </select>
        <select value={modeFilter} onChange={(e) => setModeFilter(e.target.value)} className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs font-semibold">
          {['All', 'UPI', 'Cash', 'Card', 'Insurance / TPA'].map((m) => <option key={m} value={m}>{m === 'All' ? 'All Payment Modes' : m}</option>)}
        </select>
      </div>

      <DataTable columns={columns} data={filtered} />

      {/* Create Unified Invoice Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Generate Combined GST Hospital Invoice"
        subtitle="Combine OPD consultations, IPD bed charges, lab tests, and pharmacy items"
        size="lg"
      >
        <form onSubmit={handleCreate} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block font-bold text-[#475569]">Patient UHID *</label>
              <select value={billUhid} onChange={(e) => setBillUhid(e.target.value)} className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 font-semibold">
                {patients.map((p) => (
                  <option key={p.uhid} value={p.uhid}>{p.name} ({p.uhid})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#475569]">Billing Category</label>
              <select value={billCategory} onChange={(e) => setBillCategory(e.target.value)} className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 font-semibold">
                <option>OPD + Lab</option>
                <option>IPD Interim</option>
                <option>IPD Final</option>
                <option>Diagnostics</option>
                <option>Pharmacy</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#475569]">Payment Mode</label>
              <select value={billPaymentMode} onChange={(e) => setBillPaymentMode(e.target.value)} className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 font-semibold">
                <option>UPI</option>
                <option>Cash</option>
                <option>Card</option>
                <option>Insurance / TPA</option>
              </select>
            </div>
          </div>

          {/* Quick Add Lab Test Preset */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#F8FAFC] p-3">
            <span className="font-bold text-[#475569]">Quick Add Service / Lab Tariff:</span>
            <div className="flex flex-wrap gap-1.5">
              {labCatalog.slice(0, 4).map((t) => (
                <button
                  key={t.code}
                  type="button"
                  onClick={() =>
                    setItems((prev) => [...prev, { description: t.name, category: 'Lab', qty: 1, rate: t.price }])
                  }
                  className="rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#0F766E] hover:bg-[#CCFBF1]/40"
                >
                  + {t.code} ({formatINR(t.price)})
                </button>
              ))}
              <button
                type="button"
                onClick={() =>
                  setItems((prev) => [...prev, { description: 'New Service Item', category: 'OPD', qty: 1, rate: 500 }])
                }
                className="rounded-lg bg-[#0F766E] px-2.5 py-1 text-[11px] font-bold text-white"
              >
                + Custom Row
              </button>
            </div>
          </div>

          {/* Itemized Table */}
          <div className="space-y-2">
            {items.map((item, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                <input
                  type="text"
                  required
                  value={item.description}
                  onChange={(e) => setItems((prev) => prev.map((r, i) => (i === idx ? { ...r, description: e.target.value } : r)))}
                  className="col-span-6 rounded-xl border border-[#E2E8F0] px-3 py-2"
                  placeholder="Service description"
                />
                <select
                  value={item.category}
                  onChange={(e) => setItems((prev) => prev.map((r, i) => (i === idx ? { ...r, category: e.target.value } : r)))}
                  className="col-span-2 rounded-xl border border-[#E2E8F0] px-2 py-2"
                >
                  <option>OPD</option>
                  <option>IPD</option>
                  <option>Lab</option>
                  <option>Pharmacy</option>
                </select>
                <input
                  type="number"
                  min="1"
                  value={item.qty}
                  onChange={(e) => setItems((prev) => prev.map((r, i) => (i === idx ? { ...r, qty: Number(e.target.value) } : r)))}
                  className="col-span-1 rounded-xl border border-[#E2E8F0] px-2 py-2 text-center font-mono-id"
                />
                <input
                  type="number"
                  min="0"
                  value={item.rate}
                  onChange={(e) => setItems((prev) => prev.map((r, i) => (i === idx ? { ...r, rate: Number(e.target.value) } : r)))}
                  className="col-span-2 rounded-xl border border-[#E2E8F0] px-2 py-2 text-right font-mono-id font-bold"
                />
                <button
                  type="button"
                  onClick={() => setItems((prev) => prev.filter((_, i) => i !== idx))}
                  className="col-span-1 flex justify-center text-[#DC2626]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-3 border-t border-[#E2E8F0] pt-3">
            <div>
              <label className="mb-1 block font-bold text-[#475569]">Discount (₹)</label>
              <input type="number" min="0" value={billDiscount} onChange={(e) => setBillDiscount(e.target.value)} className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 font-mono-id" />
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#475569]">GST (%)</label>
              <select value={billGst} onChange={(e) => setBillGst(e.target.value)} className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 font-mono-id">
                <option value="0">0% (Exempt)</option>
                <option value="5">5% (2.5% + 2.5%)</option>
                <option value="12">12% (6% + 6%)</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#475569]">Paid Today (₹)</label>
              <input
                type="number"
                min="0"
                placeholder={String(draftTotals.grandTotal)}
                value={billPaidAmount}
                onChange={(e) => setBillPaidAmount(e.target.value)}
                className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 font-mono-id font-bold"
              />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl bg-[#CCFBF1]/40 px-4 py-3 text-sm font-extrabold text-[#0F172A]">
            <span>Grand Total (incl. GST {formatINR(draftTotals.gst)})</span>
            <span className="font-mono-id text-lg text-[#0F766E]">{formatINR(draftTotals.grandTotal)}</span>
          </div>

          <Button type="submit" variant="primary" size="lg" className="w-full">
            <ReceiptIndianRupee className="h-4 w-4" /> Generate &amp; Preview Tax Invoice
          </Button>
        </form>
      </Modal>

      {/* Collect Payment Modal */}
      <Modal
        open={!!paymentTarget}
        onClose={() => setPaymentTarget(null)}
        title={paymentTarget ? `Collect Balance — ${paymentTarget.id}` : 'Collect Payment'}
        size="sm"
      >
        {paymentTarget && (
          <div className="space-y-4 text-xs">
            <p>
              Patient: <strong>{paymentTarget.patientName}</strong> • Pending Due:{' '}
              <strong className="font-mono-id text-[#DC2626]">{formatINR(paymentTarget.balance)}</strong>
            </p>
            <div>
              <label className="mb-1 block font-bold text-[#475569]">Amount Received (₹)</label>
              <input type="number" min="1" max={paymentTarget.balance} value={payAmount} onChange={(e) => setPayAmount(e.target.value)} className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 font-mono-id font-bold" />
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#475569]">Payment Mode</label>
              <select value={payMode} onChange={(e) => setPayMode(e.target.value)} className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 font-semibold">
                <option>UPI</option>
                <option>Cash</option>
                <option>Card</option>
                <option>Insurance / TPA</option>
              </select>
            </div>
            <Button
              variant="primary"
              className="w-full"
              onClick={() => {
                recordInvoicePayment(paymentTarget.id, Number(payAmount), payMode);
                setPaymentTarget(null);
              }}
            >
              <IndianRupee className="h-4 w-4" /> Confirm Receipt
            </Button>
          </div>
        )}
      </Modal>

      {/* Printable Invoice Modal */}
      <Modal
        open={!!printTarget}
        onClose={() => setPrintTarget(null)}
        title="Hospital Tax Invoice (GST Ready)"
        size="lg"
      >
        <PrintableInvoice invoice={printTarget} onClose={() => setPrintTarget(null)} />
      </Modal>
    </div>
  );
}
