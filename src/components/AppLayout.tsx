import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, ClipboardList, Box, Thermometer, Users, Package, DollarSign, FileText, Settings, Menu, X, ChevronDown, Leaf
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { type UserRole } from '@/data/mockData';
import { usePallets } from '@/context/PalletContext';

const navItems = [
  { title: 'Dashboard', path: '/', icon: LayoutDashboard },
  { title: 'Recepción', path: '/reception', icon: ClipboardList },
  { title: 'Pallets', path: '/pallets', icon: Box },
  { title: 'Cadena de Frío', path: '/cold-chain', icon: Thermometer },
  { title: 'Productores', path: '/producers', icon: Users },
  { title: 'Inventario', path: '/inventory', icon: Package },
  { title: 'Planilla', path: '/labor', icon: DollarSign },
  { title: 'Reportes', path: '/reports', icon: FileText },
  { title: 'Demo', path: '/settings', icon: Settings },
];

interface AppLayoutProps {
  children: React.ReactNode;
  role: UserRole;
  onRoleChange: (role: UserRole) => void;
}

export function AppLayout({ children, role, onRoleChange }: AppLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const { getBlockedPallets } = usePallets();
  const blockedCount = getBlockedPallets().length;

  const roleLabels: Record<UserRole, string> = {
    operator: 'Operador',
    supervisor: 'Supervisor',
    manager: 'Gerente',
  };

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 bg-foreground/20 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      <aside className={cn(
        'fixed inset-y-0 left-0 z-50 w-64 bg-sidebar text-sidebar-foreground flex flex-col transition-transform duration-200 lg:static lg:translate-x-0',
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      )}>
        <div className="flex items-center gap-2.5 px-5 py-4 border-b border-sidebar-border">
          <div className="bg-sidebar-primary rounded-lg p-1.5">
            <Leaf className="h-5 w-5 text-sidebar-primary-foreground" />
          </div>
          <div>
            <h1 className="text-base font-bold text-sidebar-accent-foreground tracking-tight">OkraTrack</h1>
            <p className="text-[10px] text-sidebar-muted uppercase tracking-widest">Sistema de Trazabilidad</p>
          </div>
          <button className="ml-auto lg:hidden text-sidebar-muted hover:text-sidebar-foreground" onClick={() => setSidebarOpen(false)}>
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-3 px-3 space-y-0.5">
          {navItems.map((item) => {
            const active = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  'flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors',
                  active
                    ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                    : 'text-sidebar-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground'
                )}
              >
                <item.icon className="h-4 w-4 shrink-0" />
                {item.title}
                {item.title === 'Cadena de Frío' && blockedCount > 0 && (
                  <span className="ml-auto bg-blocked text-blocked-foreground text-[10px] font-bold px-1.5 py-0.5 rounded-full animate-pulse">
                    {blockedCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="px-3 py-3 border-t border-sidebar-border">
          <p className="text-[10px] text-sidebar-muted uppercase tracking-wider mb-1.5 px-1">Rol Activo</p>
          <div className="relative">
            <select
              value={role}
              onChange={(e) => onRoleChange(e.target.value as UserRole)}
              className="w-full bg-sidebar-accent text-sidebar-accent-foreground text-sm rounded-md px-3 py-2 appearance-none cursor-pointer border border-sidebar-border focus:outline-none focus:ring-1 focus:ring-sidebar-ring"
            >
              {Object.entries(roleLabels).map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
            <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-sidebar-muted pointer-events-none" />
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 bg-card border-b flex items-center px-4 gap-3 shrink-0">
          <button className="lg:hidden text-foreground" onClick={() => setSidebarOpen(true)}>
            <Menu className="h-5 w-5" />
          </button>
          <div className="flex-1" />
          {blockedCount > 0 && (
            <Link to="/cold-chain" className="flex items-center gap-1.5 bg-blocked-muted text-blocked px-2.5 py-1 rounded-full text-xs font-semibold animate-pulse">
              🚨 {blockedCount} bloqueado{blockedCount > 1 ? 's' : ''}
            </Link>
          )}
          <span className="text-xs font-medium text-muted-foreground bg-secondary px-2.5 py-1 rounded-full">
            {roleLabels[role]}
          </span>
          <span className="text-xs text-muted-foreground">29 Mar 2026 · 10:47 AM</span>
        </header>

        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
