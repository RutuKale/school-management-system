import React, { useEffect, useMemo, useState } from 'react';
import { UserPlus, Trash2, Download, Upload } from 'lucide-react';
import { COLLECTIONS } from '../utils/constants';
import {
  subscribeCollection,
  addRecord,
  deleteRecord,
  exportAllCollections,
  restoreAllCollections,
} from '../services/dataService';
import PaginationControls from '../components/PaginationControls';

export default function UsersAndBackup() {
  const [users, setUsers] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [newUser, setNewUser] = useState({ name: '', email: '', role: 'Clerk' });
  const [backupMessage, setBackupMessage] = useState('');

  useEffect(() => {
    return subscribeCollection(COLLECTIONS.PORTAL_USERS, setUsers);
  }, []);

  const paginated = useMemo(() => {
    if (rowsPerPage === 'All') return users;
    const start = (currentPage - 1) * Number(rowsPerPage);
    return users.slice(start, start + Number(rowsPerPage));
  }, [users, currentPage, rowsPerPage]);

  const handleAddUser = async (e) => {
    e.preventDefault();
    await addRecord(COLLECTIONS.PORTAL_USERS, newUser);
    setNewUser({ name: '', email: '', role: 'Clerk' });
  };

  const handleBackup = async () => {
    const data = await exportAllCollections();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sadguru-portal-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupMessage('Backup downloaded successfully.');
  };

  const handleRestore = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      await restoreAllCollections(parsed);
      setBackupMessage('Data restored successfully from backup.');
    } catch (err) {
      setBackupMessage(`Restore failed: ${err.message}`);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">User Management & Backup</h1>
        <p className="text-xs text-slate-500">
          Manage portal staff accounts and backup/restore Firestore collections.
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-3 text-sm font-semibold text-slate-800">Backup & Restore</h2>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleBackup}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            <Download className="h-4 w-4" />
            Download Full JSON Backup
          </button>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
            <Upload className="h-4 w-4" />
            Restore from JSON
            <input type="file" accept="application/json" onChange={handleRestore} className="hidden" />
          </label>
        </div>
        {backupMessage && (
          <p className="mt-2 text-xs font-medium text-emerald-700">{backupMessage}</p>
        )}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-3 text-sm font-semibold text-slate-800">Add Portal User</h2>
        <form onSubmit={handleAddUser} className="grid grid-cols-1 gap-3 sm:grid-cols-4">
          <input
            type="text"
            required
            placeholder="Full Name"
            value={newUser.name}
            onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
          />
          <input
            type="email"
            required
            placeholder="Email Address"
            value={newUser.email}
            onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
          />
          <select
            value={newUser.role}
            onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
          >
            <option value="Admin">Admin</option>
            <option value="Clerk">Clerk</option>
            <option value="Accountant">Accountant</option>
          </select>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
          >
            <UserPlus className="h-4 w-4" />
            Add User
          </button>
        </form>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 uppercase">
              <tr>
                <th className="px-3 py-2.5">Sr. No.</th>
                <th className="px-3 py-2.5">Name</th>
                <th className="px-3 py-2.5">Email</th>
                <th className="px-3 py-2.5">Role</th>
                <th className="px-3 py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-slate-500">
                    No portal users added yet.
                  </td>
                </tr>
              ) : (
                paginated.map((u, idx) => {
                  const srNo =
                    rowsPerPage === 'All'
                      ? idx + 1
                      : (currentPage - 1) * Number(rowsPerPage) + idx + 1;
                  return (
                    <tr key={u.id} className="hover:bg-slate-50">
                      <td className="px-3 py-2">{srNo}</td>
                      <td className="px-3 py-2 font-semibold">{u.name}</td>
                      <td className="px-3 py-2">{u.email}</td>
                      <td className="px-3 py-2">{u.role}</td>
                      <td className="px-3 py-2 text-right">
                        <button
                          type="button"
                          onClick={() => deleteRecord(COLLECTIONS.PORTAL_USERS, u.id)}
                          className="rounded p-1 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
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
          totalItems={users.length}
          currentPage={currentPage}
          rowsPerPage={rowsPerPage}
          onPageChange={setCurrentPage}
          onRowsPerPageChange={setRowsPerPage}
        />
      </div>
    </div>
  );
}
