import { Navigate, Route, Routes } from 'react-router-dom';

import { PlatformCatalogPage } from './catalog-page';
import { EditPlatformOrderPage } from './edit-order-page';
import { NewPlatformOrderPage } from './new-order-page';
import { PlatformOfferFormPage } from './offer-form-page';
import { PlatformOrdersPage } from './orders-page';
import { PlatformRefundPage } from './refund-page';
import { PlatformSkuFormPage } from './sku-form-page';
import { PlatformSupplierFormPage } from './supplier-form-page';
import type { PlatformRouteMenu } from '../lib/platform-menu';

function MenuRoutes({ menu }: { menu: PlatformRouteMenu }) {
  return (
    <Routes>
      <Route index element={<PlatformOrdersPage menu={menu} />} />
      <Route path="nueva" element={<NewPlatformOrderPage menu={menu} />} />
      <Route path="catalogo" element={<PlatformCatalogPage menu={menu} />} />
      <Route
        path="skus/nuevo"
        element={<PlatformSkuFormPage menu={menu} mode="create" />}
      />
      <Route
        path="skus/:id/editar"
        element={<PlatformSkuFormPage menu={menu} mode="edit" />}
      />
      <Route
        path="proveedores/nuevo"
        element={<PlatformSupplierFormPage menu={menu} mode="create" />}
      />
      <Route
        path="proveedores/:id/editar"
        element={<PlatformSupplierFormPage menu={menu} mode="edit" />}
      />
      <Route path="ofertas/nueva" element={<PlatformOfferFormPage menu={menu} />} />
      <Route
        path="pedidos/:id/editar"
        element={<EditPlatformOrderPage menu={menu} />}
      />
      <Route
        path="pedidos/:id/reembolso"
        element={<PlatformRefundPage menu={menu} />}
      />
      <Route path="*" element={<Navigate to={`/app/plataformas/${menu}`} replace />} />
    </Routes>
  );
}

export function PlatformRoutes() {
  return (
    <Routes>
      <Route path="streaming/*" element={<MenuRoutes menu="streaming" />} />
      <Route path="herramientas/*" element={<MenuRoutes menu="herramientas" />} />
      <Route
        path="*"
        element={<Navigate to="/app/plataformas/streaming" replace />}
      />
    </Routes>
  );
}
