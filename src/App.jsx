import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import PublicAdmissionForm from './pages/PublicAdmissionForm';
import AdminLayout from './components/AdminLayout';
import StudentDetails from './pages/StudentDetails';
import BalanceSheet from './pages/BalanceSheet';
import BonafideCertificate from './pages/BonafideCertificate';
import TransferCertificate from './pages/TransferCertificate';
import FeeReceipts from './pages/FeeReceipts';
import Reports from './pages/Reports';
import UsersAndBackup from './pages/UsersAndBackup';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/student-form" element={<PublicAdmissionForm />} />
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Navigate to="students" replace />} />
          <Route path="students" element={<StudentDetails />} />
          <Route path="balance-sheet" element={<BalanceSheet />} />
          <Route path="bonafide" element={<BonafideCertificate />} />
          <Route path="tc" element={<TransferCertificate />} />
          <Route path="receipts" element={<FeeReceipts />} />
          <Route path="reports" element={<Reports />} />
          <Route path="users-backup" element={<UsersAndBackup />} />
        </Route>
        <Route path="*" element={<Navigate to="/admin/students" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
