import { useState, useEffect, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  PLATFORM_ORDER_STATUSES,
  USER_ROLES,
  type PlatformOrderStatus,
} from '@ms360/shared';

import { getErrorMessage } from '../../../shared/lib/zod-client';
import { Button, ConfirmDangerDialog, TextField } from '../../../shared/ui';
import { useAuthStore } from '../../auth/store/auth-store';
import {
  useDeletePlatformOrder,
  usePlatformOrder,
  useUpdatePlatformOrder,
} from '../hooks/use-platform-queries';
import { platformBase, type PlatformRouteMenu } from '../lib/platform-menu';

export function EditPlatformOrderPage({ menu }: { menu: PlatformRouteMenu }) {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const user = useAuthStore((state) => state.user);
  const isAdmin = user?.role === USER_ROLES.ADMIN;

  const { data: order, isLoading, error: fetchError } = usePlatformOrder(id ?? '');
  const updateMutation = useUpdatePlatformOrder();
  const deleteMutation = useDeletePlatformOrder();

  const [salePriceBs, setSalePriceBs] = useState('');
  const [costBs, setCostBs] = useState('');
  const [supplierTransactionRef, setSupplierTransactionRef] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [startsAt, setStartsAt] = useState('');
  const [durationDays, setDurationDays] = useState('30');
  const [status, setStatus] = useState<PlatformOrderStatus>(
    PLATFORM_ORDER_STATUSES.ACTIVE,
  );
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  useEffect(() => {
    if (order) {
      setSalePriceBs(String(order.salePriceBs));
      setCostBs(String(order.costBs));
      setSupplierTransactionRef(order.supplierTransactionRef);
      setWhatsapp(order.whatsapp ?? '');
      setStartsAt(order.startsAt);
      setDurationDays(String(order.durationDays));
      setStatus(order.status);
      setNotes(order.notes ?? '');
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

    const parsedCost = parseFloat(costBs);
    if (isNaN(parsedCost) || parsedCost < 0) {
      setError('El costo debe ser un número válido mayor o igual a 0');
      return;
    }

    const parsedDuration = parseInt(durationDays, 10);
    if (isNaN(parsedDuration) || parsedDuration < 1) {
      setError('La duración en días debe ser al menos 1 día');
      return;
    }

    try {
      await updateMutation.mutateAsync({
        id,
        dto: {
          salePriceBs: parsedPrice,
          costBs: parsedCost,
          supplierTransactionRef: supplierTransactionRef.trim(),
          whatsapp: whatsapp.trim() || undefined,
          startsAt,
          durationDays: parsedDuration,
          status,
          notes: notes.trim() || undefined,
        },
      });
      navigate(platformBase(menu));
    } catch (err) {
      setError(getErrorMessage(err, 'No se pudo actualizar el pedido'));
    }
  }

  async function handleDelete() {
    if (!id) return;
    try {
      await deleteMutation.mutateAsync(id);
      setIsDeleteDialogOpen(false);
      navigate(platformBase(menu));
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
        <Link to={platformBase(menu)}>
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
        <Link to={platformBase(menu)}>
          <Button variant="secondary">Volver a pedidos</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <Link
          to={platformBase(menu)}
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
          Modificá los precios, transacción y vigencia del pedido.
          Los cambios de precio se sincronizan automáticamente con la caja registradora.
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
            label="Costo registrado (Bs)"
            type="number"
            step="0.01"
            value={costBs}
            onChange={(e) => setCostBs(e.target.value)}
            required
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <TextField
            label="Nro. transacción proveedor / Código"
            value={supplierTransactionRef}
            onChange={(e) => setSupplierTransactionRef(e.target.value)}
            required
          />
          <TextField
            label="WhatsApp del cliente"
            value={whatsapp}
            onChange={(e) => setWhatsapp(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <TextField
            label="Fecha inicio (YYYY-MM-DD)"
            type="date"
            value={startsAt}
            onChange={(e) => setStartsAt(e.target.value)}
            required
          />
          <TextField
            label="Duración (días)"
            type="number"
            min="1"
            value={durationDays}
            onChange={(e) => setDurationDays(e.target.value)}
            required
          />
          <div className="space-y-1">
            <label className="block text-xs font-medium text-fg">
              Estado del pedido
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as PlatformOrderStatus)}
              className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              <option value={PLATFORM_ORDER_STATUSES.ACTIVE}>Activo</option>
              <option value={PLATFORM_ORDER_STATUSES.FAILED}>Falló</option>
              <option value={PLATFORM_ORDER_STATUSES.REFUNDED}>Reembolsado</option>
            </select>
          </div>
        </div>

        <div className="space-y-1">
          <label className="block text-xs font-medium text-fg">
            Notas adicionales
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={2}
            className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-fg placeholder:text-fg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          />
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-border">
          <Button
            type="button"
            variant="ghost"
            onClick={() => navigate(platformBase(menu))}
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
              y cualquier gasto de reembolso asociado de manera irreversible.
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
        title="¿Eliminar pedido de plataforma?"
        description={
          <span>
            Esta acción eliminará el pedido <strong>{order.skuName}</strong> ({order.supplierTransactionRef}).
            Se sincronizarán atómicamente la caja y los reportes financieros.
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
