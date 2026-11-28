import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './routes/ProtectedRoute';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import VerifyPage from './pages/VerifyPage';

import ApplicantDashboardPage from './pages/applicant/ApplicantDashboardPage';
import ApplicantInstrumentsPage from './pages/applicant/ApplicantInstrumentsPage';
import ApplicantRequestsPage from './pages/applicant/ApplicantRequestsPage';
import ApplicantCertificatesPage from './pages/applicant/ApplicantCertificatesPage';

import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminRequestsPage from './pages/admin/AdminRequestsPage';
import AdminInspectorsPage from './pages/admin/AdminInspectorsPage';
import AdminCertificatesPage from './pages/admin/AdminCertificatesPage';
import AdminAuditLogsPage from './pages/admin/AdminAuditLogsPage';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div className="min-h-screen flex flex-col">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/verify" element={<VerifyPage />} />
              <Route path="/verify/:certNo" element={<VerifyPage />} />

              {/* Applicant Portal */}
              <Route
                path="/applicant/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['APPLICANT']}>
                    <ApplicantDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/applicant/instruments"
                element={
                  <ProtectedRoute allowedRoles={['APPLICANT']}>
                    <ApplicantInstrumentsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/applicant/requests"
                element={
                  <ProtectedRoute allowedRoles={['APPLICANT']}>
                    <ApplicantRequestsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/applicant/certificates"
                element={
                  <ProtectedRoute allowedRoles={['APPLICANT']}>
                    <ApplicantCertificatesPage />
                  </ProtectedRoute>
                }
              />

              {/* Admin Console */}
              <Route
                path="/admin/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN']}>
                    <AdminDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/requests"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN']}>
                    <AdminRequestsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/inspectors"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN']}>
                    <AdminInspectorsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/certificates"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN']}>
                    <AdminCertificatesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/audit-logs"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN']}>
                    <AdminAuditLogsPage />
                  </ProtectedRoute>
                }
              />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: '#FFFFFF',
                color: '#1C1E24',
                border: '1px solid #E5E4DF',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)',
              },
            }}
          />
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
}
