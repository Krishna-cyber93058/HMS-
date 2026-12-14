import React, { createContext, useContext, useState } from 'react';
import { storageService, STORAGE_KEYS } from '../services/storageService';

export const DEMO_ACCOUNTS = [
  {
    id: 'EMP-1009',
    name: 'Rajeev Sharma',
    role: 'Super Admin',
    email: 'admin@arogyacare.in',
    password: 'admin123',
    department: 'Administration',
    avatarInitials: 'RS',
    modulesLabel: 'Full Access (All Modules, Analytics, Staff, Billing & Settings)',
    allowedModules: [
      'overview',
      'appointments',
      'emr',
      'patients',
      'wards',
      'nursing',
      'lab',
      'pharmacy',
      'emergency',
      'billing',
      'staff',
      'settings',
    ],
  },
  {
    id: 'EMP-1001',
    name: 'Dr. Arvind Deshmukh',
    role: 'Doctor',
    email: 'doctor@arogyacare.in',
    password: 'doc123',
    department: 'Cardiology',
    avatarInitials: 'AD',
    modulesLabel: 'Dashboard, OPD Queue, Doctor EMR, Prescriptions, Patients, Lab Results',
    allowedModules: ['overview', 'appointments', 'emr', 'patients', 'wards', 'nursing', 'lab'],
  },
  {
    id: 'EMP-1010',
    name: 'Neha Bansal',
    role: 'Receptionist',
    email: 'reception@arogyacare.in',
    password: 'rec123',
    department: 'Front Office & Billing',
    avatarInitials: 'NB',
    modulesLabel: 'Patient Registration, Appointments, IPD Admission, Billing & ER Desk',
    allowedModules: ['overview', 'appointments', 'patients', 'wards', 'billing', 'emergency'],
  },
  {
    id: 'EMP-1012',
    name: 'Prashant Kulkarni',
    role: 'Lab Technician',
    email: 'lab@arogyacare.in',
    password: 'lab123',
    department: 'Pathology Lab',
    avatarInitials: 'PK',
    modulesLabel: 'Lab Test Queue, Sample Collection, Result Entry & Report Print',
    allowedModules: ['overview', 'lab', 'patients'],
  },
  {
    id: 'EMP-1014',
    name: 'Sanjay Joshi',
    role: 'Pharmacist',
    email: 'pharmacy@arogyacare.in',
    password: 'pharma123',
    department: 'Pharmacy',
    avatarInitials: 'SJ',
    modulesLabel: 'Medicine Inventory, Expiry Alerts, Rx Dispensing & Pharmacy POS',
    allowedModules: ['overview', 'pharmacy', 'patients'],
  },
  {
    id: 'EMP-1016',
    name: 'Sr. Sunita Mathew',
    role: 'Nurse',
    email: 'nurse@arogyacare.in',
    password: 'nurse123',
    department: 'ICU & Critical Care',
    avatarInitials: 'SM',
    modulesLabel: 'IPD Ward & Bed Map, Vitals Charting, MAR, Emergency & Roster',
    allowedModules: ['overview', 'wards', 'nursing', 'emergency', 'staff'],
  },
];

export const DEMO_PATIENT_ACCOUNTS = [
  {
    uhid: 'UHID-2026-0001',
    name: 'Ramesh Chandra Gupta',
    phone: '+91-98101-45210',
    tag: 'Cardiac ICU • Lab Reports • Vitals • IPD Bill',
  },
  {
    uhid: 'UHID-2026-0003',
    name: 'Arjun Singhania',
    phone: '+91-99100-78234',
    tag: 'Dengue IPD • CBC & NS1 Reports • Vitals',
  },
  {
    uhid: 'UHID-2026-0007',
    name: 'Harishankar Mishra',
    phone: '+91-98114-90321',
    tag: 'OPD Diabetes • HbA1c Report • Rx • Paid Invoice',
  },
  {
    uhid: 'UHID-2026-0002',
    name: 'Sunita Devi Sharma',
    phone: '+91-98734-11290',
    tag: 'Ortho OPD TKN-01 • Prescription • Invoice',
  },
];

const normalizeDigits = (val) => String(val || '').replace(/\D/g, '').slice(-10);
const getInitials = (name) =>
  String(name || 'PT')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0].toUpperCase())
    .join('');

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => storageService.get(STORAGE_KEYS.AUTH_USER, null));

  const login = (email, password) => {
    const normalizedEmail = String(email || '').trim().toLowerCase();
    const account = DEMO_ACCOUNTS.find(
      (acc) => acc.email.toLowerCase() === normalizedEmail && acc.password === password
    );

    if (!account) {
      return { success: false, error: 'Invalid clinical email or password. Use a demo credential below.' };
    }

    const sessionUser = {
      id: account.id,
      name: account.name,
      role: account.role,
      email: account.email,
      department: account.department,
      avatarInitials: account.avatarInitials,
      allowedModules: account.allowedModules,
      loggedInAt: new Date().toISOString(),
    };

    storageService.set(STORAGE_KEYS.AUTH_USER, sessionUser);
    setUser(sessionUser);
    return { success: true, user: sessionUser };
  };

  const patientLogin = (uhidOrPhone, mobileOrPass, patientsList = []) => {
    const idQuery = String(uhidOrPhone || '').trim().toLowerCase();
    const idDigits = normalizeDigits(uhidOrPhone);
    const passDigits = normalizeDigits(mobileOrPass);
    const rawPass = String(mobileOrPass || '').trim();

    const matchedPatient = patientsList.find((p) => {
      const pUhid = String(p.uhid || '').toLowerCase();
      const pDigits = normalizeDigits(p.phone);
      const idMatches = pUhid === idQuery || (idDigits.length === 10 && pDigits === idDigits);
      const passMatches =
        (passDigits.length === 10 && pDigits === passDigits) ||
        rawPass === 'patient123';
      return idMatches && passMatches;
    });

    if (!matchedPatient) {
      return {
        success: false,
        error: 'UHID / Mobile combination not found. Check your UHID (e.g., UHID-2026-0001) and 10-digit registered mobile number.',
      };
    }

    const sessionUser = {
      id: matchedPatient.uhid,
      uhid: matchedPatient.uhid,
      name: matchedPatient.name,
      role: 'Patient',
      phone: matchedPatient.phone,
      department: 'Patient Health Portal',
      avatarInitials: getInitials(matchedPatient.name),
      allowedModules: ['patient-portal'],
      loggedInAt: new Date().toISOString(),
    };

    storageService.set(STORAGE_KEYS.AUTH_USER, sessionUser);
    setUser(sessionUser);
    return { success: true, user: sessionUser };
  };

  const demoLogin = (role) => {
    const account = DEMO_ACCOUNTS.find((acc) => acc.role === role);
    if (!account) return { success: false };
    return login(account.email, account.password);
  };

  const logout = () => {
    storageService.remove(STORAGE_KEYS.AUTH_USER);
    setUser(null);
  };

  const hasAccess = (moduleKey) => {
    if (!user) return false;
    if (user.role === 'Super Admin') return moduleKey !== 'patient-portal';
    return Array.isArray(user.allowedModules) && user.allowedModules.includes(moduleKey);
  };

  return (
    <AuthContext.Provider
      value={{ user, isAuthenticated: !!user, login, patientLogin, demoLogin, logout, hasAccess }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
