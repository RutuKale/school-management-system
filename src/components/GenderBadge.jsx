import React from 'react';
import { PREFIX_OPTIONS, getGenderFromPrefix } from '../utils/constants';

export function GenderBadge({ prefix, gender }) {
  const resolved = gender || getGenderFromPrefix(prefix);
  const isFemale = resolved === 'Female';
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
        isFemale
          ? 'bg-pink-100 text-pink-800'
          : 'bg-blue-100 text-blue-800'
      }`}
    >
      {resolved}
    </span>
  );
}

export function QuickPrefixSelect({ value, onChange }) {
  return (
    <select
      value={value || 'Shri.'}
      onChange={(e) => onChange(e.target.value)}
      className="rounded border border-slate-300 bg-white px-1.5 py-1 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none"
      title="Quick update prefix"
    >
      {PREFIX_OPTIONS.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  );
}
