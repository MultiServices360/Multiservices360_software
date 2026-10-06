import { Navigate, Route, Routes } from 'react-router-dom';

import {
  ChangePasswordPage,
  ForgotPasswordPage,
  LoginPage,
  ResetPasswordPage,
  VerifyEmailPage,
} from '../features/auth';
import { StaffFormPage, StaffPage } from '../features/staff';
import { SettingsRoutes } from '../features/settings';
import { PgsharpRoutes } from '../features/pgsharp';
import { FinanceHubPage } from '../features/finance';
import { TopUpRoutes } from '../features/topup';
import { PlatformRoutes } from '../features/platforms';
import { CustomersRoutes } from '../features/customers';

import { AdminShell } from './layout/admin-shell';
import { ProtectedRoute } from './layout/protected-route';
import { HomePage } from './pages/home-page';

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/verify-email" element={<VerifyEmailPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route path="/change-password" element={<ChangePasswordPage />} />
      <Route path="/dashboard" element={<Navigate to="/app" replace />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/app" element={<AdminShell />}>
          <Route index element={<HomePage />} />
          <Route path="finanzas" element={<FinanceHubPage />} />
          <Route path="staff" element={<StaffPage />} />
          <Route path="staff/nuevo" element={<StaffFormPage mode="create" />} />
          <Route
            path="staff/:id/editar"
            element={<StaffFormPage mode="edit" />}
          />
          <Route path="settings/*" element={<SettingsRoutes />} />
          <Route path="pgsharp/*" element={<PgsharpRoutes />} />
          <Route path="topups/*" element={<TopUpRoutes />} />
          <Route path="plataformas/*" element={<PlatformRoutes />} />
          <Route path="clientes/*" element={<CustomersRoutes />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/app" replace />} />
    </Routes>
  );
}
