import React, { useMemo, useState } from 'react';
import {
  FlaskConical,
  Plus,
  CheckCircle2,
  Printer,
  Edit3,
  Beaker,
  Play,
  AlertTriangle,
} from 'lucide-react';
import { useHospital } from '../../context/HospitalContext';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/common/Button';
import { Badge, getStatusVariant } from '../../components/common/Badge';
import { DataTable } from '../../components/common/DataTable';
import { SearchBar } from '../../components/common/SearchBar';
import { Modal } from '../../components/common/Modal';
import { PrintableLabReport } from '../../components/print/PrintableLabReport';
import { evaluateLabFlag, formatDateIN, formatINR } from '../../utils/formatters';

export function LabPage() {
  const { user } = useAuth();
  const {
    labOrders,
    labCatalog,
    patients,
    staff,
    createLabOrder,
    updateLabOrderStatus,
    submitLabResults,
    addCatalogTest,
  } = useHospital();

  const doctors = useMemo(() => staff.filter((s) => s.role === 'Doctor'), [staff]);

  const [activeTab, setActiveTab] = useState('orders'); // 'orders' | 'catalog'
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  // Modals
  const [newOrderOpen, setNewOrderOpen] = useState(false);
  const [resultTarget, setResultTarget] = useState(null);
  const [printTarget, setPrintTarget] = useState(null);
  const [addTestOpen, setAddTestOpen] = useState(false);

  // New Order State
  const [orderUhid, setOrderUhid] = useState(patients[0]?.uhid || '');
  const [orderDoc, setOrderDoc] = useState(doctors[0]?.name || 'Dr. Arvind Deshmukh');
  const [orderPriority, setOrderPriority] = useState('Routine');
  const [selectedTests, setSelectedTests] = useState(['PATH-CBC']);

  // Result Entry State
  const [resultValues, setResultValues] = useState({});
  const [resultRemarks, setResultRemarks] = useState('');

  // Add Catalog Test State
  const [newTest, setNewTest] = useState({
    code: '',
    name: '',
    category: 'Biochemistry',
    sampleType: 'Serum',
    turnaround: '4 Hours',
    price: 650,
    normalRangeSummary: '',
    paramLabel: '',
    paramUnit: '',
    paramMin: '',
    paramMax: '',
  });

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return labOrders.filter((o) => {
      const matchStatus = statusFilter === 'All' || o.status === statusFilter;
      const matchSearch =
        !q ||
        o.id.toLowerCase().includes(q) ||
        o.barcode.toLowerCase().includes(q) ||
        o.patientName.toLowerCase().includes(q) ||
        o.testName.toLowerCase().includes(q) ||
        o.uhid.toLowerCase().includes(q);
      return matchStatus && matchSearch;
    });
  }, [labOrders, search, statusFilter]);

  const filteredCatalog = useMemo(() => {
    const q = search.trim().toLowerCase();
    return labCatalog.filter(
      (t) =>
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.code.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q)
    );
  }, [labCatalog, search]);

  const openResultModal = (order) => {
    setResultTarget(order);
    setResultValues({ ...(order.results || {}) });
    setResultRemarks(order.remarks || '');
  };

  const handleSaveResults = (e) => {
    e.preventDefault();
    if (!resultTarget) return;
    submitLabResults(
      resultTarget.id,
      resultValues,
      resultRemarks,
      user?.name || 'Prashant Kulkarni (MLT)'
    );
    setResultTarget(null);
  };

  const handleCreateOrder = (e) => {
    e.preventDefault();
    if (!orderUhid || selectedTests.length === 0) return;
    createLabOrder({
      uhid: orderUhid,
      testCodes: selectedTests,
      doctor: orderDoc,
      priority: orderPriority,
    });
    setNewOrderOpen(false);
  };

  const handleAddCatalogTest = (e) => {
    e.preventDefault();
    if (!newTest.code.trim() || !newTest.name.trim()) return;
    const minNum = newTest.paramMin !== '' ? Number(newTest.paramMin) : null;
    const maxNum = newTest.paramMax !== '' ? Number(newTest.paramMax) : null;
    addCatalogTest({
      code: newTest.code.toUpperCase().trim(),
      name: newTest.name.trim(),
      category: newTest.category,
      sampleType: newTest.sampleType,
      turnaround: newTest.turnaround,
      price: Number(newTest.price) || 500,
      normalRangeSummary: newTest.normalRangeSummary || `${newTest.paramMin} - ${newTest.paramMax} ${newTest.paramUnit}`,
      parameters: [
        {
          key: 'param_1',
          label: newTest.paramLabel || newTest.name,
          unit: newTest.paramUnit || 'Report',
          min: minNum,
          max: maxNum,
          rangeText: minNum !== null ? `${minNum} - ${maxNum}` : 'Normal',
        },
      ],
    });
    setAddTestOpen(false);
    setNewTest({
      code: '',
      name: '',
      category: 'Biochemistry',
      sampleType: 'Serum',
      turnaround: '4 Hours',
      price: 650,
      normalRangeSummary: '',
      paramLabel: '',
      paramUnit: '',
      paramMin: '',
      paramMax: '',
    });
  };

  const orderColumns = [
    {
      key: 'id',
      header: 'Order & Barcode',
      render: (row) => (
        <div>
          <div className="flex items-center gap-1.5">
            <span className="font-mono-id font-bold text-[#0F172A]">{row.id}</span>
            {row.priority === 'STAT' && <Badge variant="danger">STAT</Badge>}
          </div>
          <p className="font-mono-id text-[11px] text-[#0284C7]">{row.barcode}</p>
        </div>
      ),
    },
    {
      key: 'patientName',
      header: 'Patient & Ref Doctor',
      render: (row) => (
        <div>
          <p className="font-bold text-[#0F172A]">{row.patientName}</p>
          <p className="text-xs text-[#64748B]">
            <span className="font-mono-id">{row.uhid}</span> • {row.doctor}
          </p>
        </div>
      ),
    },
    {
      key: 'testName',
      header: 'Investigation',
      render: (row) => (
        <div>
          <p className="font-semibold text-[#0F172A]">{row.testName}</p>
          <p className="text-[11px] text-[#64748B]">{row.category} • {formatDateIN(row.orderDate)}</p>
        </div>
      ),
    },
    {
      key: 'price',
      header: 'Tariff',
      render: (row) => <span className="font-mono-id font-bold">{formatINR(row.price)}</span>,
    },
    {
      key: 'status',
      header: 'Pipeline Status',
      render: (row) => {
        const testMeta = labCatalog.find((t) => t.code === row.testCode);
        const hasAbnormal =
          row.status === 'Completed' &&
          testMeta?.parameters?.some((p) => ['High', 'Low', 'Critical'].includes(evaluateLabFlag(row.results?.[p.key], p.min, p.max)));
        return (
          <div className="flex items-center gap-1.5">
            <Badge variant={getStatusVariant(row.status)} dot>{row.status}</Badge>
            {hasAbnormal && <Badge variant="danger">Abnormal</Badge>}
          </div>
        );
      },
    },
    {
      key: 'actions',
      header: 'Lab Workflow',
      align: 'right',
      render: (row) => (
        <div className="flex flex-wrap items-center justify-end gap-1.5">
          {row.status === 'Ordered' && (
            <Button size="xs" variant="soft" onClick={() => updateLabOrderStatus(row.id, 'Sample Collected')}>
              <Beaker className="h-3.5 w-3.5" /> Collect Sample
            </Button>
          )}
          {row.status === 'Sample Collected' && (
            <Button size="xs" variant="outline" onClick={() => updateLabOrderStatus(row.id, 'In Progress')}>
              <Play className="h-3.5 w-3.5 text-[#0284C7]" /> Start Test
            </Button>
          )}
          {row.status !== 'Completed' ? (
            <Button size="xs" variant="primary" onClick={() => openResultModal(row)}>
              <Edit3 className="h-3.5 w-3.5" /> Enter Results
            </Button>
          ) : (
            <>
              <Button size="xs" variant="outline" onClick={() => openResultModal(row)}>
                Edit
              </Button>
              <Button size="xs" variant="primary" onClick={() => setPrintTarget(row)}>
                <Printer className="h-3.5 w-3.5" /> Print Report
              </Button>
            </>
          )}
        </div>
      ),
    },
  ];

  const catalogColumns = [
    { key: 'code', header: 'Test Code', render: (r) => <span className="font-mono-id font-bold text-[#0F766E]">{r.code}</span> },
    { key: 'name', header: 'Test Name', render: (r) => <span className="font-bold text-[#0F172A]">{r.name}</span> },
    { key: 'category', header: 'Department', render: (r) => <Badge variant="info">{r.category}</Badge> },
    { key: 'sampleType', header: 'Sample Type' },
    { key: 'normalRangeSummary', header: 'Reference Range', render: (r) => <span className="font-mono-id text-xs text-[#475569]">{r.normalRangeSummary}</span> },
    { key: 'turnaround', header: 'TAT' },
    { key: 'price', header: 'Price (₹)', align: 'right', render: (r) => <span className="font-mono-id font-extrabold text-[#0F766E]">{formatINR(r.price)}</span> },
  ];

  const activeTestMeta = resultTarget ? labCatalog.find((t) => t.code === resultTarget.testCode) : null;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0F172A]">Pathology Lab &amp; Medical Diagnostics</h1>
          <p className="text-sm text-[#64748B]">
            Sample tracking pipeline, automated normal/abnormal flagging, NABL report printing, and master test catalog.
          </p>
        </div>
        <div className="flex gap-2">
          {activeTab === 'catalog' ? (
            <Button variant="primary" onClick={() => setAddTestOpen(true)}>
              <Plus className="h-4 w-4" /> Add Catalog Test
            </Button>
          ) : (
            <Button variant="primary" onClick={() => setNewOrderOpen(true)}>
              <Plus className="h-4 w-4" /> New Lab Order
            </Button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('orders')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
              activeTab === 'orders' ? 'bg-[#0F172A] text-white' : 'border border-[#E2E8F0] bg-white text-[#475569]'
            }`}
          >
            <FlaskConical className="h-4 w-4" /> Test Orders Queue ({labOrders.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('catalog')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
              activeTab === 'catalog' ? 'bg-[#0F172A] text-white' : 'border border-[#E2E8F0] bg-white text-[#475569]'
            }`}
          >
            Master Test Catalog ({labCatalog.length})
          </button>
        </div>

        {/* Status Pipeline Counts */}
        {activeTab === 'orders' && (
          <div className="flex flex-wrap gap-2 text-xs">
            {['All', 'Ordered', 'Sample Collected', 'In Progress', 'Completed'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-xl px-3 py-1.5 font-bold transition ${
                  statusFilter === st
                    ? 'bg-[#0F766E] text-white'
                    : 'border border-[#E2E8F0] bg-white text-[#64748B] hover:bg-slate-50'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-clinical">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder={
            activeTab === 'orders'
              ? 'Search by Lab Order ID, Sample Barcode, UHID, Patient, or Test...'
              : 'Search test catalog by name, code, or department...'
          }
        />
      </div>

      {activeTab === 'orders' ? (
        <DataTable columns={orderColumns} data={filteredOrders} emptyMessage="No lab orders match your filters." />
      ) : (
        <DataTable columns={catalogColumns} data={filteredCatalog} emptyMessage="No tests match your search." />
      )}

      {/* New Lab Order Modal */}
      <Modal
        open={newOrderOpen}
        onClose={() => setNewOrderOpen(false)}
        title="Create Diagnostic Lab Order"
        subtitle="Auto-generates sample barcode (SMP-XXXXX) and queues order in Pathology"
      >
        <form onSubmit={handleCreateOrder} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-bold text-[#475569]">Select Patient *</label>
              <select
                value={orderUhid}
                onChange={(e) => setOrderUhid(e.target.value)}
                className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 font-semibold"
              >
                {patients.map((p) => (
                  <option key={p.uhid} value={p.uhid}>{p.name} ({p.uhid})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#475569]">Referring Doctor</label>
              <select
                value={orderDoc}
                onChange={(e) => setOrderDoc(e.target.value)}
                className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 font-semibold"
              >
                {doctors.map((d) => (
                  <option key={d.id} value={d.name}>{d.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block font-bold text-[#475569]">Priority</label>
            <div className="flex gap-3">
              {['Routine', 'STAT'].map((p) => (
                <label key={p} className="inline-flex items-center gap-2 font-bold cursor-pointer">
                  <input
                    type="radio"
                    name="priority"
                    checked={orderPriority === p}
                    onChange={() => setOrderPriority(p)}
                    className="accent-[#0F766E]"
                  />
                  {p === 'STAT' ? 'STAT (Urgent Emergency)' : 'Routine'}
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block font-bold text-[#475569]">Select Investigation(s) *</label>
            <div className="max-h-52 space-y-1.5 overflow-y-auto rounded-xl border border-[#E2E8F0] p-3">
              {labCatalog.map((t) => {
                const checked = selectedTests.includes(t.code);
                return (
                  <label key={t.code} className="flex cursor-pointer items-center justify-between rounded-lg px-2 py-1.5 hover:bg-slate-50">
                    <span className="flex items-center gap-2 font-semibold text-[#0F172A]">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          setSelectedTests((prev) =>
                            prev.includes(t.code) ? prev.filter((c) => c !== t.code) : [...prev, t.code]
                          )
                        }
                        className="accent-[#0F766E]"
                      />
                      {t.name}
                    </span>
                    <span className="font-mono-id font-bold text-[#0F766E]">{formatINR(t.price)}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <Button type="submit" variant="primary" className="w-full">
            Queue {selectedTests.length} Test Order(s)
          </Button>
        </form>
      </Modal>

      {/* Result Entry Modal */}
      <Modal
        open={!!resultTarget}
        onClose={() => setResultTarget(null)}
        title={resultTarget ? `Enter Lab Results — ${resultTarget.testName}` : ''}
        subtitle={resultTarget ? `${resultTarget.id} • ${resultTarget.patientName} (${resultTarget.uhid})` : ''}
        size="lg"
      >
        {resultTarget && activeTestMeta && (
          <form onSubmit={handleSaveResults} className="space-y-4 text-xs">
            <div className="space-y-3">
              {activeTestMeta.parameters.map((param) => {
                const val = resultValues[param.key] ?? '';
                const flag = evaluateLabFlag(val, param.min, param.max);
                const isAbn = ['High', 'Low', 'Critical'].includes(flag);

                return (
                  <div
                    key={param.key}
                    className={`grid grid-cols-1 gap-3 rounded-xl border p-3.5 sm:grid-cols-12 sm:items-center ${
                      isAbn ? 'border-red-200 bg-red-50/40' : 'border-[#E2E8F0] bg-[#F8FAFC]'
                    }`}
                  >
                    <div className="sm:col-span-4">
                      <p className="font-bold text-[#0F172A]">{param.label}</p>
                      <p className="text-[11px] text-[#64748B]">
                        Ref: <span className="font-mono-id">{param.rangeText}</span> {param.unit}
                      </p>
                    </div>
                    <div className="sm:col-span-5">
                      <input
                        type="text"
                        required
                        value={val}
                        onChange={(e) => setResultValues((prev) => ({ ...prev, [param.key]: e.target.value }))}
                        placeholder={`Enter value (${param.unit})`}
                        className={`w-full rounded-xl border bg-white px-3 py-2 font-mono-id text-sm font-bold focus:outline-none ${
                          isAbn ? 'border-[#DC2626] text-[#DC2626]' : 'border-[#E2E8F0] text-[#0F172A] focus:border-[#0F766E]'
                        }`}
                      />
                    </div>
                    <div className="sm:col-span-3 sm:text-right">
                      {flag === 'Pending' ? (
                        <Badge variant="neutral">Awaiting Value</Badge>
                      ) : isAbn ? (
                        <Badge variant="danger">
                          <AlertTriangle className="h-3 w-3" /> {flag}
                        </Badge>
                      ) : (
                        <Badge variant="success">
                          <CheckCircle2 className="h-3 w-3" /> Normal
                        </Badge>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div>
              <label className="mb-1 block font-bold text-[#475569]">Pathologist / Technician Remarks</label>
              <textarea
                rows={2}
                value={resultRemarks}
                onChange={(e) => setResultRemarks(e.target.value)}
                placeholder="Clinical correlation advised..."
                className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2"
              />
            </div>

            <Button type="submit" variant="primary" className="w-full">
              Verify &amp; Publish Diagnostic Report
            </Button>
          </form>
        )}
      </Modal>

      {/* Printable Report Modal */}
      <Modal
        open={!!printTarget}
        onClose={() => setPrintTarget(null)}
        title="Printable Diagnostic Report"
        size="lg"
      >
        <PrintableLabReport
          order={printTarget}
          testMeta={printTarget ? labCatalog.find((t) => t.code === printTarget.testCode) : null}
          onClose={() => setPrintTarget(null)}
        />
      </Modal>

      {/* Add Catalog Test Modal */}
      <Modal open={addTestOpen} onClose={() => setAddTestOpen(false)} title="Add Master Lab Test">
        <form onSubmit={handleAddCatalogTest} className="space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-bold text-[#475569]">Test Code *</label>
              <input type="text" required value={newTest.code} onChange={(e) => setNewTest({ ...newTest, code: e.target.value })} placeholder="e.g., BIO-VITD" className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 font-mono-id uppercase" />
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#475569]">Price (₹) *</label>
              <input type="number" required value={newTest.price} onChange={(e) => setNewTest({ ...newTest, price: e.target.value })} className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 font-mono-id font-bold" />
            </div>
          </div>
          <div>
            <label className="mb-1 block font-bold text-[#475569]">Test Name *</label>
            <input type="text" required value={newTest.name} onChange={(e) => setNewTest({ ...newTest, name: e.target.value })} placeholder="e.g., Vitamin D3 (25-OH)" className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2" />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block font-bold text-[#475569]">Category</label>
              <select value={newTest.category} onChange={(e) => setNewTest({ ...newTest, category: e.target.value })} className="w-full rounded-xl border border-[#E2E8F0] px-2.5 py-2">
                <option value="Hematology">Hematology</option>
                <option value="Biochemistry">Biochemistry</option>
                <option value="Endocrinology">Endocrinology</option>
                <option value="Microbiology">Microbiology</option>
                <option value="Radiology">Radiology</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#475569]">Sample Type</label>
              <input type="text" value={newTest.sampleType} onChange={(e) => setNewTest({ ...newTest, sampleType: e.target.value })} className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2" />
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#475569]">Turnaround</label>
              <input type="text" value={newTest.turnaround} onChange={(e) => setNewTest({ ...newTest, turnaround: e.target.value })} className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2" />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block font-bold text-[#475569]">Unit</label>
              <input type="text" value={newTest.paramUnit} onChange={(e) => setNewTest({ ...newTest, paramUnit: e.target.value })} placeholder="ng/mL" className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2" />
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#475569]">Min Ref</label>
              <input type="number" step="0.1" value={newTest.paramMin} onChange={(e) => setNewTest({ ...newTest, paramMin: e.target.value })} placeholder="30" className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2" />
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#475569]">Max Ref</label>
              <input type="number" step="0.1" value={newTest.paramMax} onChange={(e) => setNewTest({ ...newTest, paramMax: e.target.value })} placeholder="100" className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2" />
            </div>
          </div>
          <Button type="submit" variant="primary" className="w-full">Save to Lab Master Catalog</Button>
        </form>
      </Modal>
    </div>
  );
}
