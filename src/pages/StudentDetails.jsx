import React, { useEffect, useMemo, useState } from 'react';
import * as XLSX from 'xlsx';
import { Download, Pencil, Trash2, Search, X } from 'lucide-react';
import {
  COLLECTIONS,
  COURSES,
  BATCHES,
  ACADEMIC_YEARS,
  PREFIX_OPTIONS,
  METHOD_SUBJECTS,
} from '../utils/constants';
import {
  subscribeCollection,
  updateStudentWithSync,
  deleteStudentWithSync,
  updatePrefixWithSync,
  buildFullName,
} from '../services/dataService';
import PaginationControls from '../components/PaginationControls';
import { GenderBadge, QuickPrefixSelect } from '../components/GenderBadge';

export default function StudentDetails() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [batchFilter, setBatchFilter] = useState('All');
  const [yearFilter, setYearFilter] = useState('All');
  const [courseFilter, setCourseFilter] = useState('All');
  const [genderFilter, setGenderFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [editingStudent, setEditingStudent] = useState(null);

  useEffect(() => {
    return subscribeCollection(COLLECTIONS.STUDENT_DETAILS, setStudents);
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return students.filter((s) => {
      const name = (s.fullName || buildFullName(s)).toLowerCase();
      const matchesSearch =
        !q ||
        name.includes(q) ||
        (s.email || '').toLowerCase().includes(q) ||
        (s.mobile || '').includes(q);
      const matchesBatch = batchFilter === 'All' || s.batch === batchFilter;
      const matchesYear = yearFilter === 'All' || s.academicYear === yearFilter;
      const matchesCourse = courseFilter === 'All' || s.course === courseFilter;
      const matchesGender = genderFilter === 'All' || s.gender === genderFilter;
      return matchesSearch && matchesBatch && matchesYear && matchesCourse && matchesGender;
    });
  }, [students, search, batchFilter, yearFilter, courseFilter, genderFilter]);

  const paginated = useMemo(() => {
    if (rowsPerPage === 'All') return filtered;
    const start = (currentPage - 1) * Number(rowsPerPage);
    return filtered.slice(start, start + Number(rowsPerPage));
  }, [filtered, currentPage, rowsPerPage]);

  const handleExportExcel = () => {
    const rows = filtered.map((s, idx) => ({
      'Sr. No.': idx + 1,
      Prefix: s.prefix,
      'Full Name': s.fullName || buildFullName(s),
      Gender: s.gender,
      Email: s.email,
      Mobile: s.mobile,
      DOB: s.dob,
      Course: s.course,
      Batch: s.batch,
      'Academic Year': s.academicYear,
      'Method 1': s.method1,
      'Method 2': s.method2,
      Address: s.address,
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Student Details');
    XLSX.writeFile(wb, 'Sadguru_Student_Details.xlsx');
  };

  const handleDelete = async (s) => {
    if (
      !window.confirm(
        `Delete ${s.prefix} ${s.fullName || buildFullName(s)}? This will also remove their Balance Sheet record.`
      )
    ) {
      return;
    }
    await deleteStudentWithSync(s.id);
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingStudent) return;
    const { id, ...rest } = editingStudent;
    await updateStudentWithSync(id, rest);
    setEditingStudent(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Student Details</h1>
          <p className="text-xs text-slate-500">
            Two-way synced with Balance Sheet. Edits or deletions update both records.
          </p>
        </div>
        <button
          type="button"
          onClick={handleExportExcel}
          className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
        >
          <Download className="h-4 w-4" />
          Export Excel
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search name, email, mobile..."
            className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-xs focus:border-indigo-500 focus:outline-none"
          />
        </div>
        <select
          value={batchFilter}
          onChange={(e) => {
            setBatchFilter(e.target.value);
            setCurrentPage(1);
          }}
          className="rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-indigo-500 focus:outline-none"
        >
          <option value="All">All Batches</option>
          {BATCHES.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </select>
        <select
          value={yearFilter}
          onChange={(e) => {
            setYearFilter(e.target.value);
            setCurrentPage(1);
          }}
          className="rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-indigo-500 focus:outline-none"
        >
          <option value="All">All Academic Years</option>
          {ACADEMIC_YEARS.map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </select>
        <select
          value={courseFilter}
          onChange={(e) => {
            setCourseFilter(e.target.value);
            setCurrentPage(1);
          }}
          className="rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-indigo-500 focus:outline-none"
        >
          <option value="All">All Courses</option>
          {COURSES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          value={genderFilter}
          onChange={(e) => {
            setGenderFilter(e.target.value);
            setCurrentPage(1);
          }}
          className="rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-indigo-500 focus:outline-none"
        >
          <option value="All">All Genders</option>
          <option value="Male">Male</option>
          <option value="Female">Female</option>
        </select>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 uppercase">
              <tr>
                <th className="px-3 py-3">Sr. No.</th>
                <th className="px-3 py-3">Prefix</th>
                <th className="px-3 py-3">Student Name</th>
                <th className="px-3 py-3">Gender</th>
                <th className="px-3 py-3">Course / Batch</th>
                <th className="px-3 py-3">Methods</th>
                <th className="px-3 py-3">Mobile / Email</th>
                <th className="px-3 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-slate-500">
                    No student records found.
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
                      <td className="px-3 py-2.5 font-medium text-slate-700">{srNo}</td>
                      <td className="px-3 py-2.5">
                        <QuickPrefixSelect
                          value={s.prefix}
                          onChange={(newPrefix) =>
                            updateStudentWithSync(s.id, { ...s, prefix: newPrefix })
                          }
                        />
                      </td>
                      <td className="px-3 py-2.5 font-semibold text-slate-900">
                        {s.prefix} {s.fullName || buildFullName(s)}
                      </td>
                      <td className="px-3 py-2.5">
                        <GenderBadge prefix={s.prefix} gender={s.gender} />
                      </td>
                      <td className="px-3 py-2.5">
                        <div>{s.course}</div>
                        <div className="text-[11px] text-slate-500">
                          {s.batch} ({s.academicYear})
                        </div>
                      </td>
                      <td className="px-3 py-2.5">
                        {s.method1}, {s.method2}
                      </td>
                      <td className="px-3 py-2.5">
                        <div>{s.mobile}</div>
                        <div className="text-[11px] text-slate-500">{s.email}</div>
                      </td>
                      <td className="px-3 py-2.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setEditingStudent(s)}
                            className="rounded p-1.5 text-indigo-600 hover:bg-indigo-50"
                            title="Edit"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(s)}
                            className="rounded p-1.5 text-red-600 hover:bg-red-50"
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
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

      {editingStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-2xl rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b pb-3">
              <h2 className="text-lg font-bold text-slate-900">Edit Student Details</h2>
              <button
                type="button"
                onClick={() => setEditingStudent(null)}
                className="rounded p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSaveEdit} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium">Prefix</label>
                <select
                  value={editingStudent.prefix}
                  onChange={(e) =>
                    setEditingStudent({ ...editingStudent, prefix: e.target.value })
                  }
                  className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-sm"
                >
                  {PREFIX_OPTIONS.map((p) => (
                    <option key={p.value} value={p.value}>
                      {p.label} ({p.gender})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Surname</label>
                <input
                  type="text"
                  required
                  value={editingStudent.surname}
                  onChange={(e) =>
                    setEditingStudent({ ...editingStudent, surname: e.target.value })
                  }
                  className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">First Name</label>
                <input
                  type="text"
                  required
                  value={editingStudent.firstName}
                  onChange={(e) =>
                    setEditingStudent({ ...editingStudent, firstName: e.target.value })
                  }
                  className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Middle Name</label>
                <input
                  type="text"
                  required
                  value={editingStudent.middleName}
                  onChange={(e) =>
                    setEditingStudent({ ...editingStudent, middleName: e.target.value })
                  }
                  className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Mobile</label>
                <input
                  type="text"
                  required
                  value={editingStudent.mobile}
                  onChange={(e) =>
                    setEditingStudent({ ...editingStudent, mobile: e.target.value })
                  }
                  className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Email</label>
                <input
                  type="email"
                  required
                  value={editingStudent.email}
                  onChange={(e) =>
                    setEditingStudent({ ...editingStudent, email: e.target.value })
                  }
                  className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Course</label>
                <select
                  value={editingStudent.course}
                  onChange={(e) =>
                    setEditingStudent({ ...editingStudent, course: e.target.value })
                  }
                  className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-sm"
                >
                  {COURSES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Method 1</label>
                <select
                  value={editingStudent.method1}
                  onChange={(e) =>
                    setEditingStudent({ ...editingStudent, method1: e.target.value })
                  }
                  className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-sm"
                >
                  {METHOD_SUBJECTS.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2 flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setEditingStudent(null)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-medium text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  Save & Sync
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
