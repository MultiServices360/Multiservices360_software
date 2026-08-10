import { Navigate, Route, Routes } from 'react-router-dom';

import { CompanyHubPage } from './company-hub-page';
import { CostSettingsPage } from './cost-settings-page';

export function SettingsRoutes() {
  return (
    <Routes>
      <Route index element={<CompanyHubPage />} />
      <Route path="costos" element={<CostSettingsPage />} />
      <Route path="*" element={<Navigate to="/app/settings" replace />} />
    </Routes>
  );
}
