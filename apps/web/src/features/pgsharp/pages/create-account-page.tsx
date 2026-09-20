import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  addCalendarMonths,
  computeKeyCostBs,
  GAMING_BILLING_CYCLES,
  PGSHARP_KEY_COST_USD,
  PGSHARP_RENEW_MONTHS,
  type GamingBillingCycle,
} from '@ms360/shared';

import { useAppSettings } from '../../settings/hooks/use-app-settings';
import { getErrorMessage } from '../../../shared/lib/zod-client';
import {
  useCreateGamingAccount,
  useGamingMailboxes,
} from '../hooks/use-pgsharp-queries';

const SELECT_MAILBOX = '';
const NEW_MAILBOX = '__new__';

/** Parse `YYYY-MM-DD` as UTC noon (avoids local TZ shifting the calendar day). */
function parseDateInput(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  const yearStr = match?.[1];
  const monthStr = match?.[2];
  const dayStr = match?.[3];
  if (!yearStr || !monthStr || !dayStr) return null;
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);
  const date = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }
  return date;
}

function formatDateInput(date: Date): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function parsePlanParam(raw: string | null): GamingBillingCycle {
  if (raw === GAMING_BILLING_CYCLES.QUARTERLY) {
    return GAMING_BILLING_CYCLES.QUARTERLY;
  }
  return GAMING_BILLING_CYCLES.MONTHLY;
}

export function CreateAccountPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const createMutation = useCreateGamingAccount();
  const { data: mailboxes = [], isLoading: mailboxesLoading } =
    useGamingMailboxes();
  const { data: settings, isLoading: settingsLoading } = useAppSettings();

  const [billingCycle, setBillingCycle] = useState<GamingBillingCycle>(() =>
    parsePlanParam(params.get('plan')),
  );
  const [pgsharpKey, setPgsharpKey] = useState('');
  const [mailboxChoice, setMailboxChoice] = useState(SELECT_MAILBOX);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [groupLabel, setGroupLabel] = useState('');
  const [maxDevices, setMaxDevices] = useState('3');
  const [costUsd, setCostUsd] = useState(String(PGSHARP_KEY_COST_USD.MONTHLY));
  const [exchangeRateBs, setExchangeRateBs] = useState('');
  const [costPrice, setCostPrice] = useState('');
  const [costBsManual, setCostBsManual] = useState(false);
  const [missingRate, setMissingRate] = useState(false);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  const saving = createMutation.isPending;
  const settingsReady = !settingsLoading;
  const renewMonths = PGSHARP_RENEW_MONTHS[billingCycle];
  const isNewMailbox = mailboxChoice === NEW_MAILBOX;
  const assignableMailboxes = useMemo(
    () => mailboxes.filter((mailbox) => mailbox.isActive),
    [mailboxes],
  );

  useEffect(() => {
    setBillingCycle(parsePlanParam(params.get('plan')));
  }, [params]);

  useEffect(() => {
    if (!settings) return;
    const rate = settings.usdBolivianoRate;
    setMissingRate(!(rate > 0));
    setExchangeRateBs(rate > 0 ? String(rate) : '');
  }, [settings]);

  useEffect(() => {
    const suggestedUsd = PGSHARP_KEY_COST_USD[billingCycle];
    setCostUsd(String(suggestedUsd));
    setCostBsManual(false);
  }, [billingCycle]);

  useEffect(() => {
    if (costBsManual) return;
    const usd = Number(costUsd);
    const rate = Number(exchangeRateBs);
    if (
      !Number.isFinite(usd) ||
      !Number.isFinite(rate) ||
      usd <= 0 ||
      rate <= 0
    ) {
      return;
    }
    setCostPrice(String(computeKeyCostBs(usd, rate)));
  }, [costUsd, exchangeRateBs, costBsManual]);

  useEffect(() => {
    if (!startDate) return;
    try {
      const start = parseDateInput(startDate);
      if (!start) return;
      setEndDate(formatDateInput(addCalendarMonths(start, renewMonths)));
    } catch {
      // ignore
    }
  }, [startDate, renewMonths]);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    try {
      if (!pgsharpKey.trim()) {
        setError('Ingresá la KEY PGSharp');
        return;
      }
      if (mailboxChoice === SELECT_MAILBOX) {
        setError('Seleccioná un correo o creá una cuenta Gmail nueva');
        return;
      }
      if (isNewMailbox && (!email.trim() || !password.trim())) {
        setError('Completá el Gmail y la contraseña de la cuenta nueva');
        return;
      }
      const accountStartDate = parseDateInput(startDate);
      const accountEndDate = parseDateInput(endDate);
      if (!accountStartDate || !accountEndDate) {
        setError('Revisá las fechas de inicio y fin');
        return;
      }
      const usd = Number(costUsd);
      const rate = Number(exchangeRateBs);
      const costBs = Number(costPrice);
      if (
        !Number.isFinite(usd) ||
        usd <= 0 ||
        !Number.isFinite(rate) ||
        rate <= 0 ||
        !Number.isFinite(costBs) ||
        costBs <= 0
      ) {
        setError('Completá costo USD, tasa y costo en Bs');
        return;
      }

      const gmailFields = isNewMailbox
        ? { email: email.trim(), password }
        : { mailboxId: mailboxChoice };
      const trimmedGroup = groupLabel.trim();
      const trimmedNotes = notes.trim();

      const account = await createMutation.mutateAsync({
        pgsharpKey: pgsharpKey.trim(),
        ...gmailFields,
        billingCycle,
        maxDevices: Number(maxDevices),
        costUsd: usd,
        exchangeRateBs: rate,
        costPrice: costBs,
        accountStartDate,
        accountEndDate,
        platform: 'pgsharp',
        ...(trimmedGroup ? { groupLabel: trimmedGroup } : {}),
        ...(trimmedNotes ? { notes: trimmedNotes } : {}),
      });
      navigate(`/app/pgsharp/${account.id}`);
    } catch (err) {
      setError(getErrorMessage(err, 'No se pudo crear la cuenta'));
    }
  }

  const backHref =
    billingCycle === 'QUARTERLY'
      ? '/app/pgsharp/trimestral'
      : '/app/pgsharp/mensual';

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <Link className="text-sm underline" to={backHref}>
          ← Volver al plan
        </Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">
          Nueva KEY PGSharp
        </h1>
        <p className="text-sm text-slate-600">
          Elegí el ciclo del vendor. Costo sugerido $
          {PGSHARP_KEY_COST_USD[billingCycle]} USD; al crear se congela en esta
          KEY.
        </p>
      </div>

      <form
        className="space-y-3 rounded border border-slate-200 bg-white p-4"
        onSubmit={(e) => void onSubmit(e)}
      >
        <label className="block space-y-1 text-sm">
          <span className="font-medium text-slate-700">Plan / ciclo</span>
          <select
            className="w-full rounded border border-slate-300 px-3 py-2"
            value={billingCycle}
            onChange={(e) =>
              setBillingCycle(e.target.value as GamingBillingCycle)
            }
          >
            <option value={GAMING_BILLING_CYCLES.MONTHLY}>
              Mensual (${PGSHARP_KEY_COST_USD.MONTHLY} USD)
            </option>
            <option value={GAMING_BILLING_CYCLES.QUARTERLY}>
              Trimestral (${PGSHARP_KEY_COST_USD.QUARTERLY} USD)
            </option>
          </select>
        </label>

        <label className="block space-y-1 text-sm">
          <span className="font-medium text-slate-700">KEY PGSharp</span>
          <input
            className="w-full rounded border border-slate-300 px-3 py-2"
            type="text"
            value={pgsharpKey}
            onChange={(e) => setPgsharpKey(e.target.value)}
            required
          />
        </label>

        <label className="block space-y-1 text-sm">
          <span className="font-medium text-slate-700">Cuenta Gmail</span>
          <select
            className="w-full rounded border border-slate-300 px-3 py-2"
            value={mailboxChoice}
            onChange={(e) => setMailboxChoice(e.target.value)}
            disabled={mailboxesLoading}
            required
          >
            <option value={SELECT_MAILBOX} disabled>
              Seleccionar correo
            </option>
            {assignableMailboxes.map((mailbox) => (
              <option key={mailbox.id} value={mailbox.id}>
                {mailbox.label
                  ? `${mailbox.label} (${mailbox.email})`
                  : mailbox.email}
              </option>
            ))}
            <option value={NEW_MAILBOX}>Nueva cuenta Gmail…</option>
          </select>
        </label>

        {isNewMailbox ? (
          <>
            <label className="block space-y-1 text-sm">
              <span className="font-medium text-slate-700">Gmail</span>
              <input
                className="w-full rounded border border-slate-300 px-3 py-2"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </label>
            <label className="block space-y-1 text-sm">
              <span className="font-medium text-slate-700">
                Contraseña de Gmail
              </span>
              <input
                className="w-full rounded border border-slate-300 px-3 py-2"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </label>
          </>
        ) : null}

        {(
          [
            [
              'groupLabel',
              'Grupo (opcional)',
              groupLabel,
              setGroupLabel,
              'text',
            ],
            [
              'maxDevices',
              'Máx. dispositivos',
              maxDevices,
              setMaxDevices,
              'number',
            ],
            ['startDate', 'Inicio', startDate, setStartDate, 'date'],
            [
              'endDate',
              `Fin (+${renewMonths} mes${renewMonths > 1 ? 'es' : ''} sugerido)`,
              endDate,
              setEndDate,
              'date',
            ],
          ] as const
        ).map(([key, label, value, setter, type]) => (
          <label key={key} className="block space-y-1 text-sm">
            <span className="font-medium text-slate-700">{label}</span>
            <input
              className="w-full rounded border border-slate-300 px-3 py-2"
              type={type}
              value={value}
              onChange={(e) => setter(e.target.value)}
              required={key !== 'groupLabel'}
            />
          </label>
        ))}

        <div className="space-y-2 rounded border border-slate-100 bg-slate-50 p-3">
          <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
            Costo KEY (snapshot)
          </p>
          {!settingsReady ? (
            <p className="text-xs text-slate-500">Cargando defaults…</p>
          ) : null}
          {missingRate ? (
            <p className="text-xs text-amber-700">
              Falta la tasa USD→Bs en Configuración.
            </p>
          ) : null}
          <label className="block space-y-1 text-sm">
            <span className="font-medium text-slate-700">Costo USD</span>
            <input
              className="w-full rounded border border-slate-300 px-3 py-2"
              type="number"
              step="0.01"
              min="0"
              value={costUsd}
              onChange={(e) => setCostUsd(e.target.value)}
              required
            />
          </label>
          <label className="block space-y-1 text-sm">
            <span className="font-medium text-slate-700">Tasa Bs/USD</span>
            <input
              className="w-full rounded border border-slate-300 px-3 py-2"
              type="number"
              step="0.01"
              min="0"
              value={exchangeRateBs}
              onChange={(e) => setExchangeRateBs(e.target.value)}
              required
            />
          </label>
          <label className="block space-y-1 text-sm">
            <span className="font-medium text-slate-700">Costo Bs</span>
            <input
              className="w-full rounded border border-slate-300 px-3 py-2"
              type="number"
              step="0.01"
              min="0"
              value={costPrice}
              onChange={(e) => {
                setCostBsManual(true);
                setCostPrice(e.target.value);
              }}
              required
            />
          </label>
        </div>

        <label className="block space-y-1 text-sm">
          <span className="font-medium text-slate-700">Notas</span>
          <textarea
            className="w-full rounded border border-slate-300 px-3 py-2"
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </label>

        {error ? <p className="text-sm text-red-600">{error}</p> : null}

        <button
          type="submit"
          disabled={saving}
          className="w-full rounded bg-slate-900 px-4 py-2 text-white disabled:opacity-60"
        >
          {saving ? 'Creando…' : 'Crear KEY'}
        </button>
      </form>
    </div>
  );
}
