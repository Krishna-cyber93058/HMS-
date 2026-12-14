import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { HospitalProvider } from './context/HospitalContext';
import { ProtectedRoute } from './routes/ProtectedRoute';
import { DashboardLayout } from './components/layout/DashboardLayout';

// Public & Patient Pages
import { HomePage } from './pages/public/HomePage';
import { LoginPage } from './pages/public/LoginPage';
import { PatientPortalPage } from './pages/patient/PatientPortalPage';

// Dashboard Modules
import { Overview } from './pages/dashboard/Overview';
import { AppointmentsPage } from './pages/dashboard/AppointmentsPage';
import { DoctorEmrPage } from './pages/dashboard/DoctorEmrPage';
import { PatientsPage } from './pages/dashboard/PatientsPage';
import { WardsPage } from './pages/dashboard/WardsPage';
import { NursingPage } from './pages/dashboard/NursingPage';
import { LabPage } from './pages/dashboard/LabPage';
import { PharmacyPage } from './pages/dashboard/PharmacyPage';
import { EmergencyPage } from './pages/dashboard/EmergencyPage';
import { BillingPage } from './pages/dashboard/BillingPage';
import { StaffPage } from './pages/dashboard/StaffPage';
import { SettingsPage } from './pages/dashboard/SettingsPage';

export default function App() {
  return (
    <AuthProvider>
      <HospitalProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route
              path="/patient-portal"
              element={
                <ProtectedRoute moduleKey="patient-portal">
                  <PatientPortalPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route
                index
                element={
                  <ProtectedRoute moduleKey="overview">
                    <Overview />
                  </ProtectedRoute>
                }
              />
              <Route
                path="appointments"
                element={
                  <ProtectedRoute moduleKey="appointments">
                    <AppointmentsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="emr"
                element={
                  <ProtectedRoute moduleKey="emr">
                    <DoctorEmrPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="patients"
                element={
                  <ProtectedRoute moduleKey="patients">
                    <PatientsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="wards"
                element={
                  <ProtectedRoute moduleKey="wards">
                    <WardsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="nursing"
                element={
                  <ProtectedRoute moduleKey="nursing">
                    <NursingPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="lab"
                element={
                  <ProtectedRoute moduleKey="lab">
                    <LabPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="pharmacy"
                element={
                  <ProtectedRoute moduleKey="pharmacy">
                    <PharmacyPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="emergency"
                element={
                  <ProtectedRoute moduleKey="emergency">
                    <EmergencyPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="billing"
                element={
                  <ProtectedRoute moduleKey="billing">
                    <BillingPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="staff"
                element={
                  <ProtectedRoute moduleKey="staff">
                    <StaffPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="settings"
                element={
                  <ProtectedRoute moduleKey="settings">
                    <SettingsPage />
                  </ProtectedRoute>
                }
              />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </HospitalProvider>
    </AuthProvider>
  );
}
