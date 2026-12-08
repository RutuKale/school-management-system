import React, { useState } from 'react';
import { Printer, CheckCircle2, GraduationCap } from 'lucide-react';
import {
  COLLEGE_INFO,
  PREFIX_OPTIONS,
  COURSES,
  BATCHES,
  ACADEMIC_YEARS,
  METHOD_SUBJECTS,
  getGenderFromPrefix,
} from '../utils/constants';
import { createAdmissionAndBalanceSheet, buildFullName } from '../services/dataService';

const initialQualifications = [
  { exam: 'SSC (10th)', board: '', year: '', percentage: '' },
  { exam: 'HSC (12th)', board: '', year: '', percentage: '' },
  { exam: 'Graduation', board: '', year: '', percentage: '' },
  { exam: 'Post-Graduation (Optional)', board: '', year: '', percentage: '' },
];

const initialForm = {
  prefix: 'Shri.',
  surname: '',
  firstName: '',
  middleName: '',
  email: '',
  mobile: '',
  dob: '',
  address: '',
  course: COURSES[0],
  batch: BATCHES[1],
  academicYear: ACADEMIC_YEARS[1],
  method1: METHOD_SUBJECTS[0],
  method2: METHOD_SUBJECTS[2],
  totalFees: 35000,
};

export default function PublicAdmissionForm() {
  const [form, setForm] = useState(initialForm);
  const [qualifications, setQualifications] = useState(initialQualifications);
  const [submitting, setSubmitting] = useState(false);
  const [submittedRecord, setSubmittedRecord] = useState(null);
  const [error, setError] = useState('');

  const handleQualChange = (index, field, value) => {
    setQualifications((prev) =>
      prev.map((q, i) => (i === index ? { ...q, [field]: value } : q))
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.method1 === form.method2) {
      setError('Please select two different Method Subjects.');
      return;
    }

    const mandatoryQuals = qualifications.slice(0, 3);
    const missingQual = mandatoryQuals.some(
      (q) => !q.board.trim() || !q.year.trim() || !q.percentage.trim()
    );
    if (missingQual) {
      setError('Please fill Board/University, Year, and Percentage for SSC, HSC, and Graduation.');
      return;
    }

    setSubmitting(true);
    try {
      const { studentDetailsRecord } = await createAdmissionAndBalanceSheet({
        ...form,
        qualifications,
      });
      setSubmittedRecord(studentDetailsRecord);
    } catch (err) {
      setError(err.message || 'Failed to submit admission form.');
    } finally {
      setSubmitting(false);
    }
  };

  const handlePrintPdf = () => {
    if (!submittedRecord) return;
    const prevTitle = document.title;
    const studentName = buildFullName(submittedRecord);
    document.title = `${submittedRecord.prefix} ${studentName} - Admission Form`;
    window.print();
    setTimeout(() => {
      document.title = prevTitle;
    }, 500);
  };

  if (submittedRecord) {
    const fullName = buildFullName(submittedRecord);
    return (
      <div className="min-h-screen bg-slate-100 py-8 px-4">
        <div className="mx-auto max-w-3xl rounded-xl bg-white p-8 shadow-md print-container">
          <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
            <div className="flex items-center gap-2 text-emerald-700">
              <CheckCircle2 className="h-6 w-6" />
              <span className="font-semibold">
                Admission Form Submitted Successfully!
              </span>
            </div>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={handlePrintPdf}
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
              >
                <Printer className="h-4 w-4" />
                Print / Save as PDF ({submittedRecord.prefix} {fullName})
              </button>
              <button
                type="button"
                onClick={() => {
                  setSubmittedRecord(null);
                  setForm(initialForm);
                  setQualifications(initialQualifications);
                }}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                New Form
              </button>
            </div>
          </div>

          <div className="border-b-2 border-slate-800 pb-4 text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">
              {COLLEGE_INFO.society}
            </p>
            <h1 className="text-2xl font-bold text-slate-900">
              {COLLEGE_INFO.name}
            </h1>
            <p className="text-xs text-slate-600">{COLLEGE_INFO.address}</p>
            <p className="text-xs text-slate-600">{COLLEGE_INFO.affiliation}</p>
            <h2 className="mt-3 inline-block rounded bg-slate-900 px-4 py-1 text-sm font-semibold uppercase tracking-wider text-white">
              Student Admission Form
            </h2>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
            <div>
              <span className="text-slate-500">Student Name:</span>{' '}
              <strong className="text-slate-900">
                {submittedRecord.prefix} {fullName}
              </strong>
            </div>
            <div>
              <span className="text-slate-500">Gender:</span>{' '}
              <strong className="text-slate-900">{submittedRecord.gender}</strong>
            </div>
            <div>
              <span className="text-slate-500">Email:</span>{' '}
              <strong className="text-slate-900">{submittedRecord.email}</strong>
            </div>
            <div>
              <span className="text-slate-500">Mobile:</span>{' '}
              <strong className="text-slate-900">{submittedRecord.mobile}</strong>
            </div>
            <div>
              <span className="text-slate-500">Date of Birth:</span>{' '}
              <strong className="text-slate-900">{submittedRecord.dob}</strong>
            </div>
            <div>
              <span className="text-slate-500">Course / Batch / Year:</span>{' '}
              <strong className="text-slate-900">
                {submittedRecord.course} | {submittedRecord.batch} ({submittedRecord.academicYear})
              </strong>
            </div>
            <div>
              <span className="text-slate-500">Method Subject 1:</span>{' '}
              <strong className="text-slate-900">{submittedRecord.method1}</strong>
            </div>
            <div>
              <span className="text-slate-500">Method Subject 2:</span>{' '}
              <strong className="text-slate-900">{submittedRecord.method2}</strong>
            </div>
            <div className="sm:col-span-2">
              <span className="text-slate-500">Address:</span>{' '}
              <strong className="text-slate-900">{submittedRecord.address}</strong>
            </div>
          </div>

          <div className="mt-6">
            <h3 className="mb-2 text-sm font-semibold text-slate-800">
              Educational Qualifications
            </h3>
            <table className="w-full border-collapse border border-slate-300 text-xs">
              <thead>
                <tr className="bg-slate-100">
                  <th className="border border-slate-300 px-3 py-2 text-left">Exam</th>
                  <th className="border border-slate-300 px-3 py-2 text-left">Board / University</th>
                  <th className="border border-slate-300 px-3 py-2 text-left">Passing Year</th>
                  <th className="border border-slate-300 px-3 py-2 text-left">Percentage / CGPA</th>
                </tr>
              </thead>
              <tbody>
                {submittedRecord.qualifications?.map((q, idx) => (
                  <tr key={idx}>
                    <td className="border border-slate-300 px-3 py-1.5 font-medium">{q.exam}</td>
                    <td className="border border-slate-300 px-3 py-1.5">{q.board || '—'}</td>
                    <td className="border border-slate-300 px-3 py-1.5">{q.year || '—'}</td>
                    <td className="border border-slate-300 px-3 py-1.5">{q.percentage || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-10 flex justify-between text-xs text-slate-600">
            <div>Date: {new Date().toLocaleDateString('en-IN')}</div>
            <div className="text-right font-semibold">Student Signature</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 to-indigo-50 py-8 px-4">
      <div className="mx-auto max-w-4xl rounded-2xl bg-white p-6 shadow-lg sm:p-8">
        <div className="mb-6 flex flex-col items-center border-b border-slate-200 pb-6 text-center">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-indigo-100 text-indigo-700">
            <GraduationCap className="h-8 w-8" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-700">
            {COLLEGE_INFO.society}
          </p>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            {COLLEGE_INFO.name}
          </h1>
          <p className="mt-1 text-xs text-slate-500">{COLLEGE_INFO.address}</p>
          <p className="text-xs text-slate-500">{COLLEGE_INFO.affiliation}</p>
          <span className="mt-3 rounded-full bg-indigo-50 px-4 py-1 text-xs font-semibold text-indigo-700">
            Online Student Admission Form
          </span>
        </div>

        {error && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <h2 className="mb-3 text-base font-semibold text-slate-800">
              1. Personal Details
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Prefix / Title *
                </label>
                <select
                  required
                  value={form.prefix}
                  onChange={(e) => setForm({ ...form, prefix: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                >
                  <optgroup label="Male">
                    {PREFIX_OPTIONS.filter((p) => p.gender === 'Male').map((p) => (
                      <option key={p.value} value={p.value}>
                        {p.label}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Female">
                    {PREFIX_OPTIONS.filter((p) => p.gender === 'Female').map((p) => (
                      <option key={p.value} value={p.value}>
                        {p.label}
                      </option>
                    ))}
                  </optgroup>
                </select>
                <p className="mt-1 text-[11px] text-slate-500">
                  Gender: <strong>{getGenderFromPrefix(form.prefix)}</strong>
                </p>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Surname *
                </label>
                <input
                  type="text"
                  required
                  value={form.surname}
                  onChange={(e) => setForm({ ...form, surname: e.target.value })}
                  placeholder="e.g. Wankhede"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  First Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.firstName}
                  onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                  placeholder="e.g. Nitin"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Middle Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.middleName}
                  onChange={(e) => setForm({ ...form, middleName: e.target.value })}
                  placeholder="e.g. Ashok"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="student@example.com"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Mobile Number *
                </label>
                <input
                  type="tel"
                  required
                  pattern="[0-9]{10}"
                  value={form.mobile}
                  onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                  placeholder="10-digit mobile"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Date of Birth *
                </label>
                <input
                  type="date"
                  required
                  value={form.dob}
                  onChange={(e) => setForm({ ...form, dob: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-4">
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Permanent Address *
              </label>
              <textarea
                required
                rows={2}
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="Full residential address with Taluka, District, PIN"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <h2 className="mb-3 text-base font-semibold text-slate-800">
              2. Course & Method Subjects
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Course *
                </label>
                <select
                  required
                  value={form.course}
                  onChange={(e) => setForm({ ...form, course: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                >
                  {COURSES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Batch *
                </label>
                <select
                  required
                  value={form.batch}
                  onChange={(e) => setForm({ ...form, batch: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                >
                  {BATCHES.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Academic Year *
                </label>
                <select
                  required
                  value={form.academicYear}
                  onChange={(e) => setForm({ ...form, academicYear: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                >
                  {ACADEMIC_YEARS.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Method Subject 1 *
                </label>
                <select
                  required
                  value={form.method1}
                  onChange={(e) => setForm({ ...form, method1: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                >
                  {METHOD_SUBJECTS.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Method Subject 2 *
                </label>
                <select
                  required
                  value={form.method2}
                  onChange={(e) => setForm({ ...form, method2: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                >
                  {METHOD_SUBJECTS.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div>
            <h2 className="mb-3 text-base font-semibold text-slate-800">
              3. Educational Qualifications
            </h2>
            <div className="overflow-x-auto rounded-lg border border-slate-200">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-600">
                  <tr>
                    <th className="px-3 py-2">Examination</th>
                    <th className="px-3 py-2">Board / University</th>
                    <th className="px-3 py-2">Passing Year</th>
                    <th className="px-3 py-2">Percentage / CGPA</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {qualifications.map((q, idx) => (
                    <tr key={q.exam}>
                      <td className="px-3 py-2 font-medium text-slate-800">{q.exam}</td>
                      <td className="px-3 py-2">
                        <input
                          type="text"
                          required={idx < 3}
                          value={q.board}
                          onChange={(e) => handleQualChange(idx, 'board', e.target.value)}
                          placeholder="Board / University"
                          className="w-full rounded border border-slate-300 px-2 py-1 text-xs focus:border-indigo-500 focus:outline-none"
                        />
                      </td>
                      <td className="px-3 py-2">
                        <input
                          type="text"
                          required={idx < 3}
                          value={q.year}
                          onChange={(e) => handleQualChange(idx, 'year', e.target.value)}
                          placeholder="e.g. 2022"
                          className="w-full rounded border border-slate-300 px-2 py-1 text-xs focus:border-indigo-500 focus:outline-none"
                        />
                      </td>
                      <td className="px-3 py-2">
                        <input
                          type="text"
                          required={idx < 3}
                          value={q.percentage}
                          onChange={(e) => handleQualChange(idx, 'percentage', e.target.value)}
                          placeholder="e.g. 74.5%"
                          className="w-full rounded border border-slate-300 px-2 py-1 text-xs focus:border-indigo-500 focus:outline-none"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50 sm:w-auto"
            >
              {submitting ? 'Submitting...' : 'Submit Admission Form'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
