import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { buildPgsharpWhatsAppTemplate } from '@ms360/shared';

import { useAuthStore } from '../../auth/store/auth-store';
import { useAppSettings } from '../../settings/hooks/use-app-settings';
import { getErrorMessage } from '../../../shared/lib/zod-client';
import { Button } from '../../../shared/ui';
import { AssignSlotForm } from '../components/assign-slot-form';
import {
  useAssignGamingSlot,
  useCreateGamingProduct,
  useGamingAccount,
  useGamingProducts,
} from '../hooks/use-pgsharp-queries';

export function AssignSlotPage() {
  const { id, deviceId } = useParams<{ id: string; deviceId: string }>();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);

  const {
    data: account,
    isLoading: accountLoading,
    error: accountError,
  } = useGamingAccount(id);
  const { data: products = [] } = useGamingProducts();
  const { data: settings } = useAppSettings();

  const assignMutation = useAssignGamingSlot();
  const createProductMutation = useCreateGamingProduct();

  const [customerName, setCustomerName] = useState('');
  const [customerWhatsapp, setCustomerWhatsapp] = useState('');
  const [pricePaid, setPricePaid] = useState('');
  const [defaultSlotPrice, setDefaultSlotPrice] = useState(22);
  const [productId, setProductId] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [claimId, setClaimId] = useState<string | null>(null);
  const [waCopy, setWaCopy] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!settings) return;
    setDefaultSlotPrice(settings.defaultSlotSalePriceBs);
    setPricePaid(String(settings.defaultSlotSalePriceBs));
  }, [settings]);

  useEffect(() => {
    if (!productId && products[0]) {
      setProductId(products[0].id);
    }
  }, [products, productId]);

  const device = account?.devices.find((d) => d.id === deviceId) ?? null;
  const saving = assignMutation.isPending || createProductMutation.isPending;
  const backHref = `/app/pgsharp/${id}`;

  async function ensureProduct(): Promise<string> {
    if (products.length > 0) return products[0]!.id;
    if (user?.role !== 'ADMIN') {
      throw new Error('No hay productos GAMING. Pedile a un admin que cree uno.');
    }
    const created = await createProductMutation.mutateAsync({
      name: 'PGSharp slot',
      platform: 'pgsharp',
      costPrice: account?.costPrice ?? defaultSlotPrice,
      salePrice: Number(pricePaid) || defaultSlotPrice,
    });
    setProductId(created.id);
    return created.id;
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!deviceId || !account) return;
    setError(null);
    try {
      const resolvedProductId = productId || (await ensureProduct());
      const result = await assignMutation.mutateAsync({
        deviceId,
        dto: {
          customerName,
          customerWhatsapp,
          pricePaid: Number(pricePaid),
          productId: resolvedProductId,
        },
      });
      setClaimId(result.claimId);
      setWaCopy(
        buildPgsharpWhatsAppTemplate({
          pgsharpKey: result.account.pgsharpKey,
          claimId: result.claimId,
          acquiredAt: new Date(),
        }),
      );
    } catch (err) {
      setError(getErrorMessage(err, 'No se pudo asignar el slot'));
    }
  }

  async function copyMessage() {
    if (!waCopy) return;
    await navigator.clipboard.writeText(waCopy);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  if (accountLoading && !account) {
    return <p className="px-1 text-sm text-fg-muted">Cargando…</p>;
  }

  if (!account || !device) {
    return (
      <div className="mx-auto w-full min-w-0 max-w-3xl space-y-6">
        <Link
          to={backHref}
          className="text-sm font-medium text-brand transition hover:opacity-80"
        >
          ← Volver a la KEY
        </Link>
        <p className="text-sm text-brand">
          {accountError
            ? getErrorMessage(accountError, 'No se pudo cargar la cuenta')
            : 'Slot no encontrado'}
        </p>
      </div>
    );
  }

  const planLabel = account.billingCycle === 'QUARTERLY' ? 'Trimestral' : 'Mensual';

  return (
    <div className="mx-auto w-full min-w-0 max-w-3xl space-y-6">
      <div>
        <Link
          to={backHref}
          className="text-sm font-medium text-brand transition hover:opacity-80"
        >
          ← Volver a la KEY
        </Link>
        <h1 className="mt-2 font-display text-[1.75rem] font-semibold tracking-tight text-fg sm:text-[2rem]">
          Asignar {device.deviceLabel.toLowerCase()}
        </h1>
        <p className="mt-1.5 text-sm text-fg-muted">
          {account.email} · {planLabel}
        </p>
      </div>

      {error ? <p className="text-sm text-brand">{error}</p> : null}

      {claimId && waCopy ? (
        <div className="w-full min-w-0 space-y-4 rounded-2xl border border-border/80 bg-surface p-4 shadow-[0_8px_28px_rgba(40,10,10,0.06)] sm:p-6">
          <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200">
            Slot asignado. Claim {claimId}
          </p>
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-fg">
                Mensaje WhatsApp
              </h2>
              <Button
                type="button"
                variant="secondary"
                onClick={() => void copyMessage()}
              >
                {copied ? 'Copiado' : 'Copiar'}
              </Button>
            </div>
            <pre className="whitespace-pre-wrap text-xs text-fg-muted">
              {waCopy}
            </pre>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              to={backHref}
              className="inline-flex items-center justify-center rounded-lg border border-brand bg-surface px-3 py-2 text-sm font-medium text-fg transition hover:bg-brand-soft"
            >
              ← Volver a la KEY
            </Link>
          </div>
        </div>
      ) : device.status === 'OCCUPIED' ? (
        <div className="w-full min-w-0 space-y-4 rounded-2xl border border-border/80 bg-surface p-4 shadow-[0_8px_28px_rgba(40,10,10,0.06)] sm:p-6">
          <p className="text-sm text-fg-muted">
            Este slot ya está ocupado. Si querés reasignarlo, primero liberá el
            slot desde el detalle de la KEY.
          </p>
          <Link
            to={backHref}
            className="inline-flex items-center justify-center rounded-lg border border-brand bg-surface px-3 py-2 text-sm font-medium text-fg transition hover:bg-brand-soft"
          >
            ← Volver a la KEY
          </Link>
        </div>
      ) : (
        <AssignSlotForm
          customerName={customerName}
          customerWhatsapp={customerWhatsapp}
          pricePaid={pricePaid}
          productId={productId}
          products={products}
          saving={saving}
          onCustomerNameChange={setCustomerName}
          onCustomerWhatsappChange={setCustomerWhatsapp}
          onPricePaidChange={setPricePaid}
          onProductIdChange={setProductId}
          onSubmit={(e) => void onSubmit(e)}
          onCancel={() => navigate(backHref)}
        />
      )}
    </div>
  );
}
