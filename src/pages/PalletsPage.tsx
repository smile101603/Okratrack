import { useState } from 'react';
import { usePallets, type EnhancedPallet, STATE_LABELS, type PalletState } from '@/context/PalletContext';
import { StateBadge } from '@/components/StateBadge';
import { type UserRole, type PalletStage, getStageLabel } from '@/data/mockData';
import {
  Search, ArrowLeft, Clock, Thermometer, Box, ShieldAlert, CheckCircle2, ArrowRight, Play, Package,
} from 'lucide-react';

// -- Timeline Component --
function PalletTimeline({ pallet }: { pallet: EnhancedPallet }) {
  return (
    <div className="relative pl-6 space-y-4">
      <div className="absolute left-2 top-1 bottom-1 w-0.5 bg-border" />
      {pallet.stateHistory.map((t, i) => (
        <div key={i} className="relative">
          <div className={`absolute -left-4 top-0.5 w-3 h-3 rounded-full border-2 ${
            i === pallet.stateHistory.length - 1 ? 'bg-ok border-ok' : 'bg-card border-border'
          }`} />
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <StateBadge state={t.to} />
              <span className="text-xs text-muted-foreground">{t.timestamp}</span>
              <span className="text-xs text-muted-foreground">· {t.operator}</span>
            </div>
            {t.note && <p className="text-xs text-foreground mt-0.5">{t.note}</p>}
          </div>
        </div>
      ))}
    </div>
  );
}

// -- State Machine Visualizer --
function StateFlow({ current }: { current: PalletState }) {
  const states: PalletState[] = ['RECEIVED', 'PACKED', 'IN_PRECOOLING', 'READY_FOR_COLD_STORAGE', 'IN_COLD_STORAGE', 'READY_FOR_EXPORT', 'EXPORTED'];
  const currentIdx = states.indexOf(current === 'BLOCKED' ? 'IN_PRECOOLING' : current);

  return (
    <div className="flex items-center gap-1 overflow-x-auto pb-2">
      {states.map((s, i) => (
        <div key={s} className="flex items-center gap-1 shrink-0">
          <div className={`px-2 py-1 rounded text-[10px] font-medium border ${
            s === current ? 'border-primary bg-primary text-primary-foreground' :
            i < currentIdx ? 'border-ok/30 bg-ok-muted text-ok' :
            'border-border bg-muted text-muted-foreground'
          }`}>
            {STATE_LABELS[s].split(' ').slice(0, 2).join(' ')}
          </div>
          {i < states.length - 1 && <ArrowRight className="h-3 w-3 text-muted-foreground shrink-0" />}
        </div>
      ))}
      {current === 'BLOCKED' && (
        <div className="flex items-center gap-1 shrink-0 ml-2">
          <div className="px-2 py-1 rounded text-[10px] font-bold border border-blocked bg-blocked text-blocked-foreground">
            🚫 BLOQUEADO
          </div>
        </div>
      )}
    </div>
  );
}

// -- Pallet Actions --
function PalletActions({ pallet, role }: { pallet: EnhancedPallet; role: UserRole }) {
  const { transitionPallet, overridePallet, simulateTempDrop } = usePallets();
  const [showOverride, setShowOverride] = useState(false);
  const [overrideReason, setOverrideReason] = useState('');

  const canOverride = role === 'supervisor' || role === 'manager';
  const operatorName = role === 'supervisor' ? 'Ing. Roberto Paz' : role === 'manager' ? 'Lic. Carmen Flores' : 'Operador';

  const actionMap: Partial<Record<PalletState, { label: string; action: string; icon: React.ReactNode }>> = {
    RECEIVED: { label: 'Empacar Pallet', action: 'pack', icon: <Package className="h-3.5 w-3.5" /> },
    PACKED: { label: 'Enviar a Pre-enfriamiento', action: 'start-precooling', icon: <Thermometer className="h-3.5 w-3.5" /> },
    READY_FOR_COLD_STORAGE: { label: 'Mover a Cámara Fría', action: 'move-cold-storage', icon: <ArrowRight className="h-3.5 w-3.5" /> },
    IN_COLD_STORAGE: { label: 'Marcar Listo para Exportar', action: 'mark-ready', icon: <CheckCircle2 className="h-3.5 w-3.5" /> },
    READY_FOR_EXPORT: { label: 'Confirmar Exportación', action: 'export', icon: <Play className="h-3.5 w-3.5" /> },
  };

  const nextAction = actionMap[pallet.state];

  return (
    <div className="space-y-3">
      <h3 className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Acciones Disponibles</h3>

      {pallet.state === 'BLOCKED' && (
        <div className="border-2 border-blocked/30 bg-blocked-muted rounded-lg p-4 pulse-blocked">
          <div className="flex items-center gap-2 mb-2">
            <ShieldAlert className="h-5 w-5 text-blocked" />
            <span className="font-bold text-blocked">MOVIMIENTO BLOQUEADO</span>
          </div>
          <p className="text-sm text-foreground mb-3">{pallet.blockReason}</p>

          {/* Disabled forward button */}
          <button disabled className="w-full bg-muted text-muted-foreground py-2.5 rounded-lg text-sm font-medium cursor-not-allowed mb-2 flex items-center justify-center gap-2">
            <ArrowRight className="h-4 w-4" /> Mover a Cámara Fría — BLOQUEADO
          </button>

          {canOverride ? (
            showOverride ? (
              <div className="space-y-2 mt-3 p-3 border border-warning/30 rounded-lg bg-warning-muted">
                <p className="text-sm font-semibold text-warning">⚠️ Anulación de Supervisor</p>
                <textarea
                  value={overrideReason}
                  onChange={e => setOverrideReason(e.target.value)}
                  placeholder="Razón obligatoria para la anulación..."
                  className="w-full border rounded-lg p-2.5 text-sm bg-card focus:outline-none focus:ring-2 focus:ring-ring h-20 resize-none"
                />
                <div className="flex gap-2">
                  <button onClick={() => setShowOverride(false)} className="flex-1 border py-2 rounded-lg text-sm hover:bg-muted">Cancelar</button>
                  <button
                    disabled={!overrideReason.trim()}
                    onClick={() => { overridePallet(pallet.id, operatorName, overrideReason); setShowOverride(false); setOverrideReason(''); }}
                    className="flex-1 bg-warning text-warning-foreground py-2 rounded-lg text-sm font-semibold disabled:opacity-50"
                  >
                    Confirmar Anulación
                  </button>
                </div>
              </div>
            ) : (
              <button onClick={() => setShowOverride(true)} className="w-full bg-warning text-warning-foreground py-2.5 rounded-lg text-sm font-semibold hover:opacity-90 flex items-center justify-center gap-2">
                <ShieldAlert className="h-4 w-4" /> Anular Bloqueo (Supervisor)
              </button>
            )
          ) : (
            <p className="text-xs text-muted-foreground text-center py-2">Solo un Supervisor puede anular bloqueos</p>
          )}

          {/* Simulation helper */}
          <button onClick={() => simulateTempDrop(pallet.id, 3)} className="w-full mt-2 border border-info/30 text-info py-2 rounded-lg text-xs font-medium hover:bg-info-muted flex items-center justify-center gap-1">
            <Thermometer className="h-3.5 w-3.5" /> Simular descenso de temperatura (-3°F)
          </button>
        </div>
      )}

      {pallet.state === 'IN_PRECOOLING' && (
        <div className="border border-warning/30 rounded-lg p-3 bg-warning-muted">
          <p className="text-sm text-warning font-medium mb-2">⏳ En evaluación automática</p>
          <p className="text-xs text-muted-foreground">
            El sistema evalúa automáticamente temperatura y tiempo. Si no cumple: <strong className="text-blocked">BLOQUEO AUTOMÁTICO</strong>.
          </p>
          <div className="mt-2 space-y-1 text-xs">
            <div className="flex justify-between">
              <span>Temperatura</span>
              <span className={pallet.currentTemp <= 42 ? 'text-ok font-semibold' : 'text-blocked font-semibold'}>{pallet.currentTemp}°F {pallet.currentTemp <= 42 ? '✅' : '❌'} (req: ≤42°F)</span>
            </div>
            <div className="flex justify-between">
              <span>Tiempo</span>
              <span className={pallet.preCoolingElapsed >= 90 ? 'text-ok font-semibold' : 'text-warning font-semibold'}>{pallet.preCoolingElapsed} min {pallet.preCoolingElapsed >= 90 ? '✅' : '❌'} (req: ≥90 min)</span>
            </div>
          </div>
        </div>
      )}

      {nextAction && (
        <button
          onClick={() => transitionPallet(pallet.id, nextAction.action, operatorName)}
          className="w-full bg-primary text-primary-foreground py-2.5 rounded-lg text-sm font-semibold hover:opacity-90 flex items-center justify-center gap-2"
        >
          {nextAction.icon} {nextAction.label}
        </button>
      )}

      {pallet.state === 'EXPORTED' && (
        <div className="bg-ok-muted border border-ok/20 rounded-lg p-3 text-center">
          <CheckCircle2 className="h-6 w-6 text-ok mx-auto mb-1" />
          <p className="text-sm font-semibold text-ok">Pallet Exportado</p>
          {pallet.shipmentRef && <p className="text-xs text-muted-foreground">Embarque: {pallet.shipmentRef}</p>}
        </div>
      )}
    </div>
  );
}

// -- Main Page --
interface PalletsPageProps {
  role: UserRole;
}

export default function PalletsPage({ role }: PalletsPageProps) {
  const { pallets } = usePallets();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [stateFilter, setStateFilter] = useState<string>('all');

  const filtered = pallets.filter(p => {
    const matchSearch = p.id.toLowerCase().includes(search.toLowerCase()) || p.producerName.toLowerCase().includes(search.toLowerCase());
    const matchState = stateFilter === 'all' || p.state === stateFilter;
    return matchSearch && matchState;
  });

  const selected = selectedId ? pallets.find(p => p.id === selectedId) : null;

  if (selected) {
    return (
      <div className="space-y-6">
        <button onClick={() => setSelectedId(null)} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> Volver a Pallets
        </button>

        <div className="flex items-center gap-3 flex-wrap">
          <h1 className="text-xl font-bold">{selected.id}</h1>
          <StateBadge state={selected.state} size="md" />
          {selected.status === 'overridden' && (
            <span className="status-warning px-2.5 py-0.5 rounded-full text-xs font-semibold">Anulado por Supervisor</span>
          )}
        </div>

        {/* State flow */}
        <div className="kpi-card">
          <h2 className="text-xs text-muted-foreground uppercase tracking-wider font-semibold mb-3">Flujo de Estado</h2>
          <StateFlow current={selected.state} />
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          {/* Details */}
          <div className="kpi-card space-y-3">
            <h2 className="section-header">Información del Pallet</h2>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div><span className="text-muted-foreground block text-xs">Productor</span><span className="font-medium">{selected.producerName}</span></div>
              <div><span className="text-muted-foreground block text-xs">Finca</span><span className="font-medium">{selected.farm}</span></div>
              <div><span className="text-muted-foreground block text-xs">Tipo de Caja</span><span className="font-medium">{selected.boxType}</span></div>
              <div><span className="text-muted-foreground block text-xs">Cantidad</span><span className="font-medium">{selected.boxCount} cajas</span></div>
              <div><span className="text-muted-foreground block text-xs">Peso Esperado</span><span className="font-medium">{selected.expectedWeight} kg</span></div>
              <div><span className="text-muted-foreground block text-xs">Línea de Empaque</span><span className="font-medium">{selected.packingLine}</span></div>
              <div><span className="text-muted-foreground block text-xs">Empacado por</span><span className="font-medium">{selected.packedBy}</span></div>
              <div><span className="text-muted-foreground block text-xs">Fecha Empaque</span><span className="font-medium">{selected.packedAt}</span></div>
              <div><span className="text-muted-foreground block text-xs">Lotes Vinculados</span><span className="font-medium">{selected.batchIds.join(', ')}</span></div>
              {selected.shipmentRef && <div><span className="text-muted-foreground block text-xs">Ref. Embarque</span><span className="font-medium">{selected.shipmentRef}</span></div>}
            </div>
          </div>

          {/* Cold chain compliance */}
          <div className="kpi-card space-y-3">
            <h2 className="section-header flex items-center gap-2">
              <Thermometer className="h-5 w-5 text-info" />
              Cumplimiento Cadena de Frío
            </h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between items-center p-2 rounded bg-muted">
                <span>Temperatura Producto</span>
                <span className={`font-bold ${selected.currentTemp > selected.requiredTemp ? 'text-blocked' : 'text-ok'}`}>
                  {selected.currentTemp}°F {selected.currentTemp > selected.requiredTemp ? '❌' : '✅'}
                </span>
              </div>
              <div className="flex justify-between items-center p-2 rounded bg-muted">
                <span>Requerida</span>
                <span className="font-medium">≤ {selected.requiredTemp}°F</span>
              </div>
              <div className="flex justify-between items-center p-2 rounded bg-muted">
                <span>Tiempo Pre-enfriamiento</span>
                <span className={`font-bold ${selected.preCoolingElapsed < selected.minPreCoolingTime ? 'text-warning' : 'text-ok'}`}>
                  {selected.preCoolingElapsed} min {selected.preCoolingElapsed < selected.minPreCoolingTime ? '❌' : '✅'}
                </span>
              </div>
              <div className="flex justify-between items-center p-2 rounded bg-muted">
                <span>Tiempo Requerido</span>
                <span className="font-medium">≥ {selected.minPreCoolingTime} min</span>
              </div>
              <div className="flex justify-between items-center p-3 rounded border-2 border-border">
                <span className="font-medium">Resultado</span>
                <StateBadge state={selected.state} />
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="kpi-card">
          <PalletActions pallet={selected} role={role} />
        </div>

        {/* Timeline */}
        <div className="kpi-card">
          <h2 className="section-header">Historial de Trazabilidad</h2>
          <PalletTimeline pallet={selected} />
        </div>

        {/* Overrides */}
        {selected.overrides.length > 0 && (
          <div className="kpi-card border-warning/30">
            <h2 className="section-header text-warning">⚠️ Historial de Anulaciones</h2>
            {selected.overrides.map((o, i) => (
              <div key={i} className="p-3 bg-warning-muted rounded-lg text-sm space-y-1 mb-2">
                <div className="flex justify-between">
                  <span className="font-semibold">{o.supervisor}</span>
                  <span className="text-xs text-muted-foreground">{o.timestamp}</span>
                </div>
                <p className="text-muted-foreground">{o.reason}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  const states: (PalletState | 'all')[] = ['all', 'RECEIVED', 'PACKED', 'IN_PRECOOLING', 'BLOCKED', 'READY_FOR_COLD_STORAGE', 'IN_COLD_STORAGE', 'READY_FOR_EXPORT', 'EXPORTED'];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-foreground">Pallets y Trazabilidad</h1>
        <p className="text-sm text-muted-foreground">Sistema de estado con reglas de transición — cada pallet tiene un ciclo de vida controlado</p>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input type="text" placeholder="Buscar pallet o productor..." value={search} onChange={e => setSearch(e.target.value)} className="w-full pl-10 pr-4 py-2 border rounded-lg text-sm bg-card focus:outline-none focus:ring-2 focus:ring-ring" />
        </div>
        <div className="flex gap-1 flex-wrap">
          {states.map(s => (
            <button key={s} onClick={() => setStateFilter(s)} className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${stateFilter === s ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground hover:bg-accent'}`}>
              {s === 'all' ? `Todos (${pallets.length})` : `${STATE_LABELS[s]} (${pallets.filter(p => p.state === s).length})`}
            </button>
          ))}
        </div>
      </div>

      <div className="kpi-card overflow-x-auto">
        <table className="data-table">
          <thead>
            <tr className="text-left text-xs text-muted-foreground uppercase tracking-wider border-b">
              <th className="pb-2 pr-3">Pallet ID</th>
              <th className="pb-2 pr-3">Productor</th>
              <th className="pb-2 pr-3">Caja</th>
              <th className="pb-2 pr-3">Estado</th>
              <th className="pb-2 pr-3">Temp.</th>
              <th className="pb-2 pr-3">Pre-enfriam.</th>
              <th className="pb-2">Embarque</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(p => (
              <tr key={p.id} onClick={() => setSelectedId(p.id)} className={`border-b border-border/50 last:border-0 hover:bg-muted/30 cursor-pointer ${p.state === 'BLOCKED' ? 'bg-blocked-muted/30' : ''}`}>
                <td className="py-2.5 pr-3 font-semibold text-foreground">{p.id}</td>
                <td className="py-2.5 pr-3">{p.producerName}</td>
                <td className="py-2.5 pr-3 text-muted-foreground">{p.boxType} × {p.boxCount}</td>
                <td className="py-2.5 pr-3"><StateBadge state={p.state} /></td>
                <td className={`py-2.5 pr-3 font-semibold ${p.currentTemp > p.requiredTemp ? 'text-blocked' : 'text-ok'}`}>{p.currentTemp}°F</td>
                <td className={`py-2.5 pr-3 ${p.preCoolingElapsed < p.minPreCoolingTime ? 'text-warning font-semibold' : 'text-muted-foreground'}`}>{p.preCoolingElapsed} min</td>
                <td className="py-2.5 text-xs text-muted-foreground">{p.shipmentRef || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
