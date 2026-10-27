import { useState, useEffect, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  TOPUP_ORDER_STATUSES,
  USER_ROLES,
  type TopUpOrderStatus,
} from '@ms360/shared';

import { getErrorMessage } from '../../../shared/lib/zod-client';
import { Button, ConfirmDangerDialog, TextField } from '../../../shared/ui';
import { useAuthStore } from '../../auth/store/auth-store';
import {
  useDeleteTopUpOrder,
  useTopUpOrder,
  useUpdateTopUpOrder,
} from '../hooks/use-topup-queries';

export function EditTopUpOrderPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const user = useAuthStore((state) => state.user);
  const isAdmin = user?.role === USER_ROLES.ADMIN;

  const { data: order, isLoading, error: fetchError } = useTopUpOrder(id ?? '');
  const updateMutation = useUpdateTopUpOrder();
  const deleteMutation = useDeleteTopUpOrder();

  const [salePriceBs, setSalePriceBs] = useState('');
  const [costUsd, setCostUsd] = useState('');
  const [supplierName, setSupplierName] = useState('');
  const [customerWhatsapp, setCustomerWhatsapp] = useState('');
  const [trainerNickname, setTrainerNickname] = useState('');
  const [ptcUsername, setPtcUsername] = useState('');
  const [claimId, setClaimId] = useState('');
  const [status, setStatus] = useState<TopUpOrderStatus>(
    TOPUP_ORDER_STATUSES.PENDING,
  );
  const [error, setError] = useState<string | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  useEffect(() => {
    if (order) {
      setSalePriceBs(String(order.salePriceBs));
      setCostUsd(String(order.costUsd));
      setSupplierName(order.supplierName);
      setCustomerWhatsapp(order.customerWhatsapp);
      setTrainerNickname(order.trainerNickname ?? '');
      setPtcUsername(order.ptcUsername ?? '');
      setClaimId(order.claimId ?? '');
      setStatus(order.status);
    }
  }, [order]);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!id) return;
    setError(null);

    const parsedPrice = parseFloat(salePriceBs);
    if (isNaN(parsedPrice) || parsedPrice < 0) {
      setError('El precio de venta debe ser un número válido mayor o igual a 0');
      return;
    }

    const parsedCost = parseFloat(costUsd);
    if (isNaN(parsedCost) || parsedCost < 0) {
      setError('El costo en USD debe ser un número válido mayor o igual a 0');
      return;
    }

    if (!customerWhatsapp.trim()) {
      setError('El WhatsApp del cliente es requerido');
      return;
    }

    try {
      await updateMutation.mutateAsync({
        id,
        dto: {
          salePriceBs: parsedPrice,
          costUsd: parsedCost,
          customerWhatsapp: customerWhatsapp.trim(),
          trainerNickname: trainerNickname.trim() || undefined,
          ptcUsername: ptcUsername.trim() || undefined,
          status,
        },
      });
      navigate('/app/topups');
    } catch (err) {
      setError(getErrorMessage(err, 'No se pudo actualizar el pedido'));
    }
  }

  async function handleDelete() {
    if (!id) return;
    try {
      await deleteMutation.mutateAsync(id);
      setIsDeleteDialogOpen(false);
      navigate('/app/topups');
    } catch (err) {
      setError(getErrorMessage(err, 'No se pudo eliminar el pedido'));
    }
  }

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-xl space-y-4 py-8 text-center">
        <h1 className="font-display text-xl font-semibold text-fg">Acceso restringido</h1>
        <p className="text-sm text-fg-muted">
          Solo los administradores pueden editar o eliminar pedidos registrados.
        </p>
        <Link to="/app/topups">
          <Button variant="secondary">Volver a pedidos</Button>
        </Link>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="mx-auto max-w-xl py-12 text-center text-sm text-fg-muted">
        Cargando datos del pedido…
      </div>
    );
  }

  if (fetchError || !order) {
    return (
      <div className="mx-auto max-w-xl space-y-4 py-8 text-center">
        <h1 className="font-display text-xl font-semibold text-fg">Pedido no encontrado</h1>
        <p className="text-sm text-fg-muted">
          El pedido no existe o fue eliminado previamente.
        </p>
        <Link to="/app/topups">
          <Button variant="secondary">Volver a pedidos</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <Link
          to="/app/topups"
          className="text-xs font-medium text-brand hover:underline inline-flex items-center gap-1"
        >
          ← Volver a pedidos
        </Link>
        <span className="font-mono text-xs text-fg-muted">
          ID: {order.id.slice(0, 10)}…
        </span>
      </div>

      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-fg">
          Editar pedido: {order.skuName}
        </h1>
        <p className="mt-1 text-sm text-fg-muted">
          Modificá los precios, estado y credenciales del pedido. Los cambios de precio
          se sincronizan automáticamente con la caja registradora.
        </p>
      </div>

      {error ? (
        <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-600 dark:text-red-400">
          {error}
        </div>
      ) : null}

      <form
        onSubmit={onSubmit}
        className="space-y-5 rounded-2xl border border-border bg-surface p-6 shadow-xs"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <TextField
            label="Precio de venta (Bs)"
            type="number"
            step="0.01"
            value={salePriceBs}
            onChange={(e) => setSalePriceBs(e.target.value)}
            required
          />
          <TextField
            label="Costo proveedor (USD)"
            type="number"
            step="0.01"
            value={costUsd}
            onChange={(e) => setCostUsd(e.target.value)}
            required
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <TextField
            label="WhatsApp del cliente"
            value={customerWhatsapp}
            onChange={(e) => setCustomerWhatsapp(e.target.value)}
            required
          />
          <TextField
            label="Proveedor"
            value={supplierName}
            onChange={(e) => setSupplierName(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <TextField
            label="Nombre de entrenador Pokémon GO"
            value={trainerNickname}
            onChange={(e) => setTrainerNickname(e.target.value)}
          />
          <TextField
            label="Usuario PTC"
            value={ptcUsername}
            onChange={(e) => setPtcUsername(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <TextField
            label="Nro. de Reclamo (opcional)"
            value={claimId}
            onChange={(e) => setClaimId(e.target.value)}
          />
          <div className="space-y-1">
            <label className="block text-xs font-medium text-fg">
              Estado de entrega
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as TopUpOrderStatus)}
              className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              <option value={TOPUP_ORDER_STATUSES.PENDING}>Pendiente</option>
              <option value={TOPUP_ORDER_STATUSES.DELIVERED}>Entregadas</option>
              <option value={TOPUP_ORDER_STATUSES.FAILED}>No se hizo</option>
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-border">
          <Button
            type="button"
            variant="ghost"
            onClick={() => navigate('/app/topups')}
          >
            Cancelar
          </Button>

          <Button
            type="submit"
            disabled={updateMutation.isPending}
          >
            {updateMutation.isPending ? 'Guardando…' : 'Guardar cambios'}
          </Button>
        </div>
      </form>

      {/* Danger Zone */}
      <div className="rounded-2xl border border-red-500/30 bg-red-500/5 p-5 space-y-3">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-sm font-semibold text-red-600 dark:text-red-400">
              Zona de peligro: Eliminar pedido
            </h3>
            <p className="mt-1 text-xs text-fg-muted">
              Al eliminar este pedido, también se eliminará la venta asociada en la caja
              y los registros financieros de manera irreversible.
            </p>
          </div>
          <Button
            variant="danger"
            onClick={() => setIsDeleteDialogOpen(true)}
            disabled={deleteMutation.isPending}
          >
            Eliminar pedido
          </Button>
        </div>
      </div>

      <ConfirmDangerDialog
        open={isDeleteDialogOpen}
        title="¿Eliminar pedido de PokéMonedas?"
        description={
          <span>
            Esta acción eliminará el pedido <strong>{order.skuName}</strong> ({order.customerWhatsapp}).
            Si este pedido ya generó una venta en caja, la venta será eliminada atómicamente.
          </span>
        }
        confirmLabel="Sí, eliminar pedido"
        isConfirming={deleteMutation.isPending}
        onConfirm={handleDelete}
        onClose={() => setIsDeleteDialogOpen(false)}
      />
    </div>
  );
}
