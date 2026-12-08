import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import {
  Users,
  Wallet,
  Award,
  FileText,
  Receipt,
  BarChart3,
  ShieldCheck,
  ExternalLink,
  GraduationCap,
} from 'lucide-react';
import { COLLEGE_INFO } from '../utils/constants';
import { isFirebaseConfigured } from '../firebase';

const navItems = [
  { to: '/admin/students', label: 'Student Details', icon: Users },
  { to: '/admin/balance-sheet', label: 'Balance Sheet', icon: Wallet },
  { to: '/admin/bonafide', label: 'Bonafide Cert.', icon: Award },
  { to: '/admin/tc', label: 'Transfer Cert. (TC)', icon: FileText },
  { to: '/admin/receipts', label: 'Fee Receipts', icon: Receipt },
  { to: '/admin/reports', label: 'Reports & Charts', icon: BarChart3 },
  { to: '/admin/users-backup', label: 'Users & Backup', icon: ShieldCheck },
];

export default function AdminLayout() {
  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50">
      <aside className="no-print w-full md:w-64 bg-slate-900 text-slate-100 flex-shrink-0">
        <div className="p-4 border-b border-slate-800 flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs font-bold leading-tight">{COLLEGE_INFO.name}</div>
            <div className="text-[10px] text-slate-400">Admin Portal</div>
          </div>
        </div>

        <nav className="p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium transition ${
                    isActive
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`
                }
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="p-3 mt-auto border-t border-slate-800 space-y-2">
          <a
            href="/student-form"
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-between rounded-lg bg-slate-800 px-3 py-2 text-xs text-slate-200 hover:bg-slate-700"
          >
            <span>Public Admission Form</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <div className="px-2 text-[10px] text-slate-400">
            Storage:{' '}
            <span className={isFirebaseConfigured ? 'text-emerald-400' : 'text-amber-400'}>
              {isFirebaseConfigured ? 'Firebase Firestore' : 'Local Demo Mode'}
            </span>
          </div>
        </div>
      </aside>

      <main className="flex-1 p-4 md:p-6 overflow-x-hidden">
        <Outlet />
      </main>
    </div>
  );
}
