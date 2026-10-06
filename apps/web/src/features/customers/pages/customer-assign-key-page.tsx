import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';

import { getErrorMessage } from '../../../shared/lib/zod-client';
import { Button } from '../../../shared/ui';
import { getGamingAccount } from '../../pgsharp/api/pgsharp-api';
import type { GamingAccount } from '../../pgsharp/api/pgsharp-api';
import { KeySearchSelect } from '../../pgsharp/components/key-search-select';
import { customerHandle } from '../components/customer-display';
import { useCustomerProfile } from '../hooks/use-customers-queries';

export function CustomerAssignKeyPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: profile, isLoading, error: profileError } = useCustomerProfile(id);
  const [selectedAccountId, setSelectedAccountId] = useState('');
  const [selectedAccount, setSelectedAccount] = useState<GamingAccount | null>(
    null,
  );
  const [error, setError] = useState<string | null>(null);
  const [continuing, setContinuing] = useState(false);

  const backHref = id ? `/app/clientes/${id}` : '/app/clientes';

  async function onContinue() {
    if (!id || !selectedAccount) return;
    setError(null);
    setContinuing(true);
    try {
      const account = await getGamingAccount(selectedAccount.id);
      const freeSlot = account.devices.find((d) => d.status === 'AVAILABLE');
      if (!freeSlot) {
        setError('Esa KEY ya no tiene slots libres. Elegí otra.');
        return;
      }
      navigate(
        `/app/pgsharp/${account.id}/slots/${freeSlot.id}/asignar?customerId=${encodeURIComponent(id)}`,
      );
    } catch (err) {
      setError(getErrorMessage(err, 'No se pudo abrir la asignación'));
    } finally {
      setContinuing(false);
    }
  }

  if (isLoading && !profile) {
    return <p className="px-1 text-sm text-fg-muted">Cargando…</p>;
  }

  if (!profile) {
    return (
      <div className="mx-auto w-full min-w-0 max-w-3xl space-y-4">
        <Link
          to="/app/clientes"
          className="text-sm font-medium text-brand hover:opacity-80"
        >
          ← Volver a clientes
        </Link>
        <p className="text-sm text-brand">
          {profileError
            ? getErrorMessage(profileError, 'No se pudo cargar el cliente')
            : 'Cliente no encontrado'}
        </p>
      </div>
    );
  }

  if (profile.advanceBalance <= 0) {
    return (
      <div className="mx-auto w-full min-w-0 max-w-3xl space-y-4">
        <Link
          to={backHref}
          className="text-sm font-medium text-brand hover:opacity-80"
        >
          ← Volver al cliente
        </Link>
        <h1 className="font-display text-[24px] leading-tight font-semibold tracking-tight text-fg sm:text-[28px]">
          Asignar KEY
        </h1>
        <p className="text-sm text-fg-muted">
          Asignar KEY solo está disponible cuando el cliente tiene adelanto a
          favor. Volvé al perfil para registrarlo.
        </p>
        <Button type="button" onClick={() => navigate(backHref)}>
          Volver al perfil
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full min-w-0 max-w-3xl space-y-6">
      <div>
        <Link
          to={backHref}
          className="text-sm font-medium text-brand hover:opacity-80"
        >
          ← Volver al cliente
        </Link>
        <h1 className="mt-2 font-display text-[24px] leading-tight font-semibold tracking-tight text-fg sm:text-[28px]">
          Asignar KEY
        </h1>
        <p className="mt-1.5 text-sm text-fg-muted">
          Elegí una KEY con slots libres para{' '}
          <span className="font-medium text-fg">{profile.name}</span>
          {profile.username ? (
            <>
              {' '}
              ({customerHandle(profile.username)})
            </>
          ) : null}
          . Después se abre el formulario de asignación con el cliente ya
          cargado.
        </p>
      </div>

      <KeySearchSelect
        minAvailableSlots={1}
        selectedAccountId={selectedAccountId}
        onSelect={(account) => {
          setSelectedAccount(account);
          setSelectedAccountId(account?.id ?? '');
          setError(null);
        }}
      />

      {selectedAccount ? (
        <p className="text-sm text-fg-muted">
          Seleccionada:{' '}
          <span className="font-mono font-medium text-fg">
            {selectedAccount.pgsharpKey}
          </span>{' '}
          · {selectedAccount.availableSlots} slot
          {selectedAccount.availableSlots === 1 ? '' : 's'} libre
          {selectedAccount.availableSlots === 1 ? '' : 's'}
        </p>
      ) : null}

      {error ? <p className="text-sm text-brand">{error}</p> : null}

      <div className="flex flex-wrap gap-2">
        <Button
          disabled={!selectedAccount || continuing}
          onClick={() => void onContinue()}
        >
          {continuing ? 'Abriendo…' : 'Continuar a asignar'}
        </Button>
        <Button
          type="button"
          variant="secondary"
          onClick={() => navigate(backHref)}
        >
          Cancelar
        </Button>
      </div>
    </div>
  );
}
