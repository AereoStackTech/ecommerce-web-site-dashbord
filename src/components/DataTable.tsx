import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { TableMeta, ColumnMeta } from '../types/schema';
import { RowForm } from './RowForm';
import { Plus, RefreshCw, Pencil, Trash2, ChevronLeft, ChevronRight, Search } from 'lucide-react';

const PAGE_SIZE = 20;

interface DataTableProps {
  table: TableMeta;
  fkOptions: Record<string, Array<{ id: string; label: string }>>;
  onRowCountChange: (count: number) => void;
}

export function DataTable({ table, fkOptions, onRowCountChange }: DataTableProps) {
  const [rows, setRows] = useState<Record<string, unknown>[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editRow, setEditRow] = useState<Record<string, unknown> | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const visibleCols = table.columns.filter((c) => !['textarea', 'json', 'array'].includes(c.type) || c.key === 'id');
  const displayCols = table.columns.filter(
    (c) => c.key !== 'id' || true
  ).slice(0, 7);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      let query = supabase.from(table.name).select('*', { count: 'exact' });

      // Apply search on first text column
      const textCol = table.columns.find((c) => c.type === 'text' && !c.readonly);
      if (search && textCol) {
        query = query.ilike(textCol.key, `%${search}%`);
      }

      const { data, count, error: qErr } = await query
        .order('created_at', { ascending: false, nullsFirst: false })
        .range(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE - 1);

      if (qErr) throw qErr;
      setRows(data ?? []);
      setTotal(count ?? 0);
      onRowCountChange(count ?? 0);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load data.');
    } finally {
      setLoading(false);
    }
  }, [table.name, page, search]);

  useEffect(() => {
    setPage(0);
  }, [table.name, search]);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async (data: Record<string, unknown>) => {
    const { error: err } = await supabase.from(table.name).insert([data]);
    if (err) throw new Error(err.message);
    setFormOpen(false);
    load();
  };

  const handleUpdate = async (data: Record<string, unknown>) => {
    if (!editRow) return;
    const { error: err } = await supabase.from(table.name).update(data).eq('id', editRow.id as string);
    if (err) throw new Error(err.message);
    setEditRow(null);
    load();
  };

  const handleDelete = async (id: string) => {
    const { error: err } = await supabase.from(table.name).delete().eq('id', id);
    if (err) {
      setError(err.message);
    } else {
      setDeleteId(null);
      load();
    }
  };

  const totalPages = Math.ceil(total / PAGE_SIZE);

  const fkLookup = (col: ColumnMeta, val: unknown): string => {
    if (!col.fkTable || !fkOptions[col.key]) return formatCell(col, val);
    const opt = fkOptions[col.key].find((o) => o.id === val);
    return opt?.label ?? (typeof val === 'string' ? val.slice(0, 8) + '…' : String(val));
  };

  return (
    <div className="space-y-4 h-full flex flex-col">
      {/* Toolbar */}
      <div className="flex items-center justify-between gap-3 flex-shrink-0">
        <div>
          <h1 className="font-serif text-2xl font-bold text-cream">{table.label}</h1>
          <p className="text-xs text-cream/40 mt-0.5 uppercase tracking-widest">
            {total.toLocaleString()} row{total !== 1 ? 's' : ''}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-cream/30" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search…"
              className="pl-8 pr-3 py-2 text-xs bg-forest border border-gold/15 focus:border-gold text-cream focus:outline-none transition-luxury w-48"
            />
          </div>
          <button
            onClick={load}
            className="p-2 border border-gold/15 text-cream/50 hover:text-gold hover:border-gold/30 transition-luxury"
            title="Refresh"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          </button>
          <button
            onClick={() => setFormOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-gold hover:bg-gold-hover text-forest-dark font-semibold text-xs uppercase tracking-widest transition-luxury"
          >
            <Plus size={13} />
            New Row
          </button>
        </div>
      </div>

      {error && (
        <div className="border border-red-400/20 bg-red-400/5 px-4 py-3 text-xs text-red-400">{error}</div>
      )}

      {/* Table */}
      <div className="flex-1 border border-gold/10 overflow-auto min-h-0">
        {loading && rows.length === 0 ? (
          <div className="flex items-center justify-center h-48">
            <div className="text-center space-y-3">
              <RefreshCw size={20} className="text-gold/40 animate-spin mx-auto" />
              <p className="text-xs text-cream/30 uppercase tracking-widest">Loading…</p>
            </div>
          </div>
        ) : rows.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-48 space-y-3">
            <p className="text-sm text-cream/30 font-serif italic">No records found.</p>
            <button
              onClick={() => setFormOpen(true)}
              className="text-xs text-gold hover:underline uppercase tracking-widest"
            >
              + Create the first row
            </button>
          </div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                {displayCols.map((col) => (
                  <th key={col.key}>{col.label}</th>
                ))}
                <th className="w-24 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={String(row.id)} className="border-b border-gold/5">
                  {displayCols.map((col) => (
                    <td
                      key={col.key}
                      className="text-cream/70 text-xs"
                      title={col.fkTable ? fkLookup(col, row[col.key]) : formatCell(col, row[col.key])}
                    >
                      {col.fkTable
                        ? fkLookup(col, row[col.key])
                        : renderCell(col, row[col.key])}
                    </td>
                  ))}
                  <td className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => { setEditRow(row); setFormOpen(false); }}
                        className="p-1.5 text-cream/30 hover:text-gold transition-luxury"
                        title="Edit"
                      >
                        <Pencil size={13} />
                      </button>
                      <button
                        onClick={() => setDeleteId(String(row.id))}
                        className="p-1.5 text-cream/30 hover:text-red-400 transition-luxury"
                        title="Delete"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between flex-shrink-0">
          <p className="text-xs text-cream/30">
            Page {page + 1} of {totalPages} · {total} total
          </p>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setPage((p) => p - 1)}
              disabled={page === 0}
              className="p-1.5 border border-gold/10 text-cream/40 hover:text-gold hover:border-gold/30 disabled:opacity-30 disabled:cursor-not-allowed transition-luxury"
            >
              <ChevronLeft size={14} />
            </button>
            <button
              onClick={() => setPage((p) => p + 1)}
              disabled={page >= totalPages - 1}
              className="p-1.5 border border-gold/10 text-cream/40 hover:text-gold hover:border-gold/30 disabled:opacity-30 disabled:cursor-not-allowed transition-luxury"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}

      {/* Create Form */}
      {formOpen && (
        <RowForm
          table={table}
          initialData={null}
          fkOptions={fkOptions}
          onSubmit={handleCreate}
          onClose={() => setFormOpen(false)}
          mode="create"
        />
      )}

      {/* Edit Form */}
      {editRow && (
        <RowForm
          table={table}
          initialData={editRow}
          fkOptions={fkOptions}
          onSubmit={handleUpdate}
          onClose={() => setEditRow(null)}
          mode="edit"
        />
      )}

      {/* Delete Confirm */}
      {deleteId && (
        <DeleteModal
          id={deleteId}
          tableName={table.label}
          onConfirm={() => handleDelete(deleteId)}
          onCancel={() => setDeleteId(null)}
        />
      )}
    </div>
  );
}

function DeleteModal({
  id,
  tableName,
  onConfirm,
  onCancel,
}: {
  id: string;
  tableName: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-forest-dark/80 backdrop-blur-sm" onClick={onCancel} />
      <div className="relative bg-forest-dark border border-red-400/20 p-8 max-w-md w-full mx-4 space-y-5">
        <h2 className="font-serif text-xl text-cream">Delete Row</h2>
        <p className="text-sm text-cream/60">
          Are you sure you want to permanently delete this <span className="text-cream">{tableName}</span> record?{' '}
          <span className="text-red-400 font-semibold">This action cannot be undone.</span>
        </p>
        <p className="font-mono text-xs text-cream/30 bg-forest px-3 py-2 border border-gold/10 break-all">{id}</p>
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 px-4 py-2.5 border border-gold/15 text-cream/60 hover:text-cream text-xs uppercase tracking-widest transition-luxury"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 px-4 py-2.5 bg-red-500 hover:bg-red-600 text-white font-semibold text-xs uppercase tracking-widest transition-luxury"
          >
            Delete Permanently
          </button>
        </div>
      </div>
    </div>
  );
}

function formatCell(col: ColumnMeta, val: unknown): string {
  if (val === null || val === undefined) return '—';
  if (col.type === 'timestamp' && typeof val === 'string') {
    try {
      return new Date(val).toLocaleDateString('en-US', {
        year: 'numeric', month: 'short', day: 'numeric',
        hour: '2-digit', minute: '2-digit',
      });
    } catch { return val; }
  }
  if (col.type === 'number') return typeof val === 'number' ? val.toLocaleString() : String(val);
  if (col.type === 'json' || col.type === 'array') return typeof val === 'string' ? val : JSON.stringify(val);
  return String(val);
}

function renderCell(col: ColumnMeta, val: unknown): React.ReactNode {
  if (val === null || val === undefined) return <span className="text-cream/20 italic">null</span>;
  if (col.type === 'boolean') {
    return (
      <span className={`text-[10px] font-semibold uppercase ${val ? 'text-emerald-400' : 'text-cream/30'}`}>
        {val ? 'Yes' : 'No'}
      </span>
    );
  }
  if (col.key === 'status') {
    const colors: Record<string, string> = {
      pending: 'text-amber-400 bg-amber-400/10 border-amber-400/20',
      processing: 'text-blue-400 bg-blue-400/10 border-blue-400/20',
      shipped: 'text-sky-400 bg-sky-400/10 border-sky-400/20',
      delivered: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20',
      cancelled: 'text-red-400 bg-red-400/10 border-red-400/20',
    };
    const cls = colors[String(val)] ?? 'text-cream/50';
    return (
      <span className={`text-[10px] font-semibold uppercase px-2 py-0.5 border rounded-sm ${cls}`}>
        {String(val)}
      </span>
    );
  }
  if (col.type === 'number') {
    const n = Number(val);
    return <span className="font-mono">{col.key.includes('price') || col.key.includes('total') || col.key.includes('fee') || col.key.includes('tax') ? `$${n.toFixed(2)}` : n.toLocaleString()}</span>;
  }
  if (col.type === 'uuid') {
    return <span className="font-mono text-[10px] text-cream/40">{String(val).slice(0, 8)}…</span>;
  }
  if (col.type === 'timestamp' && typeof val === 'string') {
    try {
      return (
        <span className="text-cream/50">
          {new Date(val).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
        </span>
      );
    } catch { return String(val); }
  }
  return <span>{String(val)}</span>;
}
