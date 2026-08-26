import { Navigate, Route, Routes } from 'react-router-dom';
import { GAMING_BILLING_CYCLES } from '@ms360/shared';

import { AccountDetailPage } from './account-detail-page';
import { AccountsListPage } from './accounts-list-page';
import { AssignSlotPage } from './assign-slot-page';
import { CreateAccountPage } from './create-account-page';
import { EditSlotPage } from './edit-slot-page';
import { LookupPage } from './lookup-page';
import { MailboxesPage } from './mailboxes-page';
import { MigrateKeyPage } from './migrate-key-page';
import { PlansHubPage } from './plans-hub-page';
import { RenewalsBoardPage } from './renewals-board-page';

export function PgsharpPlaceholderPage() {
  return <PlansHubPage />;
}

export function PgsharpRoutes() {
  return (
    <Routes>
      <Route index element={<PlansHubPage />} />
      <Route
        path="mensual"
        element={
          <AccountsListPage billingCycle={GAMING_BILLING_CYCLES.MONTHLY} />
        }
      />
      <Route
        path="trimestral"
        element={
          <AccountsListPage billingCycle={GAMING_BILLING_CYCLES.QUARTERLY} />
        }
      />
      <Route path="nueva" element={<CreateAccountPage />} />
      <Route path="renovaciones" element={<RenewalsBoardPage />} />
      <Route path="correos" element={<MailboxesPage />} />
      <Route path="buscar" element={<LookupPage />} />
      <Route
        path=":id/slots/:deviceId/asignar"
        element={<AssignSlotPage />}
      />
      <Route
        path=":id/slots/:deviceId/editar"
        element={<EditSlotPage />}
      />
      <Route path=":id/migrar" element={<MigrateKeyPage />} />
      <Route path=":id" element={<AccountDetailPage />} />
      <Route path="*" element={<Navigate to="/app/pgsharp" replace />} />
    </Routes>
  );
}
