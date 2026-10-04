import { FormEvent } from 'react';
import { normalizeCustomerUsername } from '@ms360/shared';

import { CustomerPicker, type CustomerListItem } from '../../customers';
import {
  Button,
  inputBaseClass,
  TextField,
  WhatsappPhoneInput,
} from '../../../shared/ui';
import type { GamingProduct } from '../api/pgsharp-api';

type AssignSlotFormProps = {
  selectedCustomer: CustomerListItem | null;
  customerName: string;
  customerWhatsapp: string;
  customerUsername: string;
  pricePaid: string;
  clientStartDate: string;
  productId: string;
  products: GamingProduct[];
  saving: boolean;
  onSelectCustomer: (customer: CustomerListItem) => void;
  onClearCustomer: () => void;
  onCustomerNameChange: (value: string) => void;
  onCustomerWhatsappChange: (value: string) => void;
  onCustomerUsernameChange: (value: string) => void;
  onPricePaidChange: (value: string) => void;
  onClientStartDateChange: (value: string) => void;
  onProductIdChange: (value: string) => void;
  onSubmit: (event: FormEvent) => void;
  onCancel: () => void;
};

export function AssignSlotForm({
  selectedCustomer,
  customerName,
  customerWhatsapp,
  customerUsername,
  pricePaid,
  clientStartDate,
  productId,
  products,
  saving,
  onSelectCustomer,
  onClearCustomer,
  onCustomerNameChange,
  onCustomerWhatsappChange,
  onCustomerUsernameChange,
  onPricePaidChange,
  onClientStartDateChange,
  onProductIdChange,
  onSubmit,
  onCancel,
}: AssignSlotFormProps) {
  const showNameField = !selectedCustomer;
  const showWhatsappField = !selectedCustomer || !selectedCustomer.whatsapp;
  const showUsernameField = !selectedCustomer || !selectedCustomer.username;
  const normalizedUsername = normalizeCustomerUsername(customerUsername);
  const advanceHint =
    selectedCustomer && selectedCustomer.advanceBalance > 0
      ? `Se usará el adelanto del perfil (${selectedCustomer.advanceBalance} Bs) al confirmar.`
      : undefined;

  return (
    <form
      className="w-full min-w-0 space-y-4 rounded-2xl border border-border/80 bg-surface p-4 shadow-[0_8px_28px_rgba(40,10,10,0.06)] sm:p-6"
      onSubmit={onSubmit}
    >
      <CustomerPicker
        selected={selectedCustomer}
        onSelect={onSelectCustomer}
        onClear={onClearCustomer}
        disabled={saving}
      />
      {showNameField ? (
        <TextField
          label="Nombre cliente"
          value={customerName}
          onChange={(e) => onCustomerNameChange(e.target.value)}
          placeholder="Juan"
          required
        />
      ) : null}
      {showWhatsappField ? (
        <label className="block space-y-1 text-sm">
          <span className="font-medium text-fg">WhatsApp</span>
          <WhatsappPhoneInput
            value={customerWhatsapp}
            onChange={onCustomerWhatsappChange}
          />
          <span className="block text-[12px] text-fg-muted">
            Elegí el país (bandera) y anotá solo el número. Se guarda como +591…
          </span>
        </label>
      ) : null}
      {showUsernameField ? (
        <TextField
          label="Usuario (para la próxima compra)"
          value={customerUsername}
          onChange={(e) => onCustomerUsernameChange(e.target.value)}
          placeholder="opcional, ej. juanperez"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          startAdornment={<span className="text-sm">@</span>}
          hint={
            normalizedUsername
              ? `Se guarda como @${normalizedUsername}`
              : 'Opcional. Dáselo al cliente para que lo dicte la próxima vez.'
          }
        />
      ) : null}
      <TextField
        label="Precio cobrado (Bs)"
        type="number"
        value={pricePaid}
        onChange={(e) => onPricePaidChange(e.target.value)}
        required
        hint={advanceHint}
      />
      <label className="block space-y-1 text-sm">
        <span className="font-medium text-fg">Fecha de inicio / adquisición</span>
        <input
          type="date"
          className={[inputBaseClass, 'h-10 px-3'].join(' ')}
          value={clientStartDate}
          onChange={(e) => onClientStartDateChange(e.target.value)}
          required
        />
        <span className="block text-[12px] text-fg-muted">
          Sincronizada con la fecha de inicio de la KEY para no descuadrar el ciclo del cliente.
        </span>
      </label>
      {products.length > 0 ? (
        <label className="block space-y-1 text-sm">
          <span className="font-medium text-fg">Producto</span>
          <select
            className={[inputBaseClass, 'h-10 px-3'].join(' ')}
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
      <div className="flex flex-wrap gap-2 pt-1">
        <Button type="submit" disabled={saving}>
          {saving ? 'Asignando…' : 'Confirmar venta'}
        </Button>
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancelar
        </Button>
      </div>
    </form>
  );
}
