import { useState, useEffect, useCallback } from 'react';
import { supabase } from './lib/supabase';
import { TABLE_DEFINITIONS } from './lib/tableDefs';
import { TableName } from './types/schema';
import { Sidebar } from './components/Sidebar';
import { Overview } from './components/Overview';
import { DataTable } from './components/DataTable';
import { Menu, X } from 'lucide-react';

export default function App() {
  const [activeTable, setActiveTable] = useState<TableName | null>(null);
  const [rowCounts, setRowCounts] = useState<Record<string, number>>({});
  const [fkOptions, setFkOptions] = useState<Record<string, Record<string, Array<{ id: string; label: string }>>>>({});
  const [overviewData, setOverviewData] = useState({
    lowStock: [] as Array<{ id: string; title: string; stock: number }>,
    pendingOrders: 0,
    totalRevenue: 0,
  });
  const [overviewLoading, setOverviewLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Load row counts for all tables
  const loadRowCounts = useCallback(async () => {
    const counts: Record<string, number> = {};
    await Promise.all(
      TABLE_DEFINITIONS.map(async (t) => {
        const { count } = await supabase.from(t.name).select('*', { count: 'exact', head: true });
        counts[t.name] = count ?? 0;
      })
    );
    setRowCounts(counts);
  }, []);

  // Load FK options for all tables
  const loadFkOptions = useCallback(async () => {
    const allFk: Record<string, Record<string, Array<{ id: string; label: string }>>> = {};

    for (const table of TABLE_DEFINITIONS) {
      if (!table.columns.some((c) => c.fkTable)) continue;
      const tableOptions: Record<string, Array<{ id: string; label: string }>> = {};

      for (const col of table.columns) {
        if (!col.fkTable || !col.fkLabelKey) continue;
        const { data } = await supabase
          .from(col.fkTable)
          .select(`id, ${col.fkLabelKey}`)
          .limit(500);
        tableOptions[col.key] = (data ?? []).map((row: Record<string, unknown>) => ({
          id: String(row.id),
          label: String(row[col.fkLabelKey!] ?? ''),
        }));
      }
      allFk[table.name] = tableOptions;
    }
    setFkOptions(allFk);
  }, []);

  // Load overview metrics
  const loadOverview = useCallback(async () => {
    setOverviewLoading(true);
    try {
      const [lowStockRes, ordersRes] = await Promise.all([
        supabase.from('products').select('id, title, stock').lte('stock', 5).order('stock', { ascending: true }),
        supabase.from('orders').select('status, total_price'),
      ]);

      const pending = (ordersRes.data ?? []).filter((o) => o.status === 'pending').length;
      const revenue = (ordersRes.data ?? []).reduce((sum, o) => sum + Number(o.total_price ?? 0), 0);

      setOverviewData({
        lowStock: (lowStockRes.data ?? []) as Array<{ id: string; title: string; stock: number }>,
        pendingOrders: pending,
        totalRevenue: revenue,
      });
    } finally {
      setOverviewLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRowCounts();
    loadFkOptions();
    loadOverview();
  }, [loadRowCounts, loadFkOptions, loadOverview]);

  const currentTableDef = TABLE_DEFINITIONS.find((t) => t.name === activeTable) ?? null;

  const handleSelect = (table: string | null) => {
    setActiveTable(table as TableName | null);
    setSidebarOpen(false);
  };

  const handleRowCountChange = (tableName: string) => (count: number) => {
    setRowCounts((prev) => ({ ...prev, [tableName]: count }));
  };

  return (
    <div className="flex h-screen overflow-hidden bg-forest-dark">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-forest-dark/80 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar — desktop always visible, mobile drawer */}
      <div
        className={`fixed lg:relative inset-y-0 left-0 z-40 transition-transform duration-300 lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <Sidebar
          activeTable={activeTable}
          onSelect={handleSelect}
          rowCounts={rowCounts}
        />
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Topbar */}
        <header className="h-14 flex items-center justify-between px-4 lg:px-8 border-b border-gold/10 bg-forest-dark flex-shrink-0">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 text-cream/40 hover:text-cream transition-luxury"
            >
              <Menu size={18} />
            </button>
            <div className="flex items-center gap-2">
              <span className="text-xs text-cream/30 uppercase tracking-widest hidden sm:block">
                Antigravity Admin
              </span>
              {activeTable && (
                <>
                  <span className="text-cream/15 hidden sm:block">/</span>
                  <span className="text-xs text-cream/70 uppercase tracking-widest">
                    {currentTableDef?.label ?? activeTable}
                  </span>
                </>
              )}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-[10px] text-emerald-400 uppercase tracking-widest font-semibold hidden sm:block">Live</span>
            </div>
            <a
              href="https://hqbkieqgdbjzfgunvfdg.supabase.co"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[10px] text-cream/25 hover:text-gold transition-luxury uppercase tracking-widest hidden md:block"
            >
              Supabase ↗
            </a>
          </div>
        </header>

        {/* Content area */}
        <main className="flex-1 overflow-auto p-4 lg:p-8">
          {currentTableDef ? (
            <DataTable
              key={currentTableDef.name}
              table={currentTableDef}
              fkOptions={fkOptions[currentTableDef.name] ?? {}}
              onRowCountChange={handleRowCountChange(currentTableDef.name)}
            />
          ) : (
            <Overview
              rowCounts={rowCounts}
              loading={overviewLoading}
              lowStock={overviewData.lowStock}
              pendingOrders={overviewData.pendingOrders}
              totalRevenue={overviewData.totalRevenue}
            />
          )}
        </main>
      </div>
    </div>
  );
}
