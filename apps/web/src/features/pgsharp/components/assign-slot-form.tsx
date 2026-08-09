import { FormEvent } from 'react';

import { WhatsappPhoneInput } from '../../../shared/ui/whatsapp-phone-input';
import type { GamingProduct } from '../api/pgsharp-api';

type AssignSlotFormProps = {
  customerName: string;
  customerWhatsapp: string;
  pricePaid: string;
  productId: string;
  products: GamingProduct[];
  saving: boolean;
  onCustomerNameChange: (value: string) => void;
  onCustomerWhatsappChange: (value: string) => void;
  onPricePaidChange: (value: string) => void;
  onProductIdChange: (value: string) => void;
  onSubmit: (event: FormEvent) => void;
  onCancel: () => void;
};

export function AssignSlotForm({
  customerName,
  customerWhatsapp,
  pricePaid,
  productId,
  products,
  saving,
  onCustomerNameChange,
  onCustomerWhatsappChange,
  onPricePaidChange,
  onProductIdChange,
  onSubmit,
  onCancel,
}: AssignSlotFormProps) {
  return (
    <form
      className="max-w-md space-y-3 rounded border border-slate-200 bg-white p-4"
      onSubmit={onSubmit}
    >
      <h2 className="text-lg font-semibold">Asignar slot</h2>
      <label className="block space-y-1 text-sm">
        <span className="font-medium">Nombre cliente</span>
        <input
          className="w-full rounded border border-slate-300 px-3 py-2"
          value={customerName}
          onChange={(e) => onCustomerNameChange(e.target.value)}
          placeholder="Juan"
          required
        />
      </label>
      <label className="block space-y-1 text-sm">
        <span className="font-medium">WhatsApp</span>
        <WhatsappPhoneInput
          value={customerWhatsapp}
          onChange={onCustomerWhatsappChange}
        />
        <span className="text-xs text-slate-500">
          Elegí el país (bandera) y anotá solo el número. Se guarda como +591…
        </span>
      </label>
      <label className="block space-y-1 text-sm">
        <span className="font-medium">Precio cobrado (Bs)</span>
        <input
          type="number"
          className="w-full rounded border border-slate-300 px-3 py-2"
          value={pricePaid}
          onChange={(e) => onPricePaidChange(e.target.value)}
          required
        />
      </label>
      {products.length > 0 ? (
        <label className="block space-y-1 text-sm">
          <span className="font-medium">Producto</span>
          <select
            className="w-full rounded border border-slate-300 px-3 py-2"
            value={productId}
            onChange={(e) => onProductIdChange(e.target.value)}
          >
            {products.map((product) => (
              <option key={product.id} value={product.id}>
                {product.name} (ref {product.salePrice})
              </option>
            ))}
          </select>
        </label>
      ) : null}
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={saving}
          className="rounded bg-slate-900 px-4 py-2 text-sm text-white disabled:opacity-60"
        >
          {saving ? 'Asignando…' : 'Confirmar venta'}
        </button>
        <button
          type="button"
          className="rounded border border-slate-300 px-4 py-2 text-sm"
          onClick={onCancel}
        >
          Cancelar
        </button>
      </div>
    </form>
  );
}
