import { FormEvent } from 'react';

type MigrateKeyFormProps = {
  selectedCount: number;
  newKey: string;
  newPassword: string;
  newStart: string;
  newEnd: string;
  newCostUsd: string;
  newRate: string;
  newCost: string;
  saving: boolean;
  onNewKeyChange: (value: string) => void;
  onNewPasswordChange: (value: string) => void;
  onNewStartChange: (value: string) => void;
  onNewEndChange: (value: string) => void;
  onNewCostUsdChange: (value: string) => void;
  onNewRateChange: (value: string) => void;
  onNewCostChange: (value: string) => void;
  onCostManualEdit: () => void;
  onCostAutoEdit: () => void;
  onSubmit: (event: FormEvent) => void;
  onCancel: () => void;
};

export function MigrateKeyForm({
  selectedCount,
  newKey,
  newPassword,
  newStart,
  newEnd,
  newCostUsd,
  newRate,
  newCost,
  saving,
  onNewKeyChange,
  onNewPasswordChange,
  onNewStartChange,
  onNewEndChange,
  onNewCostUsdChange,
  onNewRateChange,
  onNewCostChange,
  onCostManualEdit,
  onCostAutoEdit,
  onSubmit,
  onCancel,
}: MigrateKeyFormProps) {
  return (
    <form
      className="max-w-md space-y-3 rounded border border-slate-200 bg-white p-4"
      onSubmit={onSubmit}
    >
      <h2 className="text-lg font-semibold">Migrar a KEY nueva</h2>
      <p className="text-xs text-slate-600">
        La KEY actual no se extiende. Solo pasan los slots seleccionados (
        {selectedCount}).
      </p>
      <label className="block space-y-1 text-sm">
        <span className="font-medium">Nueva KEY</span>
        <input
          className="w-full rounded border border-slate-300 px-3 py-2 font-mono text-xs"
          value={newKey}
          onChange={(e) => onNewKeyChange(e.target.value)}
          required
        />
      </label>
      <label className="block space-y-1 text-sm">
        <span className="font-medium">Contraseña de Gmail</span>
        <input
          type="password"
          className="w-full rounded border border-slate-300 px-3 py-2"
          value={newPassword}
          onChange={(e) => onNewPasswordChange(e.target.value)}
          required
        />
      </label>
      <label className="block space-y-1 text-sm">
        <span className="font-medium">Inicio</span>
        <input
          type="date"
          className="w-full rounded border border-slate-300 px-3 py-2"
          value={newStart}
          onChange={(e) => onNewStartChange(e.target.value)}
          required
        />
      </label>
      <label className="block space-y-1 text-sm">
        <span className="font-medium">Fin (+1 mes sugerido)</span>
        <input
          type="date"
          className="w-full rounded border border-slate-300 px-3 py-2"
          value={newEnd}
          onChange={(e) => onNewEndChange(e.target.value)}
          required
        />
      </label>
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="block space-y-1 text-sm">
          <span className="font-medium">Costo USD</span>
          <input
            type="number"
            step="0.01"
            min="0.01"
            className="w-full rounded border border-slate-300 px-3 py-2"
            value={newCostUsd}
            onChange={(e) => {
              onCostAutoEdit();
              onNewCostUsdChange(e.target.value);
            }}
            required
          />
        </label>
        <label className="block space-y-1 text-sm">
          <span className="font-medium">Tasa Bs/USD</span>
          <input
            type="number"
            step="0.01"
            min="0.01"
            className="w-full rounded border border-slate-300 px-3 py-2"
            value={newRate}
            onChange={(e) => {
              onCostAutoEdit();
              onNewRateChange(e.target.value);
            }}
            required
          />
        </label>
        <label className="block space-y-1 text-sm">
          <span className="font-medium">Costo Bs</span>
          <input
            type="number"
            step="0.01"
            min="0"
            className="w-full rounded border border-slate-300 px-3 py-2"
            value={newCost}
            onChange={(e) => {
              onCostManualEdit();
              onNewCostChange(e.target.value);
            }}
            required
          />
        </label>
      </div>
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={saving}
          className="rounded bg-slate-900 px-4 py-2 text-sm text-white disabled:opacity-60"
        >
          {saving ? 'Migrando…' : 'Crear KEY y migrar'}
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
