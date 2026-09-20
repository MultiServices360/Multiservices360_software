import { FormEvent, useEffect, useRef, useState } from 'react';
import {
  Link,
  useNavigate,
  useParams,
  useSearchParams,
} from 'react-router-dom';
import {
  addCalendarMonths,
  computeKeyCostBs,
  PGSHARP_RENEW_MONTHS,
} from '@ms360/shared';

import { useAuthStore } from '../../auth/store/auth-store';
import { useAppSettings } from '../../settings/hooks/use-app-settings';
import { getErrorMessage } from '../../../shared/lib/zod-client';
import { Button } from '../../../shared/ui/button';
import { SegmentedControl } from '../../../shared/ui/segmented-control';
import { KeySearchSelect } from '../components/key-search-select';
import {
  MigrateKeyForm,
  NEW_MAILBOX_OPTION,
} from '../components/migrate-key-form';
import {
  useCreateGamingProduct,
  useGamingAccount,
  useGamingMailboxes,
  useGamingProducts,
  useMigratePayers,
  useMigratePayersToExistingKey,
} from '../hooks/use-pgsharp-queries';

type MigrationMode = 'new' | 'existing';

const MODE_OPTIONS = [
  { value: 'new' as const, label: 'Crear Nueva KEY' },
  { value: 'existing' as const, label: 'KEY Existente' },
];

export function MigrateKeyPage() {
  const { id } = useParams<{ id: string }>();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);

  const selected = (params.get('slots') ?? '').split(',').filter(Boolean);

  const {
    data: account,
    isLoading: accountLoading,
    error: accountError,
  } = useGamingAccount(id);
  const { data: mailboxes = [], isLoading: mailboxesLoading } =
    useGamingMailboxes();
  const { data: products = [] } = useGamingProducts();
  const { data: settings } = useAppSettings();

  const migrateNewMutation = useMigratePayers();
  const migrateExistingMutation = useMigratePayersToExistingKey();
  const createProductMutation = useCreateGamingProduct();

  const [mode, setMode] = useState<MigrationMode>('new');
  const [targetAccountId, setTargetAccountId] = useState('');
  const [newKey, setNewKey] = useState('');
  const [mailboxChoice, setMailboxChoice] = useState(NEW_MAILBOX_OPTION);
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newStart, setNewStart] = useState('');
  const [newEnd, setNewEnd] = useState('');
  const [newCostUsd, setNewCostUsd] = useState('5');
  const [newRate, setNewRate] = useState('');
  const [newCost, setNewCost] = useState('');
  const [newCostManual, setNewCostManual] = useState(false);
  const [productId, setProductId] = useState('');
  const [error, setError] = useState<string | null>(null);
  const initialized = useRef(false);

  useEffect(() => {
    if (!settings) return;
    setNewCostUsd(String(settings.defaultKeyCostUsd));
    setNewRate(String(settings.usdBolivianoRate));
    if (settings.usdBolivianoRate > 0) {
      setNewCost(
        String(
          computeKeyCostBs(
            settings.defaultKeyCostUsd,
            settings.usdBolivianoRate,
          ),
        ),
      );
    }
  }, [settings]);

  useEffect(() => {
    if (newCostManual) return;
    const usd = Number(newCostUsd);
    const rate = Number(newRate);
    if (
      !Number.isFinite(usd) ||
      !Number.isFinite(rate) ||
      usd <= 0 ||
      rate <= 0
    ) {
      return;
    }
    setNewCost(String(computeKeyCostBs(usd, rate)));
  }, [newCostUsd, newRate, newCostManual]);

  useEffect(() => {
    if (!productId && products[0]) {
      setProductId(products[0].id);
    }
  }, [products, productId]);

  useEffect(() => {
    if (initialized.current || !account || mailboxesLoading) return;
    initialized.current = true;
    const match = mailboxes.find(
      (mailbox) =>
        mailbox.isActive &&
        mailbox.email.toLowerCase() === account.email.toLowerCase(),
    );
    const firstActive = mailboxes.find((mailbox) => mailbox.isActive);
    setMailboxChoice(match?.id ?? firstActive?.id ?? NEW_MAILBOX_OPTION);
    setNewEmail(account.email);
    const start = new Date();
    const renewMonths = PGSHARP_RENEW_MONTHS[account.billingCycle] ?? 1;
    setNewStart(start.toISOString().slice(0, 10));
    setNewEnd(addCalendarMonths(start, renewMonths).toISOString().slice(0, 10));
  }, [account, mailboxes, mailboxesLoading]);

  const saving =
    migrateNewMutation.isPending ||
    migrateExistingMutation.isPending ||
    createProductMutation.isPending;
  const backHref = `/app/pgsharp/${id}`;

  async function ensureProduct(): Promise<string> {
    if (products.length > 0) return products[0]!.id;
    if (user?.role !== 'ADMIN') {
      throw new Error(
        'No hay productos GAMING. Pedile a un admin que cree uno.',
      );
    }
    const fallbackPrice = settings?.defaultSlotSalePriceBs ?? 22;
    const created = await createProductMutation.mutateAsync({
      name: 'PGSharp slot',
      platform: 'pgsharp',
      costPrice: account?.costPrice ?? fallbackPrice,
      salePrice: fallbackPrice,
    });
    setProductId(created.id);
    return created.id;
  }

  async function onSubmitNew(event: FormEvent) {
    event.preventDefault();
    if (!id || !account || selected.length === 0) return;
    setError(null);
    try {
      const resolvedProductId = productId || (await ensureProduct());
      const isNewMailbox = mailboxChoice === NEW_MAILBOX_OPTION;
      const gmailFields = isNewMailbox
        ? { email: newEmail, password: newPassword }
        : { mailboxId: mailboxChoice };
      const result = await migrateNewMutation.mutateAsync({
        id,
        dto: {
          payerDeviceIds: selected,
          pgsharpKey: newKey,
          ...gmailFields,
          accountStartDate: new Date(newStart),
          accountEndDate: new Date(newEnd),
          costUsd: Number(newCostUsd),
          exchangeRateBs: Number(newRate),
          costPrice: Number(newCost),
          productId: resolvedProductId,
          maxDevices: 3,
        },
      });
      navigate(`/app/pgsharp/${result.newAccount.id}`);
    } catch (err) {
      setError(getErrorMessage(err, 'No se pudo migrar a la nueva KEY'));
    }
  }

  async function onSubmitExisting(event: FormEvent) {
    event.preventDefault();
    if (!id || !targetAccountId || selected.length === 0) return;
    setError(null);
    try {
      const resolvedProductId = productId || (await ensureProduct());
      const result = await migrateExistingMutation.mutateAsync({
        id,
        dto: {
          targetAccountId,
          payerDeviceIds: selected,
          productId: resolvedProductId,
        },
      });
      navigate(`/app/pgsharp/${result.newAccount.id}`);
    } catch (err) {
      setError(getErrorMessage(err, 'No se pudo migrar a la KEY existente'));
    }
  }

  if (accountLoading && !account) {
    return <p className="px-1 text-sm text-fg-muted">Cargando…</p>;
  }

  if (!account) {
    return (
      <div className="mx-auto w-full min-w-0 max-w-3xl space-y-6">
        <Link
          to="/app/pgsharp"
          className="text-sm font-medium text-brand transition hover:opacity-80"
        >
          ← Volver a PGSharp
        </Link>
        <p className="text-sm text-brand">
          {accountError
            ? getErrorMessage(accountError, 'No se pudo cargar la cuenta')
            : 'Cuenta no encontrada'}
        </p>
      </div>
    );
  }

  if (selected.length === 0) {
    return (
      <div className="mx-auto w-full min-w-0 max-w-3xl space-y-6">
        <Link
          to={backHref}
          className="text-sm font-medium text-brand transition hover:opacity-80"
        >
          ← Volver a la KEY
        </Link>
        <p className="text-sm text-fg-muted">
          No seleccionaste slots. Marcá solo los slots que pagan y volvé a
          intentar.
        </p>
      </div>
    );
  }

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
          Migración de Slots ({selected.length} seleccionado
          {selected.length === 1 ? '' : 's'})
        </h1>
        <p className="mt-1.5 text-sm text-fg-muted">
          Pasa a los clientes pagantes a una nueva licencia o redirígelos a una
          KEY activa existente.
        </p>
      </div>

      <div className="flex items-center">
        <SegmentedControl
          ariaLabel="Seleccionar modo de migración"
          options={MODE_OPTIONS}
          value={mode}
          onChange={setMode}
        />
      </div>

      {error ? <p className="text-sm text-brand">{error}</p> : null}

      {mode === 'new' ? (
        <MigrateKeyForm
          newKey={newKey}
          mailboxChoice={mailboxChoice}
          mailboxes={mailboxes}
          mailboxesLoading={mailboxesLoading}
          newEmail={newEmail}
          newPassword={newPassword}
          newStart={newStart}
          newEnd={newEnd}
          newCostUsd={newCostUsd}
          newRate={newRate}
          newCost={newCost}
          saving={saving}
          onNewKeyChange={setNewKey}
          onMailboxChoiceChange={setMailboxChoice}
          onNewEmailChange={setNewEmail}
          onNewPasswordChange={setNewPassword}
          onNewStartChange={setNewStart}
          onNewEndChange={setNewEnd}
          onNewCostUsdChange={setNewCostUsd}
          onNewRateChange={setNewRate}
          onNewCostChange={setNewCost}
          onCostManualEdit={() => setNewCostManual(true)}
          onCostAutoEdit={() => setNewCostManual(false)}
          onSubmit={(e) => void onSubmitNew(e)}
          onCancel={() => navigate(backHref)}
        />
      ) : (
        <form onSubmit={(e) => void onSubmitExisting(e)} className="space-y-5">
          <KeySearchSelect
            billingCycle={account.billingCycle}
            excludeAccountId={account.id}
            minAvailableSlots={selected.length}
            selectedAccountId={targetAccountId}
            onSelect={(acc) => setTargetAccountId(acc?.id ?? '')}
          />

          <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => navigate(backHref)}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={!targetAccountId || saving}
              className="inline-flex items-center gap-1.5"
            >
              {saving
                ? 'Migrando slots…'
                : `Migrar ${selected.length} slot(s) a KEY existente`}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
