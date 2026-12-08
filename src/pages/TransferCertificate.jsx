import React, { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Printer, Plus } from 'lucide-react';
import {
  COLLECTIONS,
  COLLEGE_INFO,
  ACADEMIC_YEARS,
  PREFIX_OPTIONS,
} from '../utils/constants';
import { subscribeCollection, addRecord, buildFullName } from '../services/dataService';
import PaginationControls from '../components/PaginationControls';

export default function TransferCertificate() {
  const location = useLocation();
  const [students, setStudents] = useState([]);
  const [tcs, setTcs] = useState([]);
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [activePrint, setActivePrint] = useState(null);

  const [form, setForm] = useState({
    tcNo: '1481',
    genRegNo: '',
    date: new Date().toISOString().slice(0, 10),
    prefix: 'Shri.',
    studentName: '',
    academicYear: ACADEMIC_YEARS[1],
    examStatus: 'Passing',
    universityExamMonth: 'May 2026',
    method1: '',
    method2: '',
    dob: '',
  });

  useEffect(() => {
    const unsub1 = subscribeCollection(COLLECTIONS.STUDENTS, setStudents);
    const unsub2 = subscribeCollection(COLLECTIONS.TC_CERTIFICATES, setTcs);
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
      academicYear: s.academicYear || ACADEMIC_YEARS[1],
      method1: s.method1 || '',
      method2: s.method2 || '',
      dob: s.dob || '',
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const saved = await addRecord(COLLECTIONS.TC_CERTIFICATES, {
      ...form,
      studentId: selectedStudentId || null,
    });
    setActivePrint(saved);
  };

  const paginated = useMemo(() => {
    if (rowsPerPage === 'All') return tcs;
    const start = (currentPage - 1) * Number(rowsPerPage);
    return tcs.slice(start, start + Number(rowsPerPage));
  }, [tcs, currentPage, rowsPerPage]);

  const handlePrint = (tc) => {
    setActivePrint(tc);
    setTimeout(() => window.print(), 150);
  };

  return (
    <div className="space-y-6">
      <div className="no-print">
        <h1 className="text-xl font-bold text-slate-900">Transfer Certificate (TC)</h1>
        <p className="text-xs text-slate-500">
          Generate and print official Transference Certificates with student auto-fill.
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
            <label className="mb-1 block text-xs font-medium">TC No.</label>
            <input
              type="text"
              required
              value={form.tcNo}
              onChange={(e) => setForm({ ...form, tcNo: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Gen. Reg. No.</label>
            <input
              type="text"
              required
              value={form.genRegNo}
              onChange={(e) => setForm({ ...form, genRegNo: e.target.value })}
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
            <label className="mb-1 block text-xs font-medium">Exam Status</label>
            <select
              value={form.examStatus}
              onChange={(e) => setForm({ ...form, examStatus: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="Passing">Passing</option>
              <option value="Failing">Failing</option>
              <option value="Appearing">Appearing</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Method 1</label>
            <input
              type="text"
              required
              value={form.method1}
              onChange={(e) => setForm({ ...form, method1: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Method 2</label>
            <input
              type="text"
              required
              value={form.method2}
              onChange={(e) => setForm({ ...form, method2: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="sm:col-span-3 flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              <Plus className="h-4 w-4" />
              Issue Transfer Certificate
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
              Print TC
            </button>
          </div>
          <div className="text-center border-b-2 border-slate-800 pb-4">
            <p className="text-xs font-semibold">{COLLEGE_INFO.society}</p>
            <h2 className="text-2xl font-bold">{COLLEGE_INFO.name}</h2>
            <p className="text-[11px]">{COLLEGE_INFO.address}</p>
            <p className="text-[11px]">{COLLEGE_INFO.affiliation}</p>
            <h3 className="mt-3 text-lg font-bold underline">Transference Certificate</h3>
          </div>

          <div className="mt-4 flex justify-between text-xs font-semibold">
            <span>Gen.Reg.No.: {activePrint.genRegNo}</span>
            <span className="text-red-700">No.: {activePrint.tcNo}</span>
          </div>

          <p className="mt-4 text-sm leading-7">
            Certified that{' '}
            <strong className="underline">
              {activePrint.prefix} {activePrint.studentName}
            </strong>{' '}
            has been a student of the {COLLEGE_INFO.society} {COLLEGE_INFO.name} during the
            academic year <strong>{activePrint.academicYear}</strong>.
          </p>

          <ol className="mt-4 list-decimal space-y-2 pl-5 text-xs leading-6">
            <li>
              Since <strong>{activePrint.examStatus}</strong> the B.Ed. examination he/she has kept
              Terms in this college.
            </li>
            <li>
              He/She {activePrint.examStatus} the B.Ed. Examination of The Kavayitri Bahinabai
              Chaudhari North Maharashtra University, Jalgaon held in{' '}
              <strong>{activePrint.universityExamMonth}</strong>.
            </li>
            <li>
              He/She has attended B.Ed. Courses of instruction at this college for method subjects:
              1. <strong>{activePrint.method1}</strong> &nbsp; 2.{' '}
              <strong>{activePrint.method2}</strong>
            </li>
            <li>He/She has no books belonging to this college in his/her possession.</li>
            <li>Nothing is owing by him/her on account of college dues.</li>
            <li>He/She bears a good moral character.</li>
            <li>
              His/her date of birth as entered in the General Register of College is{' '}
              <strong>{activePrint.dob}</strong>.
            </li>
          </ol>

          <div className="mt-12 flex justify-between text-xs font-semibold">
            <div>
              <div>Date: {activePrint.date}</div>
              <div>Jalgaon</div>
            </div>
            <div>Clerk</div>
            <div className="text-center">
              <div>PRINCIPAL</div>
              <div>{COLLEGE_INFO.name}</div>
            </div>
          </div>
        </div>
      )}

      <div className="no-print overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-4 py-3 font-semibold text-sm text-slate-800">
          Issued Transfer Certificates
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 uppercase">
              <tr>
                <th className="px-3 py-2.5">Sr. No.</th>
                <th className="px-3 py-2.5">TC No.</th>
                <th className="px-3 py-2.5">Student Name</th>
                <th className="px-3 py-2.5">Methods</th>
                <th className="px-3 py-2.5">Date</th>
                <th className="px-3 py-2.5 text-right">Print</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-6 text-center text-slate-500">
                    No Transfer Certificates issued yet.
                  </td>
                </tr>
              ) : (
                paginated.map((t, idx) => {
                  const srNo =
                    rowsPerPage === 'All'
                      ? idx + 1
                      : (currentPage - 1) * Number(rowsPerPage) + idx + 1;
                  return (
                    <tr key={t.id} className="hover:bg-slate-50">
                      <td className="px-3 py-2">{srNo}</td>
                      <td className="px-3 py-2 font-medium">{t.tcNo}</td>
                      <td className="px-3 py-2 font-semibold">
                        {t.prefix} {t.studentName}
                      </td>
                      <td className="px-3 py-2">
                        {t.method1}, {t.method2}
                      </td>
                      <td className="px-3 py-2">{t.date}</td>
                      <td className="px-3 py-2 text-right">
                        <button
                          type="button"
                          onClick={() => handlePrint(t)}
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
          totalItems={tcs.length}
          currentPage={currentPage}
          rowsPerPage={rowsPerPage}
          onPageChange={setCurrentPage}
          onRowsPerPageChange={setRowsPerPage}
        />
      </div>
    </div>
  );
}
