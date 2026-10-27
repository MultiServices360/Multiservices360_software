import { Navigate, Route, Routes } from 'react-router-dom';

import { TopUpComparePage } from './compare-page';
import { EditTopUpOrderPage } from './edit-order-page';
import { NewTopUpOrderPage } from './new-order-page';
import { TopUpOfferFormPage } from './offer-form-page';
import { TopUpOfferListPage } from './offer-list-page';
import { TopUpOrdersPage } from './orders-page';
import { TopUpSkuFormPage } from './sku-form-page';
import { TopUpSkuListPage } from './sku-list-page';
import { TopUpSupplierFormPage } from './supplier-form-page';
import { TopUpSupplierListPage } from './supplier-list-page';

export function TopUpRoutes() {
  return (
    <Routes>
      <Route index element={<TopUpOrdersPage />} />
      <Route path="nueva" element={<NewTopUpOrderPage />} />
      <Route path="pedidos/:id/editar" element={<EditTopUpOrderPage />} />
      <Route path="comparar" element={<TopUpComparePage />} />
      <Route path="skus" element={<TopUpSkuListPage />} />
      <Route path="skus/nuevo" element={<TopUpSkuFormPage mode="create" />} />
      <Route path="skus/:id/editar" element={<TopUpSkuFormPage mode="edit" />} />
      <Route path="proveedores" element={<TopUpSupplierListPage />} />
      <Route
        path="proveedores/nuevo"
        element={<TopUpSupplierFormPage mode="create" />}
      />
      <Route
        path="proveedores/:id/editar"
        element={<TopUpSupplierFormPage mode="edit" />}
      />
      <Route path="ofertas" element={<TopUpOfferListPage />} />
      <Route
        path="ofertas/nueva"
        element={<TopUpOfferFormPage mode="create" />}
      />
      <Route
        path="ofertas/:id/editar"
        element={<TopUpOfferFormPage mode="edit" />}
      />
      <Route path="*" element={<Navigate to="/app/topups" replace />} />
    </Routes>
  );
}
