import React, { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Printer, Plus } from 'lucide-react';
import {
  COLLECTIONS,
  COLLEGE_INFO,
  COURSES,
  ACADEMIC_YEARS,
  PREFIX_OPTIONS,
} from '../utils/constants';
import { subscribeCollection, addRecord, buildFullName } from '../services/dataService';
import PaginationControls from '../components/PaginationControls';

export default function BonafideCertificate() {
  const location = useLocation();
  const [students, setStudents] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [activePrint, setActivePrint] = useState(null);

  const [form, setForm] = useState({
    certNo: '731',
    refNo: `CE/JAL/${new Date().getFullYear()}/`,
    date: new Date().toISOString().slice(0, 10),
    prefix: 'Shri.',
    studentName: '',
    course: COURSES[0],
    academicYear: ACADEMIC_YEARS[1],
    dob: '',
    purpose: 'Scholarship / Official Purpose',
  });

  useEffect(() => {
    const unsub1 = subscribeCollection(COLLECTIONS.STUDENTS, setStudents);
    const unsub2 = subscribeCollection(COLLECTIONS.BONAFIDE_CERTIFICATES, setCertificates);
    return () => {
      unsub1();
      unsub2();
    };
  }, []);

  useEffect(() => {
    const preselected = location.state?.student;
    if (preselected) {
      applyStudent(preselected);
    }
  }, [location.state]);

  const applyStudent = (s) => {
    setSelectedStudentId(s.id);
    setForm((prev) => ({
      ...prev,
      prefix: s.prefix || 'Shri.',
      studentName: s.fullName || buildFullName(s),
      course: s.course || COURSES[0],
      academicYear: s.academicYear || ACADEMIC_YEARS[1],
      dob: s.dob || '',
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const saved = await addRecord(COLLECTIONS.BONAFIDE_CERTIFICATES, {
      ...form,
      studentId: selectedStudentId || null,
    });
    setActivePrint(saved);
  };

  const paginated = useMemo(() => {
    if (rowsPerPage === 'All') return certificates;
    const start = (currentPage - 1) * Number(rowsPerPage);
    return certificates.slice(start, start + Number(rowsPerPage));
  }, [certificates, currentPage, rowsPerPage]);

  const handlePrint = (cert) => {
    setActivePrint(cert);
    setTimeout(() => window.print(), 150);
  };

  return (
    <div className="space-y-6">
      <div className="no-print">
        <h1 className="text-xl font-bold text-slate-900">Bonafide Certificate</h1>
        <p className="text-xs text-slate-500">
          Auto-fill from Balance Sheet students, issue, and print Bonafide Certificates.
        </p>
      </div>

      <div className="no-print rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="sm:col-span-3">
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Select Student (Auto-fill)
            </label>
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
                  {s.prefix} {s.fullName || buildFullName(s)} ({s.course})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium">Certificate No.</label>
            <input
              type="text"
              required
              value={form.certNo}
              onChange={(e) => setForm({ ...form, certNo: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Ref. No.</label>
            <input
              type="text"
              required
              value={form.refNo}
              onChange={(e) => setForm({ ...form, refNo: e.target.value })}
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
            <label className="mb-1 block text-xs font-medium">Course</label>
            <select
              value={form.course}
              onChange={(e) => setForm({ ...form, course: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              {COURSES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Academic Year</label>
            <select
              value={form.academicYear}
              onChange={(e) => setForm({ ...form, academicYear: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              {ACADEMIC_YEARS.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Date of Birth</label>
            <input
              type="date"
              required
              value={form.dob}
              onChange={(e) => setForm({ ...form, dob: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="sm:col-span-3 flex justify-end gap-2">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              <Plus className="h-4 w-4" />
              Issue Bonafide Certificate
            </button>
          </div>
        </form>
      </div>

      {activePrint && (
        <div className="rounded-xl border-2 border-slate-800 bg-white p-8 shadow-sm print-container">
          <div className="no-print mb-4 flex justify-end">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white"
            >
              <Printer className="h-4 w-4" />
              Print Certificate
            </button>
          </div>
          <div className="text-center border-b-2 border-slate-800 pb-4">
            <p className="text-xs font-semibold">{COLLEGE_INFO.society}</p>
            <h2 className="text-2xl font-bold">{COLLEGE_INFO.name}</h2>
            <p className="text-[11px]">{COLLEGE_INFO.address}</p>
            <p className="text-[11px]">{COLLEGE_INFO.affiliation}</p>
            <div className="mt-3 inline-block rounded bg-slate-900 px-5 py-1 text-sm font-bold tracking-wider text-white">
              BONAFIDE CERTIFICATE
            </div>
          </div>

          <div className="mt-4 flex justify-between text-xs font-semibold">
            <span>Ref.No.: {activePrint.refNo}</span>
            <span>No.: {activePrint.certNo}</span>
            <span>Date: {activePrint.date}</span>
          </div>

          <p className="mt-6 text-sm leading-8 text-slate-900">
            This is to certify that{' '}
            <strong className="underline">
              {activePrint.prefix} {activePrint.studentName}
            </strong>{' '}
            is a Bonafide Student of our College, {COLLEGE_INFO.name}, studying in{' '}
            <strong>{activePrint.course}</strong> during the academic year{' '}
            <strong>{activePrint.academicYear}</strong>. His/her Date of Birth as per our General
            Register is <strong>{activePrint.dob}</strong>.
          </p>

          <div className="mt-12 flex items-end justify-between">
            <div className="h-24 w-20 border border-slate-400 flex items-center justify-center text-[10px] text-slate-400">
              Photo
            </div>
            <div className="text-center text-sm font-bold">Principal</div>
          </div>
        </div>
      )}

      <div className="no-print overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-4 py-3 font-semibold text-sm text-slate-800">
          Issued Bonafide Certificates
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 uppercase">
              <tr>
                <th className="px-3 py-2.5">Sr. No.</th>
                <th className="px-3 py-2.5">Cert No.</th>
                <th className="px-3 py-2.5">Student Name</th>
                <th className="px-3 py-2.5">Course / Year</th>
                <th className="px-3 py-2.5">Date</th>
                <th className="px-3 py-2.5 text-right">Print</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-6 text-center text-slate-500">
                    No Bonafide Certificates issued yet.
                  </td>
                </tr>
              ) : (
                paginated.map((c, idx) => {
                  const srNo =
                    rowsPerPage === 'All'
                      ? idx + 1
                      : (currentPage - 1) * Number(rowsPerPage) + idx + 1;
                  return (
                    <tr key={c.id} className="hover:bg-slate-50">
                      <td className="px-3 py-2">{srNo}</td>
                      <td className="px-3 py-2 font-medium">{c.certNo}</td>
                      <td className="px-3 py-2 font-semibold">
                        {c.prefix} {c.studentName}
                      </td>
                      <td className="px-3 py-2">
                        {c.course} ({c.academicYear})
                      </td>
                      <td className="px-3 py-2">{c.date}</td>
                      <td className="px-3 py-2 text-right">
                        <button
                          type="button"
                          onClick={() => handlePrint(c)}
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
          totalItems={certificates.length}
          currentPage={currentPage}
          rowsPerPage={rowsPerPage}
          onPageChange={setCurrentPage}
          onRowsPerPageChange={setRowsPerPage}
        />
      </div>
    </div>
  );
}
