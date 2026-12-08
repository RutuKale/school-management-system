import React, { useEffect, useMemo, useState } from 'react';
import * as XLSX from 'xlsx';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { Download, Printer } from 'lucide-react';
import { COLLECTIONS, COURSES } from '../utils/constants';
import { subscribeCollection, buildFullName } from '../services/dataService';
import PaginationControls from '../components/PaginationControls';

const COLORS = ['#10b981', '#f59e0b', '#ef4444'];

export default function Reports() {
  const [students, setStudents] = useState([]);
  const [courseFilter, setCourseFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  useEffect(() => {
    return subscribeCollection(COLLECTIONS.STUDENTS, setStudents);
  }, []);

  const filtered = useMemo(() => {
    return students.filter((s) => courseFilter === 'All' || s.course === courseFilter);
  }, [students, courseFilter]);

  const paginated = useMemo(() => {
    if (rowsPerPage === 'All') return filtered;
    const start = (currentPage - 1) * Number(rowsPerPage);
    return filtered.slice(start, start + Number(rowsPerPage));
  }, [filtered, currentPage, rowsPerPage]);

  const summary = useMemo(() => {
    return filtered.reduce(
      (acc, s) => {
        acc.total += Number(s.totalFees || 0);
        acc.paid += Number(s.paidAmount || 0);
        acc.pending += Number(s.pendingBalance || 0);
        return acc;
      },
      { total: 0, paid: 0, pending: 0 }
    );
  }, [filtered]);

  const statusData = useMemo(() => {
    const counts = { Paid: 0, Partial: 0, Pending: 0 };
    filtered.forEach((s) => {
      const st = s.status || 'Pending';
      counts[st] = (counts[st] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [filtered]);

  const barData = useMemo(
    () => [
      { name: 'Total Fees', amount: summary.total },
      { name: 'Collected', amount: summary.paid },
      { name: 'Pending', amount: summary.pending },
    ],
    [summary]
  );

  const handleExport = () => {
    const rows = filtered.map((s, idx) => ({
      'Sr. No.': idx + 1,
      'Student Name': `${s.prefix} ${s.fullName || buildFullName(s)}`,
      Course: s.course,
      Batch: s.batch,
      'Total Fees': Number(s.totalFees || 0),
      Paid: Number(s.paidAmount || 0),
      Pending: Number(s.pendingBalance || 0),
      Status: s.status || 'Pending',
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Fee Ledger');
    XLSX.writeFile(wb, 'Sadguru_Fee_Report.xlsx');
  };

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Reports & Fee Analytics</h1>
          <p className="text-xs text-slate-500">
            Visual fee analytics, filtered student ledger, Excel export, and print view.
          </p>
        </div>
        <div className="flex gap-2">
          <select
            value={courseFilter}
            onChange={(e) => {
              setCourseFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
          >
            <option value="All">All Courses</option>
            {COURSES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
          >
            <Download className="h-4 w-4" />
            Export Excel
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-900"
          >
            <Printer className="h-4 w-4" />
            Print
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Total Payable Fees</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            ₹{summary.total.toLocaleString('en-IN')}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Total Collected</p>
          <p className="mt-1 text-2xl font-bold text-emerald-700">
            ₹{summary.paid.toLocaleString('en-IN')}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Total Pending</p>
          <p className="mt-1 text-2xl font-bold text-rose-600">
            ₹{summary.pending.toLocaleString('en-IN')}
          </p>
        </div>
      </div>

      <div className="no-print grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <h2 className="mb-3 text-sm font-semibold text-slate-800">Fee Collection Overview</h2>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData}>
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="amount" fill="#4f46e5" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <h2 className="mb-3 text-sm font-semibold text-slate-800">Payment Status Breakdown</h2>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={75}
                  label
                >
                  {statusData.map((entry, idx) => (
                    <Cell key={entry.name} fill={COLORS[idx % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm print-container">
        <div className="border-b border-slate-200 px-4 py-3 font-semibold text-sm text-slate-800">
          Student Fee Ledger
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 uppercase">
              <tr>
                <th className="px-3 py-2.5">Sr. No.</th>
                <th className="px-3 py-2.5">Student Name</th>
                <th className="px-3 py-2.5">Course / Batch</th>
                <th className="px-3 py-2.5">Total</th>
                <th className="px-3 py-2.5">Paid</th>
                <th className="px-3 py-2.5">Pending</th>
                <th className="px-3 py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-6 text-center text-slate-500">
                    No ledger records found.
                  </td>
                </tr>
              ) : (
                paginated.map((s, idx) => {
                  const srNo =
                    rowsPerPage === 'All'
                      ? idx + 1
                      : (currentPage - 1) * Number(rowsPerPage) + idx + 1;
                  return (
                    <tr key={s.id} className="hover:bg-slate-50">
                      <td className="px-3 py-2">{srNo}</td>
                      <td className="px-3 py-2 font-semibold">
                        {s.prefix} {s.fullName || buildFullName(s)}
                      </td>
                      <td className="px-3 py-2">
                        {s.course} ({s.batch})
                      </td>
                      <td className="px-3 py-2">₹{Number(s.totalFees || 0).toLocaleString('en-IN')}</td>
                      <td className="px-3 py-2 text-emerald-700 font-medium">
                        ₹{Number(s.paidAmount || 0).toLocaleString('en-IN')}
                      </td>
                      <td className="px-3 py-2 text-rose-600 font-medium">
                        ₹{Number(s.pendingBalance || 0).toLocaleString('en-IN')}
                      </td>
                      <td className="px-3 py-2">{s.status || 'Pending'}</td>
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
    </div>
  );
}
