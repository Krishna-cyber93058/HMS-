/**
 * Formatting & Clinical Utility Helpers
 * Currency: INR (₹) using Indian numbering system (Lakhs / Crores)
 * Timezone: IST (Asia/Kolkata)
 */

export const getTodayISO = () => {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  const local = new Date(now.getTime() - offset * 60000);
  return local.toISOString().split('T')[0];
};

export const formatINR = (amount = 0) => {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: num % 1 === 0 ? 0 : 2,
  }).format(num);
};

export const formatDateIN = (dateStr) => {
  if (!dateStr) return '—';
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

export const formatDateTimeIN = (dateStr) => {
  if (!dateStr) return '—';
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
};

export const getDaysBetween = (dateA, dateB = new Date()) => {
  const a = new Date(dateA);
  const b = new Date(dateB);
  if (Number.isNaN(a.getTime()) || Number.isNaN(b.getTime())) return 0;
  const diff = a.getTime() - b.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
};

export const getDaysStayed = (admitDate) => {
  if (!admitDate) return 1;
  const diff = Math.abs(getDaysBetween(new Date(), admitDate));
  return Math.max(1, diff);
};

/**
 * Evaluate lab parameter value against min/max reference range.
 * Returns 'Normal' | 'High' | 'Low' | 'Critical' | 'Qualitative'
 */
export const evaluateLabFlag = (observedValue, min, max) => {
  if (observedValue === '' || observedValue === null || observedValue === undefined) {
    return 'Pending';
  }
  if (min === null || max === null || min === undefined || max === undefined) {
    const lower = String(observedValue).toLowerCase();
    if (lower.includes('positive') || lower.includes('reactive') || lower.includes('abnormal')) {
      return 'High';
    }
    return 'Normal';
  }
  const num = Number(observedValue);
  if (Number.isNaN(num)) return 'Normal';
  if (num > max * 1.25 || num < min * 0.7) return 'Critical';
  if (num > max) return 'High';
  if (num < min) return 'Low';
  return 'Normal';
};

/**
 * Convert INR integer to Indian Rupees words for GST Invoices
 */
export const numberToIndianWords = (num) => {
  const n = Math.round(Number(num) || 0);
  if (n === 0) return 'Rupees Zero Only';

  const ones = [
    '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
    'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen',
  ];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seven', 'Eighty', 'Ninety'];
  tens[7] = 'Seventy';

  const twoDigits = (val) => {
    if (val < 20) return ones[val];
    return `${tens[Math.floor(val / 10)]}${val % 10 ? ' ' + ones[val % 10] : ''}`.trim();
  };

  const threeDigits = (val) => {
    const h = Math.floor(val / 100);
    const rem = val % 100;
    return `${h ? ones[h] + ' Hundred' : ''}${h && rem ? ' ' : ''}${rem ? twoDigits(rem) : ''}`.trim();
  };

  const crore = Math.floor(n / 10000000);
  const lakh = Math.floor((n % 10000000) / 100000);
  const thousand = Math.floor((n % 100000) / 1000);
  const rest = n % 1000;

  const parts = [];
  if (crore) parts.push(`${twoDigits(crore)} Crore`);
  if (lakh) parts.push(`${twoDigits(lakh)} Lakh`);
  if (thousand) parts.push(`${twoDigits(thousand)} Thousand`);
  if (rest) parts.push(threeDigits(rest));

  return `Rupees ${parts.join(' ')} Only`;
};

export const generateNextCode = (prefix, existingList, field = 'id', pad = 4) => {
  const year = new Date().getFullYear();
  let maxNum = 0;
  existingList.forEach((item) => {
    const val = String(item[field] || '');
    const match = val.match(/(\d+)$/);
    if (match) {
      const parsed = parseInt(match[1], 10);
      if (parsed > maxNum) maxNum = parsed;
    }
  });
  return `${prefix}-${year}-${String(maxNum + 1).padStart(pad, '0')}`;
};
