import { Navigate, Route, Routes } from 'react-router-dom';

import { AccountDetailPage } from './account-detail-page';
import { AccountsListPage } from './accounts-list-page';
import { CreateAccountPage } from './create-account-page';
import { LookupPage } from './lookup-page';
import { RenewalsBoardPage } from './renewals-board-page';

export function PgsharpPlaceholderPage() {
  return <AccountsListPage />;
}

export function PgsharpRoutes() {
  return (
    <Routes>
      <Route index element={<AccountsListPage />} />
      <Route path="nueva" element={<CreateAccountPage />} />
      <Route path="renovaciones" element={<RenewalsBoardPage />} />
      <Route path="buscar" element={<LookupPage />} />
      <Route path=":id" element={<AccountDetailPage />} />
      <Route path="*" element={<Navigate to="/app/pgsharp" replace />} />
    </Routes>
  );
}
