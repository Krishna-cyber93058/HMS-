/**
 * Backend-Ready LocalStorage Persistence Service
 * Abstracts storage I/O so future .NET Core / Node.js REST APIs can swap in seamlessly.
 */

const STORAGE_PREFIX = 'arogyacare_hms_v1_';

export const STORAGE_KEYS = {
  AUTH_USER: `${STORAGE_PREFIX}auth_user`,
  PATIENTS: `${STORAGE_PREFIX}patients`,
  APPOINTMENTS: `${STORAGE_PREFIX}appointments`,
  STAFF: `${STORAGE_PREFIX}staff`,
  BEDS: `${STORAGE_PREFIX}beds`,
  LAB_CATALOG: `${STORAGE_PREFIX}lab_catalog`,
  LAB_ORDERS: `${STORAGE_PREFIX}lab_orders`,
  MEDICINES: `${STORAGE_PREFIX}medicines`,
  PRESCRIPTIONS: `${STORAGE_PREFIX}prescriptions`,
  INVOICES: `${STORAGE_PREFIX}invoices`,
  EMERGENCY_CASES: `${STORAGE_PREFIX}emergency_cases`,
  AMBULANCES: `${STORAGE_PREFIX}ambulances`,
  BLOOD_BANK: `${STORAGE_PREFIX}blood_bank`,
  NURSING_VITALS: `${STORAGE_PREFIX}nursing_vitals`,
  MAR_TASKS: `${STORAGE_PREFIX}mar_tasks`,
  AUDIT_LOGS: `${STORAGE_PREFIX}audit_logs`,
  HOSPITAL_SETTINGS: `${STORAGE_PREFIX}settings`,
};

export const storageService = {
  get(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch (err) {
      console.error(`Error reading ${key} from localStorage:`, err);
      return fallback;
    }
  },

  set(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (err) {
      console.error(`Error writing ${key} to localStorage:`, err);
      return false;
    }
  },

  remove(key) {
    try {
      window.localStorage.removeItem(key);
    } catch (err) {
      console.error(`Error removing ${key} from localStorage:`, err);
    }
  },

  clearAllHMS() {
    Object.values(STORAGE_KEYS).forEach((key) => {
      window.localStorage.removeItem(key);
    });
  },
};
