import { useState, useEffect } from 'react';
import { ColumnMeta, TableMeta } from '../types/schema';
import { X } from 'lucide-react';

interface RowFormProps {
  table: TableMeta;
  initialData?: Record<string, unknown> | null;
  fkOptions: Record<string, Array<{ id: string; label: string }>>;
  onSubmit: (data: Record<string, unknown>) => Promise<void>;
  onClose: () => void;
  mode: 'create' | 'edit';
}

export function RowForm({ table, initialData, fkOptions, onSubmit, onClose, mode }: RowFormProps) {
  const editableCols = table.columns.filter((c) => !c.readonly);
  const [values, setValues] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const init: Record<string, string> = {};
    editableCols.forEach((col) => {
      const raw = initialData?.[col.key];
      if (raw === null || raw === undefined) {
        init[col.key] = '';
      } else if (col.type === 'json') {
        init[col.key] = typeof raw === 'string' ? raw : JSON.stringify(raw, null, 2);
      } else if (col.type === 'array') {
        init[col.key] = Array.isArray(raw) ? (raw as string[]).join(', ') : String(raw);
      } else if (col.type === 'boolean') {
        init[col.key] = String(raw);
      } else if (col.type === 'timestamp') {
        // Convert ISO timestamp to datetime-local compatible format
        if (typeof raw === 'string' && raw) {
          init[col.key] = raw.slice(0, 16);
        } else {
          init[col.key] = '';
        }
      } else {
        init[col.key] = String(raw);
      }
    });
    setValues(init);
  }, [initialData]);

  const set = (key: string, val: string) => setValues((v) => ({ ...v, [key]: val }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const payload: Record<string, unknown> = {};
    for (const col of editableCols) {
      const raw = values[col.key];
      if (raw === '' || raw === undefined) {
        if (col.required) {
          setError(`"${col.label}" is required.`);
          setSubmitting(false);
          return;
        }
        payload[col.key] = null;
        continue;
      }
      if (col.type === 'number') {
        payload[col.key] = Number(raw);
      } else if (col.type === 'boolean') {
        payload[col.key] = raw === 'true';
      } else if (col.type === 'json') {
        try {
          payload[col.key] = JSON.parse(raw);
        } catch {
          setError(`"${col.label}" must be valid JSON.`);
          setSubmitting(false);
          return;
        }
      } else if (col.type === 'array') {
        payload[col.key] = raw.split(',').map((s) => s.trim()).filter(Boolean);
      } else if (col.type === 'timestamp') {
        payload[col.key] = raw ? new Date(raw).toISOString() : null;
      } else {
        payload[col.key] = raw;
      }
    }

    try {
      await onSubmit(payload);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'An error occurred.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-end">
      <div className="absolute inset-0 bg-forest-dark/80 backdrop-blur-sm" onClick={onClose} />
      <div className="relative h-full w-full max-w-xl bg-forest-dark border-l border-gold/15 flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-6 py-5 border-b border-gold/10 flex items-center justify-between flex-shrink-0">
          <div>
            <h2 className="font-serif text-xl font-bold text-cream">
              {mode === 'create' ? 'New' : 'Edit'} {table.label}
            </h2>
            <p className="text-xs text-cream/40 mt-0.5 uppercase tracking-widest">
              {mode === 'create' ? 'Insert a new row' : 'Modify existing row'}
            </p>
          </div>
          <button onClick={onClose} className="p-2 text-cream/40 hover:text-cream transition-luxury">
            <X size={18} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-6 space-y-5">
          {editableCols.map((col) => (
            <FieldInput
              key={col.key}
              col={col}
              value={values[col.key] ?? ''}
              onChange={(v) => set(col.key, v)}
              fkOptions={fkOptions[col.key] ?? []}
            />
          ))}
        </form>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gold/10 flex-shrink-0">
          {error && (
            <p className="text-xs text-red-400 mb-3 border border-red-400/20 bg-red-400/5 px-3 py-2">{error}</p>
          )}
          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2.5 border border-gold/15 text-cream/60 hover:text-cream hover:border-gold/30 text-xs uppercase tracking-widest transition-luxury"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              onClick={handleSubmit}
              className="flex-1 px-4 py-2.5 bg-gold hover:bg-gold-hover text-forest-dark font-semibold text-xs uppercase tracking-widest transition-luxury disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? 'Saving…' : mode === 'create' ? 'Create Row' : 'Save Changes'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function FieldInput({
  col,
  value,
  onChange,
  fkOptions,
}: {
  col: ColumnMeta;
  value: string;
  onChange: (v: string) => void;
  fkOptions: Array<{ id: string; label: string }>;
}) {
  const baseInput = 'w-full bg-forest border border-gold/15 focus:border-gold text-cream text-sm px-3 py-2.5 focus:outline-none transition-luxury placeholder-cream/20';
  const labelClass = 'block text-[10px] uppercase tracking-[0.15em] text-cream/50 font-semibold mb-1.5';

  if (col.fkTable && fkOptions.length > 0) {
    return (
      <div>
        <label className={labelClass}>{col.label}{col.required && <span className="text-gold ml-1">*</span>}</label>
        <select value={value} onChange={(e) => onChange(e.target.value)} className={`${baseInput} cursor-pointer`}>
          <option value="">— None —</option>
          {fkOptions.map((opt) => (
            <option key={opt.id} value={opt.id}>{opt.label || opt.id.slice(0, 8) + '…'}</option>
          ))}
        </select>
      </div>
    );
  }

  if (col.type === 'select' && col.options) {
    return (
      <div>
        <label className={labelClass}>{col.label}{col.required && <span className="text-gold ml-1">*</span>}</label>
        <select value={value} onChange={(e) => onChange(e.target.value)} className={`${baseInput} cursor-pointer`}>
          <option value="">— Select —</option>
          {col.options.map((opt) => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>
      </div>
    );
  }

  if (col.type === 'boolean') {
    return (
      <div>
        <label className={labelClass}>{col.label}</label>
        <div className="flex gap-3">
          {['true', 'false'].map((v) => (
            <label key={v} className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                value={v}
                checked={value === v}
                onChange={() => onChange(v)}
                className="accent-gold"
              />
              <span className="text-sm text-cream/70 capitalize">{v}</span>
            </label>
          ))}
        </div>
      </div>
    );
  }

  if (col.type === 'textarea' || col.type === 'json') {
    return (
      <div>
        <label className={labelClass}>
          {col.label}
          {col.required && <span className="text-gold ml-1">*</span>}
          {col.type === 'json' && <span className="text-cream/30 ml-2 normal-case tracking-normal">(JSON)</span>}
          {col.type === 'array' && <span className="text-cream/30 ml-2 normal-case tracking-normal">(comma-separated)</span>}
        </label>
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={col.type === 'json' ? 4 : 3}
          className={`${baseInput} resize-y font-mono text-xs`}
          placeholder={col.type === 'json' ? '{"key": "value"}' : ''}
        />
      </div>
    );
  }

  if (col.type === 'array') {
    return (
      <div>
        <label className={labelClass}>
          {col.label}
          {col.required && <span className="text-gold ml-1">*</span>}
          <span className="text-cream/30 ml-2 normal-case tracking-normal">(comma-separated)</span>
        </label>
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={baseInput}
          placeholder="value1, value2, value3"
        />
      </div>
    );
  }

  if (col.type === 'timestamp') {
    return (
      <div>
        <label className={labelClass}>{col.label}{col.required && <span className="text-gold ml-1">*</span>}</label>
        <input
          type="datetime-local"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={baseInput}
        />
      </div>
    );
  }

  return (
    <div>
      <label className={labelClass}>{col.label}{col.required && <span className="text-gold ml-1">*</span>}</label>
      <input
        type={col.type === 'number' ? 'number' : 'text'}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={baseInput}
        step={col.type === 'number' ? 'any' : undefined}
      />
    </div>
  );
}
