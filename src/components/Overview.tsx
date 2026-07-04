import { TableIcon } from './TableIcon';
import { TABLE_DEFINITIONS } from '../lib/tableDefs';
import { TrendingUp, AlertTriangle } from 'lucide-react';

interface OverviewProps {
  rowCounts: Record<string, number>;
  loading: boolean;
  lowStock: Array<{ id: string; title: string; stock: number }>;
  pendingOrders: number;
  totalRevenue: number;
}

export function Overview({ rowCounts, loading, lowStock, pendingOrders, totalRevenue }: OverviewProps) {
  const fmt = (n: number) => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="font-serif text-3xl font-bold text-cream tracking-tight">Command Overview</h1>
        <p className="text-cream/50 text-sm mt-1 font-light">Live metrics for the Antigravity boutique database.</p>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          label="Total Revenue"
          value={loading ? '—' : `$${fmt(totalRevenue)}`}
          sub="from all orders"
          icon={<TrendingUp size={16} />}
          accent
        />
        <KpiCard
          label="Pending Orders"
          value={loading ? '—' : String(pendingOrders)}
          sub="awaiting processing"
          icon={<TableIcon name="ShoppingCart" size={16} />}
          warn={pendingOrders > 0}
        />
        <KpiCard
          label="Products"
          value={loading ? '—' : String(rowCounts.products ?? 0)}
          sub="in catalogue"
          icon={<TableIcon name="Package" size={16} />}
        />
        <KpiCard
          label="Low Stock Items"
          value={loading ? '—' : String(lowStock.length)}
          sub="stock ≤ 5"
          icon={<AlertTriangle size={16} />}
          warn={lowStock.length > 0}
        />
      </div>

      {/* Table count grid */}
      <div>
        <h2 className="text-xs uppercase tracking-[0.2em] text-cream/40 font-semibold mb-4">All Collections</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {TABLE_DEFINITIONS.map((t) => (
            <div
              key={t.name}
              className="border border-gold/10 bg-forest/40 p-4 hover:border-gold/25 transition-luxury group"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="p-1.5 border border-gold/15 bg-forest-dark">
                  <TableIcon name={t.icon} size={14} className="text-gold/70" />
                </div>
                <span className="font-mono text-xl font-bold text-cream group-hover:text-gold transition-luxury">
                  {loading ? '—' : (rowCounts[t.name] ?? 0)}
                </span>
              </div>
              <p className="text-xs font-semibold uppercase tracking-widest text-cream/60 group-hover:text-cream/80 transition-luxury">
                {t.label}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Low stock alert */}
      {!loading && lowStock.length > 0 && (
        <div>
          <h2 className="text-xs uppercase tracking-[0.2em] text-cream/40 font-semibold mb-4">Low Stock Alerts</h2>
          <div className="border border-amber-500/20 bg-amber-500/5 divide-y divide-amber-500/10">
            {lowStock.map((p) => (
              <div key={p.id} className="flex items-center justify-between px-4 py-3">
                <span className="text-sm text-cream/80">{p.title}</span>
                <span className={`text-xs font-mono font-bold ${p.stock === 0 ? 'text-red-400' : 'text-amber-400'}`}>
                  {p.stock === 0 ? 'OUT OF STOCK' : `${p.stock} remaining`}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function KpiCard({
  label,
  value,
  sub,
  icon,
  accent = false,
  warn = false,
}: {
  label: string;
  value: string;
  sub: string;
  icon: React.ReactNode;
  accent?: boolean;
  warn?: boolean;
}) {
  return (
    <div
      className={`border p-5 transition-luxury ${
        accent
          ? 'border-gold/30 bg-gold/5'
          : warn
          ? 'border-amber-500/30 bg-amber-500/5'
          : 'border-gold/10 bg-forest/40'
      }`}
    >
      <div className="flex items-center justify-between mb-3">
        <span className={`text-[10px] uppercase tracking-[0.2em] font-semibold ${accent ? 'text-gold' : warn ? 'text-amber-400' : 'text-cream/40'}`}>
          {label}
        </span>
        <span className={accent ? 'text-gold' : warn ? 'text-amber-400' : 'text-cream/30'}>{icon}</span>
      </div>
      <p className={`font-mono text-2xl font-bold ${accent ? 'text-gold' : warn ? 'text-amber-300' : 'text-cream'}`}>
        {value}
      </p>
      <p className="text-[11px] text-cream/30 mt-1">{sub}</p>
    </div>
  );
}
