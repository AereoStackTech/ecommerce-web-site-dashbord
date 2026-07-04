import { TableMeta } from '../types/schema';
import { TABLE_DEFINITIONS } from '../lib/tableDefs';
import { TableIcon } from './TableIcon';
import { BarChart2, LogOut } from 'lucide-react';

interface SidebarProps {
  activeTable: string | null;
  onSelect: (table: string | null) => void;
  rowCounts: Record<string, number>;
}

export function Sidebar({ activeTable, onSelect, rowCounts }: SidebarProps) {
  return (
    <aside className="w-64 flex-shrink-0 flex flex-col h-screen sticky top-0 bg-forest-dark border-r border-gold/10 overflow-y-auto">
      {/* Logo */}
      <div className="px-6 py-6 border-b border-gold/10">
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 border border-gold/50 flex items-center justify-center">
            <span className="text-gold font-serif font-bold text-sm">A</span>
          </div>
          <div>
            <p className="font-serif text-gold font-bold tracking-[0.2em] text-sm uppercase">Antigravity</p>
            <p className="text-[10px] text-cream-muted tracking-widest uppercase">Admin Console</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {/* Overview */}
        <button
          onClick={() => onSelect(null)}
          className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm transition-luxury rounded-sm group ${
            activeTable === null
              ? 'bg-gold/10 text-gold'
              : 'text-cream/60 hover:text-cream hover:bg-forest-light/40'
          }`}
        >
          <BarChart2 size={15} className={activeTable === null ? 'text-gold' : 'text-cream/40 group-hover:text-cream/70'} />
          <span className="font-medium tracking-wide uppercase text-[11px]">Overview</span>
        </button>

        <div className="pt-4 pb-1.5">
          <p className="text-[9px] uppercase tracking-[0.2em] text-cream-muted px-3 font-semibold">Collections</p>
        </div>

        {TABLE_DEFINITIONS.map((table: TableMeta) => {
          const isActive = activeTable === table.name;
          const count = rowCounts[table.name];
          return (
            <button
              key={table.name}
              onClick={() => onSelect(table.name)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm transition-luxury rounded-sm group ${
                isActive
                  ? 'bg-gold/10 text-gold border-l-2 border-gold'
                  : 'text-cream/60 hover:text-cream hover:bg-forest-light/40 border-l-2 border-transparent'
              }`}
            >
              <TableIcon
                name={table.icon}
                size={15}
                className={isActive ? 'text-gold' : 'text-cream/40 group-hover:text-cream/70'}
              />
              <span className="flex-1 text-left font-medium tracking-wide uppercase text-[11px]">{table.label}</span>
              {count !== undefined && (
                <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded-sm ${
                  isActive ? 'bg-gold/20 text-gold' : 'bg-forest-light text-cream/40'
                }`}>
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-4 py-4 border-t border-gold/10">
        <p className="text-[10px] text-cream/25 text-center tracking-widest uppercase">Live Database</p>
        <div className="mt-1 flex items-center justify-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-[9px] text-emerald-400 uppercase tracking-widest font-semibold">Connected</span>
        </div>
      </div>
    </aside>
  );
}
