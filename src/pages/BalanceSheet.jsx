import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, FileText, Award, Receipt, Edit3, X } from 'lucide-react';
import { COLLECTIONS } from '../utils/constants';
import {
  subscribeCollection,
  updatePrefixWithSync,
  updateRecord,
  computeBalanceFields,
  buildFullName,
} from '../services/dataService';
import PaginationControls from '../components/PaginationControls';
import { GenderBadge, QuickPrefixSelect } from '../components/GenderBadge';

export default function BalanceSheet() {
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [bonafides, setBonafides] = useState([]);
  const [tcs, setTcs] = useState([]);
  const [receipts, setReceipts] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [editingFees, setEditingFees] = useState(null);

  useEffect(() => {
    const unsub1 = subscribeCollection(COLLECTIONS.STUDENTS, setStudents);
    const unsub2 = subscribeCollection(COLLECTIONS.BONAFIDE_CERTIFICATES, setBonafides);
    const unsub3 = subscribeCollection(COLLECTIONS.TC_CERTIFICATES, setTcs);
    const unsub4 = subscribeCollection(COLLECTIONS.FEE_RECEIPTS, setReceipts);
    return () => {
      unsub1();
      unsub2();
      unsub3();
      unsub4();
    };
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return students.filter((s) => {
      const name = (s.fullName || buildFullName(s)).toLowerCase();
      const matchesSearch = !q || name.includes(q) || (s.mobile || '').includes(q);
      const matchesStatus = statusFilter === 'All' || s.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [students, search, statusFilter]);

  const paginated = useMemo(() => {
    if (rowsPerPage === 'All') return filtered;
    const start = (currentPage - 1) * Number(rowsPerPage);
    return filtered.slice(start, start + Number(rowsPerPage));
  }, [filtered, currentPage, rowsPerPage]);

  const handleSaveFees = async (e) => {
    e.preventDefault();
    if (!editingFees) return;
    const computed = computeBalanceFields(editingFees);
    await updateRecord(COLLECTIONS.STUDENTS, editingFees.id, {
      totalFees: Number(editingFees.totalFees || 0),
      installment1: Number(editingFees.installment1 || 0),
      installment2: Number(editingFees.installment2 || 0),
      installment3: Number(editingFees.installment3 || 0),
      installment4: Number(editingFees.installment4 || 0),
      installment5: Number(editingFees.installment5 || 0),
      ...computed,
    });
    setEditingFees(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Student Balance Sheet</h1>
          <p className="text-xs text-slate-500">
            Track total fees, 5 installments, pending balance, and generate linked documents.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search student name or mobile..."
            className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-xs focus:border-indigo-500 focus:outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setCurrentPage(1);
          }}
          className="rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-indigo-500 focus:outline-none"
        >
          <option value="All">All Statuses</option>
          <option value="Paid">Paid</option>
          <option value="Partial">Partial</option>
          <option value="Pending">Pending</option>
        </select>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 uppercase">
              <tr>
                <th className="px-3 py-3">Sr. No.</th>
                <th className="px-3 py-3">Prefix</th>
                <th className="px-3 py-3">Student</th>
                <th className="px-3 py-3">Gender</th>
                <th className="px-3 py-3">Total Fees</th>
                <th className="px-3 py-3">Inst. 1–5</th>
                <th className="px-3 py-3">Paid / Pending</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-3 py-3">Issued Docs</th>
                <th className="px-3 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={10} className="px-4 py-8 text-center text-slate-500">
                    No balance sheet records found.
                  </td>
                </tr>
              ) : (
                paginated.map((s, idx) => {
                  const srNo =
                    rowsPerPage === 'All'
                      ? idx + 1
                      : (currentPage - 1) * Number(rowsPerPage) + idx + 1;
                  const studentBonafides = bonafides.filter((b) => b.studentId === s.id).length;
                  const studentTcs = tcs.filter((t) => t.studentId === s.id).length;
                  const studentReceipts = receipts.filter((r) => r.studentId === s.id).length;

                  return (
                    <tr key={s.id} className="hover:bg-slate-50">
                      <td className="px-3 py-2.5 font-medium">{srNo}</td>
                      <td className="px-3 py-2.5">
                        <QuickPrefixSelect
                          value={s.prefix}
                          onChange={(newPrefix) =>
                            updatePrefixWithSync(s.id, s.studentDetailsId, newPrefix)
                          }
                        />
                      </td>
                      <td className="px-3 py-2.5">
                        <div className="font-semibold text-slate-900">
                          {s.prefix} {s.fullName || buildFullName(s)}
                        </div>
                        <div className="text-[11px] text-slate-500">{s.course}</div>
                      </td>
                      <td className="px-3 py-2.5">
                        <GenderBadge prefix={s.prefix} gender={s.gender} />
                      </td>
                      <td className="px-3 py-2.5 font-medium">
                        ₹{Number(s.totalFees || 0).toLocaleString('en-IN')}
                      </td>
                      <td className="px-3 py-2.5 text-[11px] text-slate-600">
                        {[s.installment1, s.installment2, s.installment3, s.installment4, s.installment5]
                          .map((v, i) => `I${i + 1}: ₹${Number(v || 0)}`)
                          .join(' | ')}
                      </td>
                      <td className="px-3 py-2.5">
                        <div className="text-emerald-700 font-medium">
                          Paid: ₹{Number(s.paidAmount || 0).toLocaleString('en-IN')}
                        </div>
                        <div className="text-rose-600 font-medium">
                          Pending: ₹{Number(s.pendingBalance || 0).toLocaleString('en-IN')}
                        </div>
                      </td>
                      <td className="px-3 py-2.5">
                        <span
                          className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                            s.status === 'Paid'
                              ? 'bg-emerald-100 text-emerald-800'
                              : s.status === 'Partial'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {s.status || 'Pending'}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-[11px] text-slate-600">
                        <div>Bonafide: {studentBonafides}</div>
                        <div>TC: {studentTcs} | Receipts: {studentReceipts}</div>
                      </td>
                      <td className="px-3 py-2.5 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setEditingFees(s)}
                            className="rounded p-1.5 text-indigo-600 hover:bg-indigo-50"
                            title="Edit Fees & Installments"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => navigate('/admin/bonafide', { state: { student: s } })}
                            className="rounded p-1.5 text-sky-600 hover:bg-sky-50"
                            title="Issue Bonafide"
                          >
                            <Award className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => navigate('/admin/tc', { state: { student: s } })}
                            className="rounded p-1.5 text-amber-600 hover:bg-amber-50"
                            title="Issue TC"
                          >
                            <FileText className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => navigate('/admin/receipts', { state: { student: s } })}
                            className="rounded p-1.5 text-emerald-600 hover:bg-emerald-50"
                            title="Create Fee Receipt"
                          >
                            <Receipt className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        <PaginationControls
          totalItems={filtered.length}
          currentPage={currentPage}
          rowsPerPage={rowsPerPage}
          onPageChange={setCurrentPage}
          onRowsPerPageChange={setRowsPerPage}
        />
      </div>

      {editingFees && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b pb-3">
              <h2 className="text-base font-bold text-slate-900">
                Update Fees — {editingFees.prefix} {editingFees.fullName || buildFullName(editingFees)}
              </h2>
              <button
                type="button"
                onClick={() => setEditingFees(null)}
                className="rounded p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSaveFees} className="grid grid-cols-2 gap-3 text-sm">
              <div className="col-span-2">
                <label className="mb-1 block text-xs font-medium">Total Payable Fees (₹)</label>
                <input
                  type="number"
                  min="0"
                  value={editingFees.totalFees || 0}
                  onChange={(e) =>
                    setEditingFees({ ...editingFees, totalFees: e.target.value })
                  }
                  className="w-full rounded border border-slate-300 px-3 py-1.5"
                />
              </div>
              {[1, 2, 3, 4, 5].map((num) => (
                <div key={num}>
                  <label className="mb-1 block text-xs font-medium">
                    Installment {num} (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={editingFees[`installment${num}`] || 0}
                    onChange={(e) =>
                      setEditingFees({
                        ...editingFees,
                        [`installment${num}`]: e.target.value,
                      })
                    }
                    className="w-full rounded border border-slate-300 px-3 py-1.5"
                  />
                </div>
              ))}
              <div className="col-span-2 flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setEditingFees(null)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  Save Balance
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
