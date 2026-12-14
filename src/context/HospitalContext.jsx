import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { storageService, STORAGE_KEYS } from '../services/storageService';
import {
  INITIAL_AMBULANCES,
  INITIAL_BLOOD_BANK,
  INITIAL_EMERGENCY_CASES,
  INITIAL_HOSPITAL_SETTINGS,
} from '../data/mockHospitalMeta';
import { INITIAL_STAFF } from '../data/mockStaff';
import {
  INITIAL_APPOINTMENTS,
  INITIAL_BEDS,
  INITIAL_MAR_TASKS,
  INITIAL_NURSING_VITALS,
  INITIAL_PATIENTS,
} from '../data/mockPatients';
import { INITIAL_LAB_CATALOG, INITIAL_LAB_ORDERS } from '../data/mockLabTests';
import { INITIAL_MEDICINES, INITIAL_PRESCRIPTIONS } from '../data/mockPharmacy';
import { INITIAL_INVOICES } from '../data/mockBilling';
import {
  evaluateLabFlag,
  generateNextCode,
  getDaysBetween,
  getDaysStayed,
  getTodayISO,
} from '../utils/formatters';

const INITIAL_AUDIT_LOGS = [
  { id: 'AUD-01', timestamp: '2026-12-15 00:45', actor: 'Dr. Siddharth Malhotra', module: 'Emergency', action: 'Triaged ER-2026-081 (Rohan Malhotra) to Resus Bay 1 [RED]' },
  { id: 'AUD-02', timestamp: '2026-12-15 00:30', actor: 'Sr. Sunita Mathew', module: 'Nursing', action: 'Recorded ICU-01 vitals for Ramesh Chandra Gupta (BP 128/80, SpO2 97%)' },
  { id: 'AUD-03', timestamp: '2026-12-14 22:15', actor: 'Prashant Kulkarni (MLT)', module: 'Pathology Lab', action: 'Verified CBC LAB-2026-102 — Critical Platelet alert flagged (0.88 L/µL)' },
  { id: 'AUD-04', timestamp: '2026-12-14 19:40', actor: 'Neha Bansal', module: 'IPD Admission', action: 'Admitted Mohammed Imran Khan (UHID-2026-0005) to ICU-03' },
];

const HospitalContext = createContext(null);

export function HospitalProvider({ children }) {
  const [settings, setSettings] = useState(() => storageService.get(STORAGE_KEYS.HOSPITAL_SETTINGS, INITIAL_HOSPITAL_SETTINGS));
  const [patients, setPatients] = useState(() => storageService.get(STORAGE_KEYS.PATIENTS, INITIAL_PATIENTS));
  const [appointments, setAppointments] = useState(() => storageService.get(STORAGE_KEYS.APPOINTMENTS, INITIAL_APPOINTMENTS));
  const [staff, setStaff] = useState(() => storageService.get(STORAGE_KEYS.STAFF, INITIAL_STAFF));
  const [beds, setBeds] = useState(() => storageService.get(STORAGE_KEYS.BEDS, INITIAL_BEDS));
  const [labCatalog, setLabCatalog] = useState(() => storageService.get(STORAGE_KEYS.LAB_CATALOG, INITIAL_LAB_CATALOG));
  const [labOrders, setLabOrders] = useState(() => storageService.get(STORAGE_KEYS.LAB_ORDERS, INITIAL_LAB_ORDERS));
  const [medicines, setMedicines] = useState(() => storageService.get(STORAGE_KEYS.MEDICINES, INITIAL_MEDICINES));
  const [prescriptions, setPrescriptions] = useState(() => storageService.get(STORAGE_KEYS.PRESCRIPTIONS, INITIAL_PRESCRIPTIONS));
  const [invoices, setInvoices] = useState(() => storageService.get(STORAGE_KEYS.INVOICES, INITIAL_INVOICES));
  const [emergencyCases, setEmergencyCases] = useState(() => storageService.get(STORAGE_KEYS.EMERGENCY_CASES, INITIAL_EMERGENCY_CASES));
  const [ambulances, setAmbulances] = useState(() => storageService.get(STORAGE_KEYS.AMBULANCES, INITIAL_AMBULANCES));
  const [bloodBank, setBloodBank] = useState(() => storageService.get(STORAGE_KEYS.BLOOD_BANK, INITIAL_BLOOD_BANK));
  const [nursingVitals, setNursingVitals] = useState(() => storageService.get(STORAGE_KEYS.NURSING_VITALS, INITIAL_NURSING_VITALS));
  const [marTasks, setMarTasks] = useState(() => storageService.get(STORAGE_KEYS.MAR_TASKS, INITIAL_MAR_TASKS));
  const [auditLogs, setAuditLogs] = useState(() => storageService.get(STORAGE_KEYS.AUDIT_LOGS, INITIAL_AUDIT_LOGS));

  // Persist every domain slice into localStorage on state update
  useEffect(() => { storageService.set(STORAGE_KEYS.HOSPITAL_SETTINGS, settings); }, [settings]);
  useEffect(() => { storageService.set(STORAGE_KEYS.PATIENTS, patients); }, [patients]);
  useEffect(() => { storageService.set(STORAGE_KEYS.APPOINTMENTS, appointments); }, [appointments]);
  useEffect(() => { storageService.set(STORAGE_KEYS.STAFF, staff); }, [staff]);
  useEffect(() => { storageService.set(STORAGE_KEYS.BEDS, beds); }, [beds]);
  useEffect(() => { storageService.set(STORAGE_KEYS.LAB_CATALOG, labCatalog); }, [labCatalog]);
  useEffect(() => { storageService.set(STORAGE_KEYS.LAB_ORDERS, labOrders); }, [labOrders]);
  useEffect(() => { storageService.set(STORAGE_KEYS.MEDICINES, medicines); }, [medicines]);
  useEffect(() => { storageService.set(STORAGE_KEYS.PRESCRIPTIONS, prescriptions); }, [prescriptions]);
  useEffect(() => { storageService.set(STORAGE_KEYS.INVOICES, invoices); }, [invoices]);
  useEffect(() => { storageService.set(STORAGE_KEYS.EMERGENCY_CASES, emergencyCases); }, [emergencyCases]);
  useEffect(() => { storageService.set(STORAGE_KEYS.AMBULANCES, ambulances); }, [ambulances]);
  useEffect(() => { storageService.set(STORAGE_KEYS.BLOOD_BANK, bloodBank); }, [bloodBank]);
  useEffect(() => { storageService.set(STORAGE_KEYS.NURSING_VITALS, nursingVitals); }, [nursingVitals]);
  useEffect(() => { storageService.set(STORAGE_KEYS.MAR_TASKS, marTasks); }, [marTasks]);
  useEffect(() => { storageService.set(STORAGE_KEYS.AUDIT_LOGS, auditLogs); }, [auditLogs]);

  const appendAudit = (actor, module, action) => {
    const now = new Date();
    const stamp = `${getTodayISO()} ${now.toTimeString().slice(0, 5)}`;
    const entry = {
      id: `AUD-${Date.now().toString().slice(-5)}`,
      timestamp: stamp,
      actor: actor || 'Hospital System',
      module,
      action,
    };
    setAuditLogs((prev) => [entry, ...prev].slice(0, 60));
  };

  // --- Patients ---
  const registerPatient = (data, actor = 'Front Office') => {
    const uhid = generateNextCode('UHID', patients, 'uhid', 4);
    const newPatient = {
      uhid,
      name: data.name.trim(),
      age: Number(data.age) || 30,
      gender: data.gender || 'Male',
      bloodGroup: data.bloodGroup || 'O+',
      phone: data.phone.trim(),
      address: data.address?.trim() || 'Gurugram, Haryana',
      emergencyContact: data.emergencyContact?.trim() || 'Not Provided',
      allergies: Array.isArray(data.allergies)
        ? data.allergies
        : data.allergies
          ? String(data.allergies).split(',').map((s) => s.trim()).filter(Boolean)
          : ['None Known'],
      insurance: data.insurance || 'Self Pay',
      abhaId: data.abhaId || `91-${Math.floor(1000 + Math.random() * 8999)}-${Math.floor(1000 + Math.random() * 8999)}-${Math.floor(1000 + Math.random() * 8999)}`,
      registeredDate: getTodayISO(),
      visitHistory: [],
    };
    setPatients((prev) => [newPatient, ...prev]);
    appendAudit(actor, 'Patient Registry', `Registered ${newPatient.name} (${uhid})`);
    return newPatient;
  };

  // --- Appointments (supports both Public Portal & Staff Desk) ---
  const bookAppointment = (data, actor = 'Online Portal') => {
    let targetPatient = patients.find(
      (p) =>
        (data.uhid && p.uhid === data.uhid) ||
        (data.phone && p.phone.replace(/\D/g, '').slice(-10) === String(data.phone).replace(/\D/g, '').slice(-10))
    );

    if (!targetPatient) {
      targetPatient = registerPatient(
        {
          name: data.patientName,
          age: data.age || 32,
          gender: data.gender || 'Male',
          phone: data.phone,
          bloodGroup: data.bloodGroup || 'B+',
          address: data.address || 'NCR, India',
        },
        actor
      );
    }

    const matchedDoc = staff.find((s) => s.name === data.doctor && s.role === 'Doctor');
    const nextId = generateNextCode('APT', appointments, 'id', 3);
    const sameDayCount = appointments.filter((a) => a.date === (data.date || getTodayISO())).length;
    const token = `TKN-${String(sameDayCount + 1).padStart(2, '0')}`;

    const newAppt = {
      id: nextId,
      token,
      uhid: targetPatient.uhid,
      patientName: targetPatient.name,
      phone: targetPatient.phone,
      department: data.department || matchedDoc?.department || 'General Medicine',
      doctor: data.doctor || matchedDoc?.name || 'Dr. Rajeshwar Nair',
      date: data.date || getTodayISO(),
      timeSlot: data.timeSlot || '10:30 AM',
      type: data.type || 'OPD New',
      status: data.status || 'Scheduled',
      fee: matchedDoc?.fee || Number(data.fee) || 800,
      notes: data.notes || 'OPD Consultation',
    };

    setAppointments((prev) => [newAppt, ...prev]);
    appendAudit(actor, 'Appointments', `Booked ${newAppt.id} (${token}) for ${newAppt.patientName} with ${newAppt.doctor}`);
    return newAppt;
  };

  const updateAppointmentStatus = (id, status, actor = 'Front Desk') => {
    setAppointments((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status } : a))
    );
    appendAudit(actor, 'Appointments', `Updated ${id} status to ${status}`);
  };

  const rescheduleAppointment = (id, date, timeSlot, actor = 'Front Desk') => {
    setAppointments((prev) =>
      prev.map((a) => (a.id === id ? { ...a, date, timeSlot, status: 'Scheduled' } : a))
    );
    appendAudit(actor, 'Appointments', `Rescheduled ${id} to ${date} ${timeSlot}`);
  };

  // --- Doctor EMR Consultation Workbench ---
  const saveConsultationEMR = ({
    appointmentId,
    uhid,
    doctor,
    department,
    complaint,
    diagnosis,
    notes,
    prescribedItems = [],
    orderedTests = [],
    followUpDate,
  }) => {
    const patient = patients.find((p) => p.uhid === uhid);
    if (!patient) return null;

    const visitRecord = {
      id: `VST-${Date.now().toString().slice(-4)}`,
      date: getTodayISO(),
      type: 'OPD',
      doctor,
      department,
      complaint,
      diagnosis,
      notes: followUpDate ? `${notes} (Follow-up: ${followUpDate})` : notes,
    };

    setPatients((prev) =>
      prev.map((p) =>
        p.uhid === uhid
          ? { ...p, visitHistory: [visitRecord, ...(p.visitHistory || [])] }
          : p
      )
    );

    let createdRx = null;
    if (prescribedItems.length > 0) {
      const rxId = generateNextCode('RX', prescriptions, 'id', 3);
      createdRx = {
        id: rxId,
        uhid,
        patientName: patient.name,
        doctor,
        department,
        date: getTodayISO(),
        status: 'Pending',
        diagnosis,
        items: prescribedItems,
      };
      setPrescriptions((prev) => [createdRx, ...prev]);
    }

    const createdLabs = [];
    if (orderedTests.length > 0) {
      let runningOrders = [...labOrders];
      orderedTests.forEach((testCode) => {
        const test = labCatalog.find((t) => t.code === testCode);
        if (!test) return;
        const orderId = generateNextCode('LAB', runningOrders, 'id', 3);
        const order = {
          id: orderId,
          barcode: `SMP-${Math.floor(10000 + Math.random() * 89999)}`,
          uhid,
          patientName: patient.name,
          age: patient.age,
          gender: patient.gender,
          testCode: test.code,
          testName: test.name,
          category: test.category,
          doctor,
          priority: 'Routine',
          orderDate: getTodayISO(),
          status: 'Ordered',
          verifiedBy: '',
          price: test.price,
          results: {},
          remarks: '',
        };
        runningOrders = [order, ...runningOrders];
        createdLabs.push(order);
      });
      setLabOrders(runningOrders);
    }

    if (appointmentId) {
      setAppointments((prev) =>
        prev.map((a) => (a.id === appointmentId ? { ...a, status: 'Completed' } : a))
      );
    }

    appendAudit(doctor, 'Doctor EMR', `Completed consultation for ${patient.name} (${uhid}) — Dx: ${diagnosis}`);
    return { visitRecord, createdRx, createdLabs };
  };

  // --- IPD Wards & Beds ---
  const admitPatientToBed = (bedId, { uhid, doctor, diagnosis, advancePaid = 0 }, actor = 'Admissions') => {
    const patient = patients.find((p) => p.uhid === uhid);
    if (!patient) return null;

    setBeds((prev) =>
      prev.map((b) =>
        b.id === bedId
          ? {
              ...b,
              status: 'Occupied',
              uhid: patient.uhid,
              patientName: patient.name,
              doctor,
              admitDate: getTodayISO(),
              diagnosis,
              advancePaid: Number(advancePaid) || 0,
            }
          : b
      )
    );

    const visitRecord = {
      id: `VST-${Date.now().toString().slice(-4)}`,
      date: getTodayISO(),
      type: 'IPD',
      doctor,
      department: beds.find((b) => b.id === bedId)?.ward || 'IPD Ward',
      complaint: diagnosis,
      diagnosis: `${diagnosis} (Admitted to ${bedId})`,
      notes: `Advance deposit collected: ₹${advancePaid || 0}`,
    };

    setPatients((prev) =>
      prev.map((p) =>
        p.uhid === uhid ? { ...p, visitHistory: [visitRecord, ...(p.visitHistory || [])] } : p
      )
    );

    appendAudit(actor, 'IPD Wards', `Admitted ${patient.name} (${uhid}) to Bed ${bedId}`);
    return true;
  };

  const dischargePatientFromBed = (bedId, { summaryNotes = '', paymentMode = 'UPI', generateInvoice = true }, actor = 'IPD Desk') => {
    const bed = beds.find((b) => b.id === bedId);
    if (!bed || bed.status !== 'Occupied') return null;

    const patient = patients.find((p) => p.uhid === bed.uhid);
    const days = getDaysStayed(bed.admitDate);
    const bedTotal = days * bed.tariff;
    const doctorVisitTotal = days * 1000;
    const nursingFee = days * 450;

    let createdInvoice = null;
    if (generateInvoice) {
      const invId = generateNextCode('INV', invoices, 'id', 4);
      const items = [
        { description: `${bed.ward} (${bed.id}) Bed Charges — ${days} Day(s)`, category: 'IPD', qty: days, rate: bed.tariff },
        { description: `Consultant Visit Charges (${bed.doctor})`, category: 'IPD', qty: days, rate: 1000 },
        { description: 'IPD Nursing & Monitoring Care', category: 'IPD', qty: days, rate: 450 },
      ];
      const subTotal = bedTotal + doctorVisitTotal + nursingFee;
      const gstAmount = Math.round(subTotal * 0.05);
      const grandTotal = subTotal + gstAmount;
      const paid = Math.min(grandTotal, Number(bed.advancePaid) || 0);
      const status = paid >= grandTotal ? 'Paid' : paid > 0 ? 'Partial' : 'Pending';

      createdInvoice = {
        id: invId,
        date: getTodayISO(),
        uhid: bed.uhid,
        patientName: bed.patientName,
        phone: patient?.phone || '',
        category: 'IPD Discharge',
        paymentMode,
        status,
        gstPercent: 5,
        discount: 0,
        paidAmount: paid,
        items,
      };
      setInvoices((prev) => [createdInvoice, ...prev]);
    }

    const dischargeSummary = {
      uhid: bed.uhid,
      patientName: bed.patientName,
      age: patient?.age,
      gender: patient?.gender,
      bedId: bed.id,
      ward: bed.ward,
      doctor: bed.doctor,
      admitDate: bed.admitDate,
      dischargeDate: getTodayISO(),
      daysStayed: days,
      diagnosis: bed.diagnosis,
      summaryNotes: summaryNotes || 'Patient stabilized clinically and discharged with oral medications and follow-up advice.',
      invoice: createdInvoice,
    };

    setBeds((prev) =>
      prev.map((b) =>
        b.id === bedId
          ? { ...b, status: 'Cleaning', uhid: null, patientName: '', doctor: '', admitDate: '', diagnosis: '', advancePaid: 0 }
          : b
      )
    );

    appendAudit(actor, 'IPD Discharge', `Discharged ${bed.patientName} from ${bedId} after ${days} day(s)`);
    return dischargeSummary;
  };

  const transferBed = (fromBedId, toBedId, actor = 'Nursing Station') => {
    const source = beds.find((b) => b.id === fromBedId);
    const target = beds.find((b) => b.id === toBedId);
    if (!source || !target || target.status !== 'Available') return false;

    setBeds((prev) =>
      prev.map((b) => {
        if (b.id === toBedId) {
          return {
            ...b,
            status: 'Occupied',
            uhid: source.uhid,
            patientName: source.patientName,
            doctor: source.doctor,
            admitDate: source.admitDate,
            diagnosis: source.diagnosis,
            advancePaid: source.advancePaid,
          };
        }
        if (b.id === fromBedId) {
          return { ...b, status: 'Cleaning', uhid: null, patientName: '', doctor: '', admitDate: '', diagnosis: '', advancePaid: 0 };
        }
        return b;
      })
    );
    appendAudit(actor, 'IPD Transfer', `Transferred ${source.patientName} from ${fromBedId} to ${toBedId}`);
    return true;
  };

  const setBedStatus = (bedId, status, actor = 'Housekeeping') => {
    setBeds((prev) => prev.map((b) => (b.id === bedId ? { ...b, status } : b)));
    appendAudit(actor, 'IPD Beds', `Marked bed ${bedId} as ${status}`);
  };

  // --- Lab & Diagnostics ---
  const createLabOrder = ({ uhid, testCodes = [], doctor, priority = 'Routine' }, actor = 'Lab Desk') => {
    const patient = patients.find((p) => p.uhid === uhid);
    if (!patient || testCodes.length === 0) return [];

    let running = [...labOrders];
    const created = [];
    testCodes.forEach((code) => {
      const test = labCatalog.find((t) => t.code === code);
      if (!test) return;
      const id = generateNextCode('LAB', running, 'id', 3);
      const order = {
        id,
        barcode: `SMP-${Math.floor(10000 + Math.random() * 89999)}`,
        uhid: patient.uhid,
        patientName: patient.name,
        age: patient.age,
        gender: patient.gender,
        testCode: test.code,
        testName: test.name,
        category: test.category,
        doctor: doctor || 'Dr. Rajeshwar Nair',
        priority,
        orderDate: getTodayISO(),
        status: 'Ordered',
        verifiedBy: '',
        price: test.price,
        results: {},
        remarks: '',
      };
      running = [order, ...running];
      created.push(order);
    });
    setLabOrders(running);
    appendAudit(actor, 'Pathology Lab', `Created ${created.length} lab order(s) for ${patient.name}`);
    return created;
  };

  const updateLabOrderStatus = (id, status, actor = 'Lab Tech') => {
    setLabOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
    appendAudit(actor, 'Pathology Lab', `Order ${id} moved to ${status}`);
  };

  const submitLabResults = (id, results, remarks, verifiedBy) => {
    setLabOrders((prev) =>
      prev.map((o) =>
        o.id === id
          ? { ...o, results, remarks, verifiedBy: verifiedBy || 'Prashant Kulkarni (MLT)', status: 'Completed' }
          : o
      )
    );
    appendAudit(verifiedBy || 'Lab Tech', 'Pathology Lab', `Published verified report for ${id}`);
  };

  const addCatalogTest = (testData) => {
    setLabCatalog((prev) => [testData, ...prev]);
    appendAudit('Lab Admin', 'Lab Catalog', `Added test ${testData.code} (${testData.name})`);
  };

  // --- Pharmacy ---
  const addMedicine = (medData, actor = 'Pharmacist') => {
    const id = generateNextCode('MED', medicines, 'id', 3).replace(/-\d{4}-/, '-');
    const newMed = {
      ...medData,
      id: medData.id || `MED-${medicines.length + 101}`,
      stock: Number(medData.stock) || 0,
      reorderLevel: Number(medData.reorderLevel) || 20,
      mrp: Number(medData.mrp) || 0,
      gstPercent: Number(medData.gstPercent) || 12,
    };
    setMedicines((prev) => [newMed, ...prev]);
    appendAudit(actor, 'Pharmacy', `Added inventory item ${newMed.name} (Batch ${newMed.batchNo})`);
    return newMed;
  };

  const updateMedicine = (id, updates, actor = 'Pharmacist') => {
    setMedicines((prev) => prev.map((m) => (m.id === id ? { ...m, ...updates } : m)));
    appendAudit(actor, 'Pharmacy', `Updated stock/details for ${id}`);
  };

  const dispensePharmacyOrder = ({ uhid, patientName, phone, cartItems, discount = 0, paymentMode = 'UPI', prescriptionId }, actor = 'Pharmacist') => {
    if (!cartItems || cartItems.length === 0) return null;

    // Deduct stock
    setMedicines((prev) =>
      prev.map((med) => {
        const line = cartItems.find((c) => c.medicineId === med.id);
        if (!line) return med;
        return { ...med, stock: Math.max(0, med.stock - Number(line.qty)) };
      })
    );

    if (prescriptionId) {
      setPrescriptions((prev) =>
        prev.map((rx) => (rx.id === prescriptionId ? { ...rx, status: 'Dispensed' } : rx))
      );
    }

    const items = cartItems.map((c) => ({
      description: `${c.name} (Batch: ${c.batchNo || 'STD'})`,
      category: 'Pharmacy',
      qty: Number(c.qty),
      rate: Number(c.mrp),
    }));

    const subTotal = items.reduce((sum, i) => sum + i.qty * i.rate, 0);
    const gstPercent = 12;
    const netBeforeTax = Math.max(0, subTotal - Number(discount || 0));
    const gstAmount = Math.round(netBeforeTax * (gstPercent / 100));
    const grandTotal = netBeforeTax + gstAmount;

    const invId = generateNextCode('INV', invoices, 'id', 4);
    const newInvoice = {
      id: invId,
      date: getTodayISO(),
      uhid: uhid || 'WALKIN',
      patientName: patientName || 'Walk-in Customer',
      phone: phone || '',
      category: 'Pharmacy POS',
      paymentMode,
      status: 'Paid',
      gstPercent,
      discount: Number(discount) || 0,
      paidAmount: grandTotal,
      items,
    };

    setInvoices((prev) => [newInvoice, ...prev]);
    appendAudit(actor, 'Pharmacy POS', `Dispensed ${cartItems.length} item(s) — Generated ${invId} (₹${grandTotal})`);
    return newInvoice;
  };

  // --- Billing ---
  const createInvoice = (invData, actor = 'Billing Desk') => {
    const id = generateNextCode('INV', invoices, 'id', 4);
    const subTotal = invData.items.reduce((sum, item) => sum + Number(item.qty) * Number(item.rate), 0);
    const discount = Number(invData.discount) || 0;
    const gstPercent = Number(invData.gstPercent ?? 5);
    const taxable = Math.max(0, subTotal - discount);
    const grandTotal = Math.round(taxable + (taxable * gstPercent) / 100);
    const paidAmount = Number(invData.paidAmount ?? grandTotal);
    const status = paidAmount >= grandTotal ? 'Paid' : paidAmount > 0 ? 'Partial' : 'Pending';

    const newInv = {
      id,
      date: invData.date || getTodayISO(),
      uhid: invData.uhid || 'WALKIN',
      patientName: invData.patientName,
      phone: invData.phone || '',
      category: invData.category || 'Hospital Services',
      paymentMode: invData.paymentMode || 'UPI',
      status,
      gstPercent,
      discount,
      paidAmount,
      items: invData.items,
    };
    setInvoices((prev) => [newInv, ...prev]);
    appendAudit(actor, 'Billing', `Created invoice ${id} for ${newInv.patientName} (₹${grandTotal})`);
    return newInv;
  };

  const recordInvoicePayment = (invoiceId, additionalAmount, paymentMode, actor = 'Billing Desk') => {
    setInvoices((prev) =>
      prev.map((inv) => {
        if (inv.id !== invoiceId) return inv;
        const subTotal = inv.items.reduce((s, i) => s + Number(i.qty) * Number(i.rate), 0);
        const taxable = Math.max(0, subTotal - (inv.discount || 0));
        const grandTotal = Math.round(taxable + (taxable * (inv.gstPercent || 0)) / 100);
        const newPaid = Math.min(grandTotal, Number(inv.paidAmount || 0) + Number(additionalAmount || 0));
        const status = newPaid >= grandTotal ? 'Paid' : newPaid > 0 ? 'Partial' : 'Pending';
        return { ...inv, paidAmount: newPaid, paymentMode: paymentMode || inv.paymentMode, status };
      })
    );
    appendAudit(actor, 'Billing', `Recorded ₹${additionalAmount} payment against ${invoiceId} via ${paymentMode}`);
  };

  // --- Staff & HR ---
  const addStaff = (staffData, actor = 'HR Admin') => {
    const nextNum = 1001 + staff.length;
    const newStaff = {
      ...staffData,
      id: staffData.id || `EMP-${nextNum}`,
      fee: Number(staffData.fee) || 0,
      salary: Number(staffData.salary) || 45000,
      status: staffData.status || 'On Duty',
      shift: staffData.shift || 'Morning',
    };
    setStaff((prev) => [newStaff, ...prev]);
    appendAudit(actor, 'Staff & HR', `Onboarded ${newStaff.name} (${newStaff.role})`);
    return newStaff;
  };

  const updateStaff = (id, updates, actor = 'HR Admin') => {
    setStaff((prev) => prev.map((s) => (s.id === id ? { ...s, ...updates } : s)));
    appendAudit(actor, 'Staff & HR', `Updated staff profile ${id}`);
  };

  const toggleStaffDuty = (id, actor = 'HR Admin') => {
    setStaff((prev) =>
      prev.map((s) =>
        s.id === id ? { ...s, status: s.status === 'On Duty' ? 'On Leave' : 'On Duty' } : s
      )
    );
    appendAudit(actor, 'Staff Roster', `Toggled duty status for ${id}`);
  };

  // --- Nursing & Vitals ---
  const addNursingVitals = (vitalsData, actor = 'Nursing Station') => {
    const now = new Date();
    const entry = {
      id: `VIT-${Date.now().toString().slice(-4)}`,
      recordedAt: `${getTodayISO()} ${now.toTimeString().slice(0, 5)}`,
      ...vitalsData,
      bpSys: Number(vitalsData.bpSys),
      bpDia: Number(vitalsData.bpDia),
      pulse: Number(vitalsData.pulse),
      temp: Number(vitalsData.temp),
      spo2: Number(vitalsData.spo2),
      rr: Number(vitalsData.rr) || 18,
      sugar: Number(vitalsData.sugar) || 110,
      pain: Number(vitalsData.pain) || 0,
      nurse: actor,
    };
    setNursingVitals((prev) => [entry, ...prev]);
    appendAudit(actor, 'Nursing Vitals', `Charted vitals for ${vitalsData.patientName} (${vitalsData.bedId})`);
    return entry;
  };

  const toggleMarTask = (taskId, actor = 'Nurse') => {
    const now = new Date();
    const stamp = `${getTodayISO()} ${now.toTimeString().slice(0, 5)}`;
    setMarTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? {
              ...t,
              status: t.status === 'Given' ? 'Due' : 'Given',
              lastGivenAt: t.status === 'Due' ? stamp : t.lastGivenAt,
              givenBy: t.status === 'Due' ? actor : t.givenBy,
            }
          : t
      )
    );
    appendAudit(actor, 'Nursing MAR', `Updated medication task ${taskId}`);
  };

  // --- Emergency, Ambulance & Blood Bank ---
  const addEmergencyCase = (caseData, actor = 'ER Triage') => {
    const id = generateNextCode('ER', emergencyCases, 'id', 3);
    const newCase = {
      id,
      arrivalTime: new Date().toISOString(),
      status: 'Under Stabilization',
      ...caseData,
    };
    setEmergencyCases((prev) => [newCase, ...prev]);
    appendAudit(actor, 'Emergency & Trauma', `Logged ER case ${id} (${caseData.patientName}) [${caseData.triageLevel}]`);
    return newCase;
  };

  const updateEmergencyStatus = (id, status, actor = 'ER Desk') => {
    setEmergencyCases((prev) => prev.map((e) => (e.id === id ? { ...e, status } : e)));
    appendAudit(actor, 'Emergency & Trauma', `Updated ER case ${id} to ${status}`);
  };

  const updateAmbulance = (id, updates, actor = 'Ambulance Desk') => {
    setAmbulances((prev) => prev.map((a) => (a.id === id ? { ...a, ...updates } : a)));
    appendAudit(actor, 'Ambulance Fleet', `Updated ${id} -> ${updates.status || 'Dispatched'}`);
  };

  const updateBloodBankUnits = (group, component, delta, actor = 'Blood Bank') => {
    setBloodBank((prev) =>
      prev.map((row) =>
        row.group === group
          ? {
              ...row,
              [component]: Math.max(0, Number(row[component] || 0) + Number(delta)),
              lastUpdated: `${getTodayISO()} ${new Date().toTimeString().slice(0, 5)}`,
            }
          : row
      )
    );
    appendAudit(actor, 'Blood Bank', `${delta > 0 ? 'Added' : 'Issued'} ${Math.abs(delta)} unit(s) of ${group} (${component})`);
  };

  const updateHospitalSettings = (nextSettings, actor = 'Super Admin') => {
    setSettings((prev) => ({ ...prev, ...nextSettings }));
    appendAudit(actor, 'System Settings', 'Updated hospital profile & tax settings');
  };

  const resetAllDemoData = () => {
    storageService.clearAllHMS();
    setSettings(INITIAL_HOSPITAL_SETTINGS);
    setPatients(INITIAL_PATIENTS);
    setAppointments(INITIAL_APPOINTMENTS);
    setStaff(INITIAL_STAFF);
    setBeds(INITIAL_BEDS);
    setLabCatalog(INITIAL_LAB_CATALOG);
    setLabOrders(INITIAL_LAB_ORDERS);
    setMedicines(INITIAL_MEDICINES);
    setPrescriptions(INITIAL_PRESCRIPTIONS);
    setInvoices(INITIAL_INVOICES);
    setEmergencyCases(INITIAL_EMERGENCY_CASES);
    setAmbulances(INITIAL_AMBULANCES);
    setBloodBank(INITIAL_BLOOD_BANK);
    setNursingVitals(INITIAL_NURSING_VITALS);
    setMarTasks(INITIAL_MAR_TASKS);
    setAuditLogs(INITIAL_AUDIT_LOGS);
  };

  // Live Operational Alerts (used across Topbar Notification Bell & Executive Dashboard)
  const alerts = useMemo(() => {
    const items = [];
    const today = new Date();

    medicines.forEach((m) => {
      const daysToExpiry = getDaysBetween(m.expiryDate, today);
      if (daysToExpiry < 0) {
        items.push({ id: `exp-${m.id}`, severity: 'critical', category: 'Pharmacy Expired', title: `${m.name} Expired`, detail: `Batch ${m.batchNo} expired on ${m.expiryDate}`, link: '/dashboard/pharmacy' });
      } else if (daysToExpiry <= 30) {
        items.push({ id: `soon-${m.id}`, severity: 'warning', category: 'Expiring Soon', title: `${m.name} expires in ${daysToExpiry}d`, detail: `Batch ${m.batchNo} (${m.stock} left)`, link: '/dashboard/pharmacy' });
      }
      if (m.stock <= m.reorderLevel) {
        items.push({ id: `low-${m.id}`, severity: 'warning', category: 'Low Stock', title: `${m.name} Low Stock`, detail: `Only ${m.stock} units left (Reorder level: ${m.reorderLevel})`, link: '/dashboard/pharmacy' });
      }
    });

    labOrders.forEach((order) => {
      if (order.status !== 'Completed' && order.priority === 'STAT') {
        items.push({ id: `stat-${order.id}`, severity: 'critical', category: 'STAT Lab Order', title: `${order.testName} Pending`, detail: `${order.patientName} (${order.id}) — ${order.status}`, link: '/dashboard/lab' });
      }
      if (order.status === 'Completed') {
        const testMeta = labCatalog.find((t) => t.code === order.testCode);
        const hasCritical = testMeta?.parameters?.some((param) => {
          const flag = evaluateLabFlag(order.results?.[param.key], param.min, param.max);
          return flag === 'Critical' || flag === 'High' || flag === 'Low';
        });
        if (hasCritical && order.priority === 'STAT') {
          items.push({ id: `abn-${order.id}`, severity: 'critical', category: 'Abnormal Lab Result', title: `Abnormal ${order.testName}`, detail: `${order.patientName} (${order.uhid}) requires physician review`, link: '/dashboard/lab' });
        }
      }
    });

    const icuBeds = beds.filter((b) => b.ward === 'ICU');
    const icuAvail = icuBeds.filter((b) => b.status === 'Available').length;
    if (icuBeds.length > 0 && icuAvail <= 2) {
      items.push({ id: 'icu-cap', severity: 'info', category: 'ICU Capacity', title: `Only ${icuAvail} ICU Beds Available`, detail: `${icuBeds.length - icuAvail} of ${icuBeds.length} ICU beds occupied or cleaning`, link: '/dashboard/wards' });
    }

    return items;
  }, [medicines, labOrders, labCatalog, beds]);

  return (
    <HospitalContext.Provider
      value={{
        settings,
        patients,
        appointments,
        staff,
        beds,
        labCatalog,
        labOrders,
        medicines,
        prescriptions,
        invoices,
        emergencyCases,
        ambulances,
        bloodBank,
        nursingVitals,
        marTasks,
        auditLogs,
        alerts,
        registerPatient,
        bookAppointment,
        updateAppointmentStatus,
        rescheduleAppointment,
        saveConsultationEMR,
        admitPatientToBed,
        dischargePatientFromBed,
        transferBed,
        setBedStatus,
        createLabOrder,
        updateLabOrderStatus,
        submitLabResults,
        addCatalogTest,
        addMedicine,
        updateMedicine,
        dispensePharmacyOrder,
        createInvoice,
        recordInvoicePayment,
        addStaff,
        updateStaff,
        toggleStaffDuty,
        addNursingVitals,
        toggleMarTask,
        addEmergencyCase,
        updateEmergencyStatus,
        updateAmbulance,
        updateBloodBankUnits,
        updateHospitalSettings,
        resetAllDemoData,
      }}
    >
      {children}
    </HospitalContext.Provider>
  );
}

export function useHospital() {
  const ctx = useContext(HospitalContext);
  if (!ctx) {
    throw new Error('useHospital must be used inside HospitalProvider');
  }
  return ctx;
}
