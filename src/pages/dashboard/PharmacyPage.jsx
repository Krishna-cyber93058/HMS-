import React, { useMemo, useState } from 'react';
import {
  Pill,
  Plus,
  ShoppingCart,
  Trash2,
  PackagePlus,
  ClipboardList,
  ReceiptIndianRupee,
} from 'lucide-react';
import { useHospital } from '../../context/HospitalContext';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/common/Button';
import { Badge, getStatusVariant } from '../../components/common/Badge';
import { DataTable } from '../../components/common/DataTable';
import { SearchBar } from '../../components/common/SearchBar';
import { Modal } from '../../components/common/Modal';
import { PrintableInvoice } from '../../components/print/PrintableInvoice';
import { formatDateIN, formatINR, getDaysBetween } from '../../utils/formatters';

export function PharmacyPage() {
  const { user } = useAuth();
  const {
    medicines,
    prescriptions,
    patients,
    addMedicine,
    updateMedicine,
    dispensePharmacyOrder,
  } = useHospital();

  const [activeTab, setActiveTab] = useState('inventory'); // 'inventory' | 'pos' | 'prescriptions'
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('All');
  const [alertFilter, setAlertFilter] = useState('All');

  // Add/Restock Modals
  const [addMedOpen, setAddMedOpen] = useState(false);
  const [restockTarget, setRestockTarget] = useState(null);
  const [restockQty, setRestockQty] = useState('50');
  const [printedReceipt, setPrintedReceipt] = useState(null);

  // Add Medicine Form
  const [medForm, setMedForm] = useState({
    name: '',
    salt: '',
    category: 'Tablet',
    batchNo: '',
    manufacturer: '',
    expiryDate: '2027-12-31',
    stock: 100,
    reorderLevel: 25,
    mrp: 120,
    gstPercent: 12,
  });

  // POS Cart State
  const [posCustomerType, setPosCustomerType] = useState('registered'); // 'registered' | 'walkin'
  const [posUhid, setPosUhid] = useState(patients[0]?.uhid || '');
  const [walkinName, setWalkinName] = useState('');
  const [walkinPhone, setWalkinPhone] = useState('');
  const [linkedRxId, setLinkedRxId] = useState('');
  const [cart, setCart] = useState([]);
  const [posDiscount, setPosDiscount] = useState(0);
  const [posPaymentMode, setPosPaymentMode] = useState('UPI');

  const enrichedMeds = useMemo(() => {
    const today = new Date();
    return medicines.map((m) => {
      const daysLeft = getDaysBetween(m.expiryDate, today);
      return {
        ...m,
        daysLeft,
        isExpired: daysLeft < 0,
        isExpiringSoon: daysLeft >= 0 && daysLeft <= 30,
        isLowStock: m.stock <= m.reorderLevel,
      };
    });
  }, [medicines]);

  const filteredMeds = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enrichedMeds.filter((m) => {
      const matchCat = catFilter === 'All' || m.category === catFilter;
      const matchAlert =
        alertFilter === 'All' ||
        (alertFilter === 'Low Stock' && m.isLowStock) ||
        (alertFilter === 'Expiring' && (m.isExpiringSoon || m.isExpired));
      const matchSearch =
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.salt.toLowerCase().includes(q) ||
        m.batchNo.toLowerCase().includes(q) ||
        m.manufacturer.toLowerCase().includes(q);
      return matchCat && matchAlert && matchSearch;
    });
  }, [enrichedMeds, search, catFilter, alertFilter]);

  const alertCounts = useMemo(() => {
    return {
      lowStock: enrichedMeds.filter((m) => m.isLowStock).length,
      expiring: enrichedMeds.filter((m) => m.isExpiringSoon || m.isExpired).length,
      pendingRx: prescriptions.filter((r) => r.status === 'Pending').length,
    };
  }, [enrichedMeds, prescriptions]);

  const addToCart = (med, qty = 1) => {
    if (med.stock <= 0 || med.isExpired) return;
    setCart((prev) => {
      const existing = prev.find((c) => c.medicineId === med.id);
      if (existing) {
        const nextQty = Math.min(med.stock, existing.qty + qty);
        return prev.map((c) => (c.medicineId === med.id ? { ...c, qty: nextQty } : c));
      }
      return [
        ...prev,
        {
          medicineId: med.id,
          name: med.name,
          batchNo: med.batchNo,
          mrp: med.mrp,
          maxStock: med.stock,
          qty: Math.min(med.stock, qty),
        },
      ];
    });
  };

  const loadRxIntoPOS = (rx) => {
    const itemsToLoad = [];
    rx.items.forEach((item) => {
      const med = enrichedMeds.find((m) => m.id === item.medicineId);
      if (med && med.stock > 0 && !med.isExpired) {
        itemsToLoad.push({
          medicineId: med.id,
          name: med.name,
          batchNo: med.batchNo,
          mrp: med.mrp,
          maxStock: med.stock,
          qty: Math.min(med.stock, Number(item.qty) || 1),
        });
      }
    });
    setPosCustomerType('registered');
    setPosUhid(rx.uhid);
    setLinkedRxId(rx.id);
    setCart(itemsToLoad);
    setActiveTab('pos');
  };

  const cartTotals = useMemo(() => {
    const subTotal = cart.reduce((sum, item) => sum + item.qty * item.mrp, 0);
    const disc = Number(posDiscount) || 0;
    const taxable = Math.max(0, subTotal - disc);
    const gst = Math.round(taxable * 0.12);
    return { subTotal, disc, gst, grandTotal: taxable + gst };
  }, [cart, posDiscount]);

  const handleDispense = (e) => {
    e.preventDefault();
    if (cart.length === 0) return;

    const selectedPatient = patients.find((p) => p.uhid === posUhid);
    const invoice = dispensePharmacyOrder(
      {
        uhid: posCustomerType === 'registered' ? selectedPatient?.uhid : 'WALKIN',
        patientName: posCustomerType === 'registered' ? selectedPatient?.name : walkinName || 'Walk-in Customer',
        phone: posCustomerType === 'registered' ? selectedPatient?.phone : walkinPhone,
        cartItems: cart,
        discount: posDiscount,
        paymentMode: posPaymentMode,
        prescriptionId: linkedRxId || undefined,
      },
      user?.name || 'Sanjay Joshi'
    );

    if (invoice) {
      setPrintedReceipt(invoice);
      setCart([]);
      setPosDiscount(0);
      setLinkedRxId('');
      setWalkinName('');
      setWalkinPhone('');
    }
  };

  const handleAddMed = (e) => {
    e.preventDefault();
    if (!medForm.name.trim()) return;
    addMedicine(medForm, user?.name || 'Pharmacist');
    setAddMedOpen(false);
    setMedForm({
      name: '',
      salt: '',
      category: 'Tablet',
      batchNo: '',
      manufacturer: '',
      expiryDate: '2027-12-31',
      stock: 100,
      reorderLevel: 25,
      mrp: 120,
      gstPercent: 12,
    });
  };

  const inventoryColumns = [
    {
      key: 'name',
      header: 'Medicine & Generic Salt',
      render: (row) => (
        <div>
          <p className="font-bold text-[#0F172A]">{row.name}</p>
          <p className="text-xs text-[#64748B]">{row.salt} • {row.manufacturer}</p>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      render: (row) => <Badge variant="neutral">{row.category}</Badge>,
    },
    {
      key: 'batchNo',
      header: 'Batch & Expiry',
      render: (row) => (
        <div>
          <p className="font-mono-id text-xs font-semibold text-[#0F172A]">{row.batchNo}</p>
          <p className={`text-[11px] font-semibold ${row.isExpired || row.isExpiringSoon ? 'text-[#DC2626]' : 'text-[#64748B]'}`}>
            Exp: {formatDateIN(row.expiryDate)}
          </p>
        </div>
      ),
    },
    {
      key: 'stock',
      header: 'Stock Qty',
      render: (row) => (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-mono-id font-extrabold text-[#0F172A]">{row.stock}</span>
          {row.isExpired && <Badge variant="danger">Expired</Badge>}
          {!row.isExpired && row.isExpiringSoon && <Badge variant="danger">Exp {row.daysLeft}d</Badge>}
          {row.isLowStock && <Badge variant="warning">Low Stock</Badge>}
          {!row.isExpired && !row.isExpiringSoon && !row.isLowStock && <Badge variant="success">Healthy</Badge>}
        </div>
      ),
    },
    {
      key: 'mrp',
      header: 'MRP (₹)',
      render: (row) => <span className="font-mono-id font-bold text-[#0F766E]">{formatINR(row.mrp)}</span>,
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (row) => (
        <div className="flex items-center justify-end gap-1.5">
          <Button
            size="xs"
            variant="outline"
            onClick={() => {
              setRestockTarget(row);
              setRestockQty('50');
            }}
          >
            <PackagePlus className="h-3.5 w-3.5" /> Restock
          </Button>
          <Button
            size="xs"
            variant="primary"
            disabled={row.stock <= 0 || row.isExpired}
            onClick={() => {
              addToCart(row, 1);
              setActiveTab('pos');
            }}
          >
            <ShoppingCart className="h-3.5 w-3.5" /> POS
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0F172A]">Pharmacy Inventory &amp; POS Dispensing</h1>
          <p className="text-sm text-[#64748B]">
            Batch-tracked stock with automatic Low-Stock &amp; Expiry alerts, Doctor E-Rx dispensing, and GST receipts.
          </p>
        </div>
        <Button variant="primary" onClick={() => setAddMedOpen(true)}>
          <Plus className="h-4 w-4" /> Add Medicine Batch
        </Button>
      </div>

      {/* Tabs + Alert Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('inventory')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
              activeTab === 'inventory' ? 'bg-[#0F172A] text-white' : 'border border-[#E2E8F0] bg-white text-[#475569]'
            }`}
          >
            <Pill className="h-4 w-4" /> Inventory ({medicines.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('prescriptions')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
              activeTab === 'prescriptions' ? 'bg-[#0F172A] text-white' : 'border border-[#E2E8F0] bg-white text-[#475569]'
            }`}
          >
            <ClipboardList className="h-4 w-4" /> E-Prescriptions ({alertCounts.pendingRx} Pending)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('pos')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
              activeTab === 'pos' ? 'bg-[#0F766E] text-white' : 'border border-[#E2E8F0] bg-white text-[#0F766E]'
            }`}
          >
            <ShoppingCart className="h-4 w-4" /> Pharmacy POS ({cart.length})
          </button>
        </div>

        <div className="flex flex-wrap gap-2 text-xs">
          <Badge variant="warning">{alertCounts.lowStock} Low Stock</Badge>
          <Badge variant="danger">{alertCounts.expiring} Expiring / Expired</Badge>
        </div>
      </div>

      {/* INVENTORY TAB */}
      {activeTab === 'inventory' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-clinical">
            <SearchBar value={search} onChange={setSearch} placeholder="Search medicine, generic salt, or batch code..." className="flex-1 min-w-[220px]" />
            <select
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value)}
              className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs font-semibold"
            >
              {['All', 'Tablet', 'Capsule', 'Syrup', 'Injection', 'IV Fluid', 'Surgical'].map((c) => (
                <option key={c} value={c}>{c === 'All' ? 'All Categories' : c}</option>
              ))}
            </select>
            <select
              value={alertFilter}
              onChange={(e) => setAlertFilter(e.target.value)}
              className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs font-semibold"
            >
              <option value="All">All Stock Status</option>
              <option value="Low Stock">Low Stock Only</option>
              <option value="Expiring">Expiring &lt;30d / Expired</option>
            </select>
          </div>
          <DataTable columns={inventoryColumns} data={filteredMeds} />
        </div>
      )}

      {/* E-PRESCRIPTIONS QUEUE TAB */}
      {activeTab === 'prescriptions' && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {prescriptions.map((rx) => (
            <div key={rx.id} className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-clinical">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono-id text-xs font-extrabold text-[#0F766E]">{rx.id}</span>
                    <Badge variant={getStatusVariant(rx.status)}>{rx.status}</Badge>
                  </div>
                  <h3 className="mt-1 text-base font-bold text-[#0F172A]">{rx.patientName}</h3>
                  <p className="text-xs text-[#64748B]">
                    <span className="font-mono-id">{rx.uhid}</span> • {rx.doctor} ({formatDateIN(rx.date)})
                  </p>
                </div>
                {rx.status === 'Pending' && (
                  <Button size="sm" variant="primary" onClick={() => loadRxIntoPOS(rx)}>
                    <ShoppingCart className="h-4 w-4" /> Load to POS
                  </Button>
                )}
              </div>
              <div className="mt-3 rounded-xl bg-[#F8FAFC] p-3 text-xs space-y-1.5">
                {rx.items.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between">
                    <span className="font-semibold text-[#0F172A]">{item.medicineName}</span>
                    <span className="font-mono-id text-[#475569]">Qty: {item.qty} ({item.dosage})</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* PHARMACY POS & BILLING TAB */}
      {activeTab === 'pos' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Left Quick Add Inventory List */}
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-clinical lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-[#0F172A]">Quick Medicine Picker</h3>
              <SearchBar value={search} onChange={setSearch} placeholder="Search medicine..." className="w-60" />
            </div>
            <div className="max-h-[460px] divide-y divide-[#E2E8F0] overflow-y-auto">
              {filteredMeds.map((m) => (
                <div key={m.id} className="flex items-center justify-between py-2.5 text-xs">
                  <div className="min-w-0 pr-3">
                    <p className="font-bold text-[#0F172A]">{m.name}</p>
                    <p className="font-mono-id text-[11px] text-[#64748B]">
                      {m.batchNo} • Stock: {m.stock} • Exp: {m.expiryDate}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="font-mono-id font-extrabold text-[#0F766E]">{formatINR(m.mrp)}</span>
                    <Button
                      size="xs"
                      variant="soft"
                      disabled={m.stock <= 0 || m.isExpired}
                      onClick={() => addToCart(m, 1)}
                    >
                      <Plus className="h-3.5 w-3.5" /> Add
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Checkout & Stock Deduction Panel */}
          <form onSubmit={handleDispense} className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-clinical lg:col-span-5 space-y-4">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
              <h3 className="text-sm font-extrabold text-[#0F172A]">Dispense &amp; GST Receipt</h3>
              {linkedRxId && <Badge variant="teal">Rx: {linkedRxId}</Badge>}
            </div>

            <div className="flex gap-2 text-xs">
              <button
                type="button"
                onClick={() => setPosCustomerType('registered')}
                className={`flex-1 rounded-xl py-2 font-bold ${posCustomerType === 'registered' ? 'bg-[#0F172A] text-white' : 'bg-[#F8FAFC] text-[#64748B]'}`}
              >
                Registered UHID
              </button>
              <button
                type="button"
                onClick={() => setPosCustomerType('walkin')}
                className={`flex-1 rounded-xl py-2 font-bold ${posCustomerType === 'walkin' ? 'bg-[#0F172A] text-white' : 'bg-[#F8FAFC] text-[#64748B]'}`}
              >
                Walk-in Customer
              </button>
            </div>

            {posCustomerType === 'registered' ? (
              <select
                value={posUhid}
                onChange={(e) => setPosUhid(e.target.value)}
                className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs font-semibold"
              >
                {patients.map((p) => (
                  <option key={p.uhid} value={p.uhid}>{p.name} ({p.uhid})</option>
                ))}
              </select>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <input type="text" required value={walkinName} onChange={(e) => setWalkinName(e.target.value)} placeholder="Customer Name *" className="rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs" />
                <input type="tel" value={walkinPhone} onChange={(e) => setWalkinPhone(e.target.value)} placeholder="Mobile No." className="rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs" />
              </div>
            )}

            {/* Cart Items */}
            <div className="max-h-52 space-y-2 overflow-y-auto rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
              {cart.length === 0 ? (
                <p className="py-6 text-center text-xs text-[#64748B]">Cart is empty. Add medicines from the left list.</p>
              ) : (
                cart.map((item) => (
                  <div key={item.medicineId} className="flex items-center justify-between gap-2 rounded-lg bg-white p-2 text-xs shadow-sm">
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-bold text-[#0F172A]">{item.name}</p>
                      <p className="font-mono-id text-[10px] text-[#64748B]">{formatINR(item.mrp)} × {item.qty}</p>
                    </div>
                    <input
                      type="number"
                      min="1"
                      max={item.maxStock}
                      value={item.qty}
                      onChange={(e) => {
                        const val = Math.max(1, Math.min(item.maxStock, Number(e.target.value) || 1));
                        setCart((prev) => prev.map((c) => (c.medicineId === item.medicineId ? { ...c, qty: val } : c)));
                      }}
                      className="w-14 rounded-lg border border-[#E2E8F0] px-2 py-1 text-center font-mono-id font-bold"
                    />
                    <span className="font-mono-id w-16 text-right font-bold">{formatINR(item.qty * item.mrp)}</span>
                    <button
                      type="button"
                      onClick={() => setCart((prev) => prev.filter((c) => c.medicineId !== item.medicineId))}
                      className="text-[#DC2626] hover:bg-red-50 p-1 rounded"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="mb-1 block font-bold text-[#475569]">Discount (₹)</label>
                <input
                  type="number"
                  min="0"
                  value={posDiscount}
                  onChange={(e) => setPosDiscount(e.target.value)}
                  className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 font-mono-id font-bold"
                />
              </div>
              <div>
                <label className="mb-1 block font-bold text-[#475569]">Payment Mode</label>
                <select
                  value={posPaymentMode}
                  onChange={(e) => setPosPaymentMode(e.target.value)}
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 font-semibold"
                >
                  <option value="UPI">UPI</option>
                  <option value="Cash">Cash</option>
                  <option value="Card">Debit / Credit Card</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5 rounded-xl bg-[#F8FAFC] p-3 text-xs">
              <div className="flex justify-between text-[#64748B]">
                <span>Subtotal</span>
                <span className="font-mono-id font-semibold">{formatINR(cartTotals.subTotal)}</span>
              </div>
              <div className="flex justify-between text-[#64748B]">
                <span>GST (12% Medical)</span>
                <span className="font-mono-id font-semibold">{formatINR(cartTotals.gst)}</span>
              </div>
              <div className="flex justify-between border-t border-[#E2E8F0] pt-2 text-sm font-extrabold text-[#0F172A]">
                <span>Net Payable</span>
                <span className="font-mono-id text-[#0F766E]">{formatINR(cartTotals.grandTotal)}</span>
              </div>
            </div>

            <Button type="submit" variant="primary" size="lg" className="w-full" disabled={cart.length === 0}>
              <ReceiptIndianRupee className="h-4 w-4" />
              Dispense Stock &amp; Print Bill
            </Button>
          </form>
        </div>
      )}

      {/* Add Medicine Batch Modal */}
      <Modal open={addMedOpen} onClose={() => setAddMedOpen(false)} title="Add Medicine Stock Batch">
        <form onSubmit={handleAddMed} className="space-y-3 text-xs">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-bold text-[#475569]">Medicine Brand &amp; Pack *</label>
              <input type="text" required value={medForm.name} onChange={(e) => setMedForm({ ...medForm, name: e.target.value })} placeholder="e.g., Montair LC (10 Tabs)" className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2" />
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#475569]">Generic Salt *</label>
              <input type="text" required value={medForm.salt} onChange={(e) => setMedForm({ ...medForm, salt: e.target.value })} placeholder="Montelukast + Levocetirizine" className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2" />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block font-bold text-[#475569]">Category</label>
              <select value={medForm.category} onChange={(e) => setMedForm({ ...medForm, category: e.target.value })} className="w-full rounded-xl border border-[#E2E8F0] px-2.5 py-2">
                {['Tablet', 'Capsule', 'Syrup', 'Injection', 'IV Fluid', 'Surgical'].map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#475569]">Batch Code *</label>
              <input type="text" required value={medForm.batchNo} onChange={(e) => setMedForm({ ...medForm, batchNo: e.target.value })} placeholder="BCH-ML261" className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 font-mono-id uppercase" />
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#475569]">Expiry Date *</label>
              <input type="date" required value={medForm.expiryDate} onChange={(e) => setMedForm({ ...medForm, expiryDate: e.target.value })} className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2" />
            </div>
          </div>
          <div className="grid grid-cols-4 gap-3">
            <div>
              <label className="mb-1 block font-bold text-[#475569]">Manufacturer</label>
              <input type="text" value={medForm.manufacturer} onChange={(e) => setMedForm({ ...medForm, manufacturer: e.target.value })} placeholder="Cipla" className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2" />
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#475569]">Stock Qty</label>
              <input type="number" required value={medForm.stock} onChange={(e) => setMedForm({ ...medForm, stock: e.target.value })} className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 font-mono-id" />
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#475569]">Reorder Lvl</label>
              <input type="number" required value={medForm.reorderLevel} onChange={(e) => setMedForm({ ...medForm, reorderLevel: e.target.value })} className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 font-mono-id" />
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#475569]">MRP (₹)</label>
              <input type="number" required value={medForm.mrp} onChange={(e) => setMedForm({ ...medForm, mrp: e.target.value })} className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 font-mono-id" />
            </div>
          </div>
          <Button type="submit" variant="primary" className="w-full">Save Medicine to Inventory</Button>
        </form>
      </Modal>

      {/* Restock Modal */}
      <Modal
        open={!!restockTarget}
        onClose={() => setRestockTarget(null)}
        title={restockTarget ? `Restock ${restockTarget.name}` : 'Restock'}
        size="sm"
      >
        {restockTarget && (
          <div className="space-y-4 text-xs">
            <p className="text-[#64748B]">Current Stock: <strong className="text-[#0F172A]">{restockTarget.stock}</strong> units (Batch {restockTarget.batchNo})</p>
            <div>
              <label className="mb-1 block font-bold text-[#475569]">Add Quantity</label>
              <input type="number" min="1" value={restockQty} onChange={(e) => setRestockQty(e.target.value)} className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 font-mono-id font-bold" />
            </div>
            <Button
              variant="primary"
              className="w-full"
              onClick={() => {
                updateMedicine(restockTarget.id, { stock: restockTarget.stock + Number(restockQty || 0) });
                setRestockTarget(null);
              }}
            >
              Confirm Stock Inward
            </Button>
          </div>
        )}
      </Modal>

      {/* Printable Pharmacy Invoice */}
      <Modal
        open={!!printedReceipt}
        onClose={() => setPrintedReceipt(null)}
        title="Pharmacy Dispense Receipt"
        size="lg"
      >
        <PrintableInvoice invoice={printedReceipt} onClose={() => setPrintedReceipt(null)} />
      </Modal>
    </div>
  );
}
