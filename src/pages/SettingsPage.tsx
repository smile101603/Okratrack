import { usePallets, STATE_LABELS } from '@/context/PalletContext';
import { StateBadge } from '@/components/StateBadge';
import { type UserRole } from '@/data/mockData';
import { Settings, RefreshCw, Thermometer, ShieldAlert, CheckCircle2, Play, Clock } from 'lucide-react';

interface SettingsPageProps {
  role: UserRole;
  onRoleChange: (role: UserRole) => void;
}

export default function SettingsPage({ role, onRoleChange }: SettingsPageProps) {
  const { simulateNewBlockedPallet, simulateCompliantPallet, simulateTimePassing, resetDemo, pallets } = usePallets();

  const roles: { value: UserRole; label: string; desc: string }[] = [
    { value: 'operator', label: 'Operador', desc: 'Registra recepciones, crea pallets. NO puede anular bloqueos.' },
    { value: 'supervisor', label: 'Supervisor', desc: 'Todo lo del operador + anular pallets bloqueados con razón registrada.' },
    { value: 'manager', label: 'Gerente', desc: 'Dashboard completo, reportes, KPIs financieros, anulaciones.' },
  ];

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-xl font-bold text-foreground flex items-center gap-2">
          <Settings className="h-5 w-5" />
          Controles de Demo
        </h1>
        <p className="text-sm text-muted-foreground">Herramientas de simulación para la presentación al cliente</p>
      </div>

      {/* Role toggle */}
      <div className="kpi-card space-y-3">
        <h2 className="section-header">Cambiar Rol de Usuario</h2>
        <div className="space-y-2">
          {roles.map(r => (
            <button key={r.value} onClick={() => onRoleChange(r.value)} className={`w-full text-left p-3 rounded-lg border transition-colors ${role === r.value ? 'border-primary bg-primary/5' : 'hover:bg-muted'}`}>
              <div className="font-semibold text-sm">{r.label}</div>
              <p className="text-xs text-muted-foreground">{r.desc}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Simulation controls - FUNCTIONAL */}
      <div className="kpi-card space-y-3">
        <h2 className="section-header">Simulaciones en Tiempo Real</h2>
        <p className="text-xs text-muted-foreground mb-2">Estos botones afectan el estado del sistema inmediatamente</p>
        <div className="grid grid-cols-2 gap-3">
          <button onClick={simulateNewBlockedPallet} className="flex items-center gap-2 p-3 border border-blocked/30 rounded-lg text-sm font-medium hover:bg-blocked-muted transition-colors text-blocked">
            <ShieldAlert className="h-4 w-4" />
            Generar Pallet Bloqueado
          </button>
          <button onClick={simulateCompliantPallet} className="flex items-center gap-2 p-3 border border-ok/30 rounded-lg text-sm font-medium hover:bg-ok-muted transition-colors text-ok">
            <CheckCircle2 className="h-4 w-4" />
            Generar Pallet Conforme
          </button>
          <button onClick={() => simulateTimePassing(30)} className="flex items-center gap-2 p-3 border border-info/30 rounded-lg text-sm font-medium hover:bg-info-muted transition-colors text-info">
            <Clock className="h-4 w-4" />
            Simular +30 Minutos
          </button>
          <button onClick={resetDemo} className="flex items-center gap-2 p-3 border rounded-lg text-sm font-medium hover:bg-muted transition-colors">
            <RefreshCw className="h-4 w-4" />
            Reiniciar Demo
          </button>
        </div>
      </div>

      {/* Current state summary */}
      <div className="kpi-card space-y-3">
        <h2 className="section-header">Estado Actual del Sistema</h2>
        <div className="space-y-1">
          {(['RECEIVED', 'PACKED', 'IN_PRECOOLING', 'BLOCKED', 'READY_FOR_COLD_STORAGE', 'IN_COLD_STORAGE', 'READY_FOR_EXPORT', 'EXPORTED'] as const).map(state => {
            const count = pallets.filter(p => p.state === state).length;
            return (
              <div key={state} className="flex items-center justify-between py-1.5 px-2 rounded hover:bg-muted">
                <StateBadge state={state} />
                <span className="text-sm font-bold">{count}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="kpi-card">
        <h2 className="section-header">Guía de Presentación</h2>
        <ul className="space-y-2 text-sm text-muted-foreground">
          <li>1. <strong className="text-foreground">Dashboard</strong> → Muestre las alertas de bloqueo en rojo</li>
          <li>2. <strong className="text-foreground">Cadena de Frío</strong> → Demuestre que pallets NO pueden moverse si están bloqueados</li>
          <li>3. Cambie a <strong className="text-foreground">Supervisor</strong> → Anule un bloqueo con razón documentada</li>
          <li>4. <strong className="text-foreground">Pallets</strong> → Abra un pallet y muestre el flujo de estados con acciones</li>
          <li>5. Use los botones <strong className="text-foreground">Simular</strong> para demostrar el comportamiento en tiempo real</li>
          <li>6. <strong className="text-foreground">Recepción</strong> → Registre una entrada y cree un pallet nuevo</li>
        </ul>
      </div>
    </div>
  );
}
