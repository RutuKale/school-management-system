import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ROWS_PER_PAGE_OPTIONS } from '../utils/constants';

export default function PaginationControls({
  totalItems,
  currentPage,
  rowsPerPage,
  onPageChange,
  onRowsPerPageChange,
}) {
  const isAll = rowsPerPage === 'All';
  const pageSize = isAll ? totalItems || 1 : Number(rowsPerPage);
  const totalPages = isAll ? 1 : Math.max(1, Math.ceil(totalItems / pageSize));
  const startIdx = totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endIdx = isAll ? totalItems : Math.min(totalItems, currentPage * pageSize);

  return (
    <div className="no-print flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
      <div className="flex items-center gap-2">
        <span>Rows per page:</span>
        <select
          value={rowsPerPage}
          onChange={(e) => {
            const val = e.target.value === 'All' ? 'All' : Number(e.target.value);
            onRowsPerPageChange(val);
            onPageChange(1);
          }}
          className="rounded-md border border-slate-300 bg-white px-2 py-1 text-sm font-medium text-slate-700 focus:border-indigo-500 focus:outline-none"
        >
          {ROWS_PER_PAGE_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
        <span className="ml-2 text-slate-500">
          Showing <strong className="text-slate-800">{startIdx}</strong>–
          <strong className="text-slate-800">{endIdx}</strong> of{' '}
          <strong className="text-slate-800">{totalItems}</strong>
        </span>
      </div>

      <div className="flex items-center gap-1">
        <button
          type="button"
          disabled={currentPage <= 1 || isAll}
          onClick={() => onPageChange(currentPage - 1)}
          className="inline-flex items-center rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft className="h-4 w-4" />
          Prev
        </button>
        <span className="px-3 text-xs font-medium text-slate-700">
          Page {currentPage} of {totalPages}
        </span>
        <button
          type="button"
          disabled={currentPage >= totalPages || isAll}
          onClick={() => onPageChange(currentPage + 1)}
          className="inline-flex items-center rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Next
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
