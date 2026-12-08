import React, { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Printer, Plus } from 'lucide-react';
import {
  COLLECTIONS,
  COLLEGE_INFO,
  FEE_HEADS,
  PREFIX_OPTIONS,
} from '../utils/constants';
import {
  subscribeCollection,
  addFeeReceiptAndSyncInstallment,
  buildFullName,
} from '../services/dataService';
import PaginationControls from '../components/PaginationControls';

const emptyFees = FEE_HEADS.reduce((acc, h) => ({ ...acc, [h.key]: 0 }), {});

export default function FeeReceipts() {
  const location = useLocation();
  const [students, setStudents] = useState([]);
  const [receipts, setReceipts] = useState([]);
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [activePrint, setActivePrint] = useState(null);

  const [form, setForm] = useState({
    receiptNo: '1602',
    date: new Date().toISOString().slice(0, 10),
    prefix: 'Shri.',
    studentName: '',
    installmentSlot: '1',
    amountInWords: '',
    ...emptyFees,
  });

  useEffect(() => {
    const unsub1 = subscribeCollection(COLLECTIONS.STUDENTS, setStudents);
    const unsub2 = subscribeCollection(COLLECTIONS.FEE_RECEIPTS, setReceipts);
    return () => {
      unsub1();
      unsub2();
    };
  }, []);

  useEffect(() => {
    const preselected = location.state?.student;
    if (preselected) applyStudent(preselected);
  }, [location.state]);

  const applyStudent = (s) => {
    setSelectedStudentId(s.id);
    setForm((prev) => ({
      ...prev,
      prefix: s.prefix || 'Shri.',
      studentName: s.fullName || buildFullName(s),
    }));
  };

  const totalAmount = useMemo(
    () => FEE_HEADS.reduce((sum, h) => sum + Number(form[h.key] || 0), 0),
    [form]
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    const studentRecord = students.find((s) => s.id === selectedStudentId) || null;
    const saved = await addFeeReceiptAndSyncInstallment(
      {
        ...form,
        totalAmount,
        studentId: selectedStudentId || null,
      },
      studentRecord
    );
    setActivePrint(saved);
  };

  const paginated = useMemo(() => {
    if (rowsPerPage === 'All') return receipts;
    const start = (currentPage - 1) * Number(rowsPerPage);
    return receipts.slice(start, start + Number(rowsPerPage));
  }, [receipts, currentPage, rowsPerPage]);

  const handlePrint = (r) => {
    setActivePrint(r);
    setTimeout(() => window.print(), 150);
  };

  return (
    <div className="space-y-6">
      <div className="no-print">
        <h1 className="text-xl font-bold text-slate-900">Fee Payment Receipts</h1>
        <p className="text-xs text-slate-500">
          Creating a receipt automatically syncs with the student&apos;s Balance Sheet installment.
        </p>
      </div>

      <div className="no-print rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium">Select Student (Auto-fill)</label>
              <select
                value={selectedStudentId}
                onChange={(e) => {
                  const s = students.find((st) => st.id === e.target.value);
                  if (s) applyStudent(s);
                }}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="">-- Choose a student --</option>
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.prefix} {s.fullName || buildFullName(s)} (Pending: ₹{s.pendingBalance || 0})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Receipt No.</label>
              <input
                type="text"
                required
                value={form.receiptNo}
                onChange={(e) => setForm({ ...form, receiptNo: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Date</label>
              <input
                type="date"
                required
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-medium">Prefix</label>
              <select
                value={form.prefix}
                onChange={(e) => setForm({ ...form, prefix: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                {PREFIX_OPTIONS.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium">Student Full Name</label>
              <input
                type="text"
                required
                value={form.studentName}
                onChange={(e) => setForm({ ...form, studentName: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Sync to Installment</label>
              <select
                value={form.installmentSlot}
                onChange={(e) => setForm({ ...form, installmentSlot: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={String(n)}>
                    Installment {n}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {FEE_HEADS.map((head) => (
              <div key={head.key}>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  {head.label}
                </label>
                <input
                  type="number"
                  min="0"
                  value={form[head.key]}
                  onChange={(e) => setForm({ ...form, [head.key]: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 items-end">
            <div>
              <label className="mb-1 block text-xs font-medium">Amount in Words (अक्षरी)</label>
              <input
                type="text"
                value={form.amountInWords}
                onChange={(e) => setForm({ ...form, amountInWords: e.target.value })}
                placeholder="e.g. One Thousand Rupees Only"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="flex items-center justify-between gap-4">
              <div className="text-sm font-bold text-slate-900">
                Total: ₹{totalAmount.toLocaleString('en-IN')}
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                <Plus className="h-4 w-4" />
                Save & Sync Receipt
              </button>
            </div>
          </div>
        </form>
      </div>

      {activePrint && (
        <div className="rounded-xl border-2 border-slate-800 bg-white p-6 shadow-sm print-container">
          <div className="no-print mb-4 flex justify-end">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white"
            >
              <Printer className="h-4 w-4" />
              Print Receipt
            </button>
          </div>
          <div className="text-center border-b-2 border-slate-800 pb-3">
            <p className="text-xs font-semibold">{COLLEGE_INFO.marathiSociety}</p>
            <h2 className="text-xl font-bold">{COLLEGE_INFO.marathiName}</h2>
            <p className="text-xs text-slate-600">{COLLEGE_INFO.name}</p>
            <div className="mt-2 inline-block rounded-full bg-slate-900 px-4 py-0.5 text-xs font-bold text-white">
              जमा पावती (FEE RECEIPT)
            </div>
          </div>

          <div className="mt-3 flex justify-between text-xs font-semibold">
            <span className="text-red-700">नं. {activePrint.receiptNo}</span>
            <span>ता. {activePrint.date}</span>
          </div>

          <p className="mt-3 text-sm">
            <strong>
              {activePrint.prefix} {activePrint.studentName}
            </strong>{' '}
            आपलेकडून खालील तपशिलात लिहिल्याप्रमाणे रक्कम मिळाली.
          </p>

          <table className="mt-4 w-full border-collapse border border-slate-800 text-xs">
            <thead>
              <tr className="bg-slate-100">
                <th className="border border-slate-800 px-3 py-1.5 text-left">तपशिल (Particulars)</th>
                <th className="border border-slate-800 px-3 py-1.5 text-right">रक्कम (₹)</th>
              </tr>
            </thead>
            <tbody>
              {FEE_HEADS.map((h) => (
                <tr key={h.key}>
                  <td className="border border-slate-800 px-3 py-1">{h.label}</td>
                  <td className="border border-slate-800 px-3 py-1 text-right">
                    {Number(activePrint[h.key] || 0) > 0
                      ? `₹${Number(activePrint[h.key]).toLocaleString('en-IN')}`
                      : '—'}
                  </td>
                </tr>
              ))}
              <tr className="bg-slate-50 font-bold">
                <td className="border border-slate-800 px-3 py-1.5 text-right">एकूण (Total)</td>
                <td className="border border-slate-800 px-3 py-1.5 text-right">
                  ₹{Number(activePrint.totalAmount || 0).toLocaleString('en-IN')}
                </td>
              </tr>
            </tbody>
          </table>

          <div className="mt-4 flex justify-between text-xs">
            <span>अक्षरी: {activePrint.amountInWords || '—'}</span>
            <span className="font-semibold">वसूल करणार (Receiver)</span>
          </div>
        </div>
      )}

      <div className="no-print overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-4 py-3 font-semibold text-sm text-slate-800">
          Issued Fee Receipts
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 uppercase">
              <tr>
                <th className="px-3 py-2.5">Sr. No.</th>
                <th className="px-3 py-2.5">Receipt No.</th>
                <th className="px-3 py-2.5">Student Name</th>
                <th className="px-3 py-2.5">Amount</th>
                <th className="px-3 py-2.5">Date</th>
                <th className="px-3 py-2.5 text-right">Print</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-6 text-center text-slate-500">
                    No Fee Receipts issued yet.
                  </td>
                </tr>
              ) : (
                paginated.map((r, idx) => {
                  const srNo =
                    rowsPerPage === 'All'
                      ? idx + 1
                      : (currentPage - 1) * Number(rowsPerPage) + idx + 1;
                  return (
                    <tr key={r.id} className="hover:bg-slate-50">
                      <td className="px-3 py-2">{srNo}</td>
                      <td className="px-3 py-2 font-medium">{r.receiptNo}</td>
                      <td className="px-3 py-2 font-semibold">
                        {r.prefix} {r.studentName}
                      </td>
                      <td className="px-3 py-2 font-semibold text-emerald-700">
                        ₹{Number(r.totalAmount || 0).toLocaleString('en-IN')}
                      </td>
                      <td className="px-3 py-2">{r.date}</td>
                      <td className="px-3 py-2 text-right">
                        <button
                          type="button"
                          onClick={() => handlePrint(r)}
                          className="inline-flex items-center gap-1 rounded bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-200"
                        >
                          <Printer className="h-3.5 w-3.5" />
                          Print
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        <PaginationControls
          totalItems={receipts.length}
          currentPage={currentPage}
          rowsPerPage={rowsPerPage}
          onPageChange={setCurrentPage}
          onRowsPerPageChange={setRowsPerPage}
        />
      </div>
    </div>
  );
}
