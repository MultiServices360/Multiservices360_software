import { Navigate, Route, Routes } from 'react-router-dom';

import { CustomerAssignKeyPage } from './customer-assign-key-page';
import { CustomerFormPage } from './customer-form-page';
import { CustomerProfilePage } from './customer-profile-page';
import { CustomersPage } from './customers-page';

export function CustomersRoutes() {
  return (
    <Routes>
      <Route index element={<CustomersPage />} />
      <Route path="nuevo" element={<CustomerFormPage mode="create" />} />
      <Route path=":id/editar" element={<CustomerFormPage mode="edit" />} />
      <Route path=":id/asignar-key" element={<CustomerAssignKeyPage />} />
      <Route path=":id" element={<CustomerProfilePage />} />
      <Route path="*" element={<Navigate to="/app/clientes" replace />} />
    </Routes>
  );
}
