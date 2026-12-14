import React from 'react';
import { Printer } from 'lucide-react';
import { Button } from '../common/Button';
import { formatDateIN, formatINR, numberToIndianWords } from '../../utils/formatters';
import { useHospital } from '../../context/HospitalContext';

export function PrintableInvoice({ invoice, onClose }) {
  const { settings } = useHospital();
  if (!invoice) return null;

  const subTotal = invoice.items.reduce((sum, i) => sum + Number(i.qty) * Number(i.rate), 0);
  const discount = Number(invoice.discount || 0);
  const taxable = Math.max(0, subTotal - discount);
  const gstPercent = Number(invoice.gstPercent ?? 5);
  const gstTotal = Math.round(taxable * (gstPercent / 100));
  const cgst = (gstTotal / 2).toFixed(2);
  const sgst = (gstTotal / 2).toFixed(2);
  const grandTotal = taxable + gstTotal;
  const paid = Number(invoice.paidAmount || 0);
  const balance = Math.max(0, grandTotal - paid);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3 no-print">
        <span className="text-xs font-medium text-[#64748B]">
          Preview formatted for A4 GST Hospital Tax Invoice
        </span>
        <div className="flex items-center gap-2">
          <Button variant="primary" size="sm" onClick={() => window.print()}>
            <Printer className="h-4 w-4" />
            Print / Save PDF
          </Button>
          {onClose && (
            <Button variant="outline" size="sm" onClick={onClose}>
              Close
            </Button>
          )}
        </div>
      </div>

      <div className="print-area rounded-xl border border-[#E2E8F0] bg-white p-6 text-[#1E293B]">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-[#0F766E] pb-4">
          <div>
            <h2 className="text-xl font-extrabold text-[#0F172A]">{settings.name}</h2>
            <p className="text-xs font-semibold text-[#0F766E]">{settings.tagline}</p>
            <p className="mt-1 text-xs text-[#64748B]">{settings.address}</p>
            <p className="text-xs text-[#64748B]">
              Phone: {settings.phone} | Emergency: {settings.emergencyHelpline}
            </p>
            <p className="mt-1 font-mono-id text-[11px] font-semibold text-[#0F172A]">
              GSTIN: {settings.gstin} &nbsp;|&nbsp; Reg No: {settings.registrationNo}
            </p>
          </div>
          <div className="text-right">
            <div className="inline-block rounded-lg bg-[#0F172A] px-3 py-1 text-xs font-bold uppercase tracking-wider text-white">
              Tax Invoice
            </div>
            <p className="mt-2 font-mono-id text-sm font-bold text-[#0F172A]">{invoice.id}</p>
            <p className="text-xs text-[#64748B]">Date: {formatDateIN(invoice.date)}</p>
            <p className="mt-1 text-xs font-semibold text-[#0F766E]">Status: {invoice.status}</p>
          </div>
        </div>

        {/* Patient & Payment Meta */}
        <div className="mt-4 grid grid-cols-1 gap-4 rounded-xl bg-[#F8FAFC] p-3.5 text-xs sm:grid-cols-2">
          <div className="space-y-1">
            <p className="font-bold uppercase tracking-wider text-[#64748B]">Billed To Patient</p>
            <p className="text-sm font-bold text-[#0F172A]">{invoice.patientName}</p>
            <p>
              UHID: <span className="font-mono-id font-semibold">{invoice.uhid}</span>
            </p>
            {invoice.phone && <p>Contact: {invoice.phone}</p>}
          </div>
          <div className="space-y-1 sm:text-right">
            <p className="font-bold uppercase tracking-wider text-[#64748B]">Payment Summary</p>
            <p>Service Category: <span className="font-semibold">{invoice.category}</span></p>
            <p>Payment Mode: <span className="font-semibold">{invoice.paymentMode}</span></p>
            <p>Currency: INR (₹) • IST</p>
          </div>
        </div>

        {/* Line Items */}
        <div className="mt-4 overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-y border-[#E2E8F0] bg-[#F8FAFC] text-[#64748B]">
                <th className="py-2.5 px-3 font-bold">#</th>
                <th className="py-2.5 px-3 font-bold">Service / Particulars</th>
                <th className="py-2.5 px-3 font-bold">Dept</th>
                <th className="py-2.5 px-3 text-right font-bold">Qty</th>
                <th className="py-2.5 px-3 text-right font-bold">Rate (₹)</th>
                <th className="py-2.5 px-3 text-right font-bold">Amount (₹)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {invoice.items.map((item, idx) => (
                <tr key={idx}>
                  <td className="py-2.5 px-3 text-[#64748B]">{idx + 1}</td>
                  <td className="py-2.5 px-3 font-medium text-[#0F172A]">{item.description}</td>
                  <td className="py-2.5 px-3 text-[#64748B]">{item.category || 'Hospital'}</td>
                  <td className="py-2.5 px-3 text-right font-mono-id">{item.qty}</td>
                  <td className="py-2.5 px-3 text-right font-mono-id">{formatINR(item.rate)}</td>
                  <td className="py-2.5 px-3 text-right font-mono-id font-semibold">
                    {formatINR(Number(item.qty) * Number(item.rate))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Tax Breakup & Totals */}
        <div className="mt-5 grid grid-cols-1 gap-4 border-t border-[#E2E8F0] pt-4 sm:grid-cols-2">
          <div className="space-y-2 text-xs">
            <p className="font-bold uppercase tracking-wider text-[#64748B]">Amount in Words</p>
            <p className="rounded-lg bg-[#CCFBF1]/40 p-2.5 font-semibold text-[#0F766E]">
              {numberToIndianWords(grandTotal)}
            </p>
            <p className="text-[11px] text-[#64748B]">
              * All medical services billed in accordance with NABH & GST Council healthcare tariffs.
            </p>
          </div>
          <div className="space-y-1.5 text-xs">
            <div className="flex justify-between">
              <span className="text-[#64748B]">Subtotal</span>
              <span className="font-mono-id font-semibold">{formatINR(subTotal)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-[#16A34A]">
                <span>Hospital / TPA Discount</span>
                <span className="font-mono-id font-semibold">- {formatINR(discount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-[#64748B]">CGST ({gstPercent / 2}%)</span>
              <span className="font-mono-id">₹{cgst}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#64748B]">SGST ({gstPercent / 2}%)</span>
              <span className="font-mono-id">₹{sgst}</span>
            </div>
            <div className="flex justify-between border-t border-[#E2E8F0] pt-2 text-sm font-extrabold text-[#0F172A]">
              <span>Grand Total</span>
              <span className="font-mono-id">{formatINR(grandTotal)}</span>
            </div>
            <div className="flex justify-between text-[#16A34A]">
              <span className="font-semibold">Amount Paid ({invoice.paymentMode})</span>
              <span className="font-mono-id font-bold">{formatINR(paid)}</span>
            </div>
            {balance > 0 && (
              <div className="flex justify-between text-[#DC2626]">
                <span className="font-semibold">Balance Due</span>
                <span className="font-mono-id font-bold">{formatINR(balance)}</span>
              </div>
            )}
          </div>
        </div>

        {/* Footer Signature */}
        <div className="mt-8 flex items-end justify-between border-t border-dashed border-[#CBD5E1] pt-4 text-[11px] text-[#64748B]">
          <div>
            <p>Generated via ArogyaCare HMS Digital Billing Desk</p>
            <p>Thank you for trusting us with your health.</p>
          </div>
          <div className="text-right">
            <p className="font-bold text-[#0F172A]">Authorized Billing Signatory</p>
            <p>{settings.name}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
