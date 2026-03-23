import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';

import LandingPage from './pages/LandingPage';
import RoleSelect from './pages/auth/RoleSelect';
import LoginPage from './pages/auth/LoginPage';

import PatientHome from './pages/patient/PatientHome';
import PatientDashboard from './pages/patient/PatientDashboard';

import DoctorHome from './pages/doctor/DoctorHome';
import DoctorDashboard from './pages/doctor/DoctorDashboard';

import ReceptionistHome from './pages/receptionist/ReceptionistHome';
import ReceptionistDashboard from './pages/receptionist/ReceptionistDashboard';

import ChatButton from './components/ChatButton';

// ─── Protected Route ──────────────────────────────────────────────────────────
function ProtectedRoute({ children, allowedRole }) {
  const { user, loading } = useAuth();

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <p style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', fontSize: 13, letterSpacing: '0.1em' }} className="animate-pulse">
        AUTHENTICATING…
      </p>
    </div>
  );

  if (!user) return <Navigate to="/" replace />;

  if (allowedRole && user.role !== allowedRole) {
    const portals = { patient: '/patient', doctor: '/doctor', receptionist: '/receptionist' };
    return <Navigate to={portals[user.role] || '/'} replace />;
  }

  return (
    <>
      {children}
      <ChatButton />
    </>
  );
}

// ─── Home redirect after login ────────────────────────────────────────────────
function HomeRedirect() {
  const { user, loading } = useAuth();

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <p style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', fontSize: 13 }} className="animate-pulse">
        LOADING…
      </p>
    </div>
  );

  if (user) {
    // Send to their home page (not dashboard directly)
    const homes = { patient: '/patient', doctor: '/doctor', receptionist: '/receptionist' };
    return <Navigate to={homes[user.role] || '/select-portal'} replace />;
  }

  return <LandingPage />;
}

// ─── App Routes ───────────────────────────────────────────────────────────────
function AppRoutes() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<HomeRedirect />} />
      <Route path="/select-portal" element={<RoleSelect />} />
      <Route path="/login/:role" element={<LoginPage />} />

      {/* Patient routes */}
      <Route path="/patient" element={
        <ProtectedRoute allowedRole="patient"><PatientHome /></ProtectedRoute>
      } />
      <Route path="/patient/dashboard" element={
        <ProtectedRoute allowedRole="patient"><PatientDashboard /></ProtectedRoute>
      } />

      {/* Doctor routes */}
      <Route path="/doctor" element={
        <ProtectedRoute allowedRole="doctor"><DoctorHome /></ProtectedRoute>
      } />
      <Route path="/doctor/dashboard" element={
        <ProtectedRoute allowedRole="doctor"><DoctorDashboard /></ProtectedRoute>
      } />

      {/* Receptionist routes */}
      <Route path="/receptionist" element={
        <ProtectedRoute allowedRole="receptionist"><ReceptionistHome /></ProtectedRoute>
      } />
      <Route path="/receptionist/dashboard" element={
        <ProtectedRoute allowedRole="receptionist"><ReceptionistDashboard /></ProtectedRoute>
      } />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <Router>
          <AppRoutes />
        </Router>
      </SocketProvider>
    </AuthProvider>
  );
}
