import { useState } from 'react';
import { usePallets, type PalletState, STATE_LABELS } from '@/context/PalletContext';
import { StateBadge } from '@/components/StateBadge';
import { type UserRole } from '@/data/mockData';
import {
  ShieldAlert, ArrowRight, AlertTriangle, CheckCircle2, Thermometer, Clock, ShieldCheck, Play,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface ColdChainProps {
  role: UserRole;
}

export default function ColdChainPage({ role }: ColdChainProps) {
  const { pallets, transitionPallet, overridePallet, simulateTempDrop, simulateTimePassing } = usePallets();
  const navigate = useNavigate();
  const [overrideModal, setOverrideModal] = useState<string | null>(null);
  const [overrideReason, setOverrideReason] = useState('');

  const blocked = pallets.filter(p => p.state === 'BLOCKED');
  const inPrecooling = pallets.filter(p => p.state === 'IN_PRECOOLING');
  const readyCold = pallets.filter(p => p.state === 'READY_FOR_COLD_STORAGE');
  const inColdStorage = pallets.filter(p => p.state === 'IN_COLD_STORAGE');
  const readyExport = pallets.filter(p => p.state === 'READY_FOR_EXPORT');

  const canOverride = role === 'supervisor' || role === 'manager';
  const supervisorName = role === 'supervisor' ? 'Ing. Roberto Paz' : 'Lic. Carmen Flores';
  const operatorName = role === 'operator' ? 'Carlos Rivas' : supervisorName;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-foreground flex items-center gap-2">
          <Thermometer className="h-6 w-6 text-info" />
          Control de Cadena de Frío
        </h1>
        <p className="text-sm text-muted-foreground">Sistema de bloqueo automático · Reglas: Temp ≤ 42°F + Tiempo ≥ 90 min</p>
      </div>

      {/* Summary bar */}
      <div className="flex flex-wrap gap-3">
        <div className="flex items-center gap-2 bg-blocked-muted text-blocked px-4 py-2 rounded-lg">
          <ShieldAlert className="h-4 w-4" />
          <span className="text-sm font-semibold">{blocked.length} Bloqueados</span>
        </div>
        <div className="flex items-center gap-2 bg-warning-muted text-warning px-4 py-2 rounded-lg">
          <Clock className="h-4 w-4" />
          <span className="text-sm font-semibold">{inPrecooling.length} En Pre-enfriamiento</span>
        </div>
        <div className="flex items-center gap-2 bg-ok-muted text-ok px-4 py-2 rounded-lg">
          <CheckCircle2 className="h-4 w-4" />
          <span className="text-sm font-semibold">{readyCold.length} Listos para Cámara</span>
        </div>
        <div className="flex items-center gap-2 bg-info-muted text-info px-4 py-2 rounded-lg">
          <Thermometer className="h-4 w-4" />
          <span className="text-sm font-semibold">{inColdStorage.length} En Cámara Fría</span>
        </div>
        <div className="flex items-center gap-2 bg-ok-muted text-ok px-4 py-2 rounded-lg">
          <CheckCircle2 className="h-4 w-4" />
          <span className="text-sm font-semibold">{readyExport.length} Listos Exportar</span>
        </div>
      </div>

      {/* Simulation controls */}
      <div className="flex gap-2 flex-wrap">
        <button onClick={() => simulateTimePassing(15)} className="border border-info/30 text-info px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-info-muted flex items-center gap-1">
          <Play className="h-3 w-3" /> +15 min
        </button>
        <button onClick={() => simulateTimePassing(30)} className="border border-info/30 text-info px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-info-muted flex items-center gap-1">
          <Play className="h-3 w-3" /> +30 min
        </button>
        <button onClick={() => simulateTimePassing(60)} className="border border-info/30 text-info px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-info-muted flex items-center gap-1">
          <Play className="h-3 w-3" /> +60 min
        </button>
      </div>

      {/* BLOCKED PALLETS */}
      {blocked.length > 0 && (
        <div className="space-y-3">
          <h2 className="flex items-center gap-2 text-lg font-bold text-blocked">
            <ShieldAlert className="h-5 w-5" /> 🚨 Pallets Bloqueados — Acción Requerida
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {blocked.map(p => (
              <div key={p.id} className="border-2 border-blocked/40 bg-card rounded-xl p-4 pulse-blocked relative">
                <div className="absolute top-3 right-3">
                  <StateBadge state={p.state} />
                </div>
                <h3 className="font-bold text-foreground text-lg">{p.id}</h3>
                <p className="text-xs text-muted-foreground">{p.producerName} · {p.farm}</p>

                <div className="mt-4 space-y-2">
                  <div className="flex items-center justify-between p-2 rounded bg-blocked-muted">
                    <div className="flex items-center gap-2">
                      <Thermometer className="h-4 w-4 text-blocked" />
                      <span className="text-sm">Temperatura</span>
                    </div>
                    <span className="font-bold text-blocked">{p.currentTemp}°F ❌</span>
                  </div>
                  <div className="flex items-center justify-between p-2 rounded bg-blocked-muted">
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-blocked" />
                      <span className="text-sm">Tiempo</span>
                    </div>
                    <span className="font-bold text-blocked">{p.preCoolingElapsed} / {p.minPreCoolingTime} min ❌</span>
                  </div>
                </div>

                <div className="mt-3 p-2 rounded bg-blocked-muted border border-blocked/20">
                  <p className="text-xs text-blocked font-medium">{p.blockReason}</p>
                </div>

                <div className="mt-4 space-y-2">
                  <button disabled className="w-full bg-muted text-muted-foreground py-2 rounded-lg text-xs font-medium cursor-not-allowed flex items-center justify-center gap-1">
                    <ArrowRight className="h-3 w-3" /> Mover a Cámara — DESHABILITADO
                  </button>
                  {canOverride ? (
                    <button onClick={() => setOverrideModal(p.id)} className="w-full bg-warning text-warning-foreground py-2 rounded-lg text-xs font-semibold hover:opacity-90 flex items-center justify-center gap-1">
                      <ShieldCheck className="h-3 w-3" /> Anular Bloqueo (Supervisor)
                    </button>
                  ) : (
                    <button disabled className="w-full bg-muted text-muted-foreground py-2 rounded-lg text-xs font-medium cursor-not-allowed">
                      Solo Supervisor puede anular
                    </button>
                  )}
                  <button onClick={() => simulateTempDrop(p.id, 4)} className="w-full border border-info/30 text-info py-1.5 rounded-lg text-xs hover:bg-info-muted flex items-center justify-center gap-1">
                    <Thermometer className="h-3 w-3" /> Simular -4°F
                  </button>
                  <button onClick={() => navigate('/pallets')} className="w-full text-xs text-muted-foreground hover:text-foreground py-1">
                    Ver trazabilidad completa →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* IN PRECOOLING */}
      {inPrecooling.length > 0 && (
        <div className="space-y-3">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-foreground">
            <Clock className="h-5 w-5 text-warning" /> En Pre-enfriamiento — Evaluación Automática
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {inPrecooling.map(p => {
              const tempOk = p.currentTemp <= p.requiredTemp;
              const timeOk = p.preCoolingElapsed >= p.minPreCoolingTime;
              const progressPct = Math.min(100, (p.preCoolingElapsed / p.minPreCoolingTime) * 100);

              return (
                <div key={p.id} className="border border-warning/30 bg-card rounded-xl p-4">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="font-bold text-foreground">{p.id}</h3>
                    <StateBadge state={p.state} />
                  </div>
                  <p className="text-xs text-muted-foreground mb-3">{p.producerName} · {p.boxType}</p>

                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">Temperatura</span>
                      <span className={`font-semibold ${tempOk ? 'text-ok' : 'text-warning'}`}>{p.currentTemp}°F {tempOk ? '✅' : '⏳'}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">Tiempo</span>
                      <span className={`font-semibold ${timeOk ? 'text-ok' : 'text-warning'}`}>{p.preCoolingElapsed} / {p.minPreCoolingTime} min {timeOk ? '✅' : '⏳'}</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2 mt-1">
                      <div className={`h-2 rounded-full transition-all ${progressPct >= 100 ? 'bg-ok' : 'bg-warning'}`} style={{ width: `${progressPct}%` }} />
                    </div>
                    <p className="text-[10px] text-muted-foreground text-center">
                      {tempOk && timeOk ? '✅ El sistema lo moverá a LISTO automáticamente' : '⏳ El sistema evaluará automáticamente...'}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* READY FOR COLD STORAGE */}
      {readyCold.length > 0 && (
        <div className="space-y-3">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-foreground">
            <CheckCircle2 className="h-5 w-5 text-ok" /> Listos para Cámara Fría — Cumplimiento Verificado
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {readyCold.map(p => (
              <div key={p.id} className="border border-ok/30 bg-card rounded-xl p-4">
                <div className="flex items-center justify-between mb-1">
                  <h3 className="font-bold text-foreground">{p.id}</h3>
                  <StateBadge state={p.state} />
                </div>
                <p className="text-xs text-muted-foreground mb-2">{p.producerName} · Temp: {p.currentTemp}°F ✅</p>
                <button
                  onClick={() => transitionPallet(p.id, 'move-cold-storage', operatorName)}
                  className="w-full bg-ok text-ok-foreground py-2 rounded-lg text-xs font-semibold hover:opacity-90 flex items-center justify-center gap-1"
                >
                  <ArrowRight className="h-3 w-3" /> Mover a Cámara Fría
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* IN COLD STORAGE */}
      {inColdStorage.length > 0 && (
        <div className="space-y-3">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-foreground">
            <Thermometer className="h-5 w-5 text-info" /> En Cámara Fría
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {inColdStorage.map(p => (
              <div key={p.id} className="border border-info/20 bg-card rounded-xl p-4">
                <div className="flex items-center justify-between mb-1">
                  <h3 className="font-bold text-foreground">{p.id}</h3>
                  <StateBadge state={p.state} />
                </div>
                <p className="text-xs text-muted-foreground mb-2">{p.producerName} · {p.currentTemp}°F</p>
                <button
                  onClick={() => transitionPallet(p.id, 'mark-ready', operatorName)}
                  className="w-full bg-ok text-ok-foreground py-2 rounded-lg text-xs font-semibold hover:opacity-90 flex items-center justify-center gap-1"
                >
                  <CheckCircle2 className="h-3 w-3" /> Marcar Listo para Exportar
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* READY FOR EXPORT */}
      {readyExport.length > 0 && (
        <div className="space-y-3">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-foreground">
            <CheckCircle2 className="h-5 w-5 text-ok" /> Listos para Exportar
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {readyExport.map(p => (
              <div key={p.id} className="border border-ok/20 bg-card rounded-xl p-4">
                <div className="flex items-center justify-between mb-1">
                  <h3 className="font-bold text-foreground">{p.id}</h3>
                  <StateBadge state={p.state} />
                </div>
                <p className="text-xs text-muted-foreground mb-2">{p.producerName} · {p.boxType} × {p.boxCount}</p>
                <button
                  onClick={() => transitionPallet(p.id, 'export', operatorName)}
                  className="w-full bg-primary text-primary-foreground py-2 rounded-lg text-xs font-semibold hover:opacity-90 flex items-center justify-center gap-1"
                >
                  <Play className="h-3 w-3" /> Confirmar Exportación
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Override modal */}
      {overrideModal && (
        <div className="fixed inset-0 z-50 bg-foreground/30 flex items-center justify-center p-4" onClick={() => setOverrideModal(null)}>
          <div className="bg-card rounded-xl p-6 max-w-md w-full shadow-xl" onClick={e => e.stopPropagation()}>
            <h3 className="font-bold text-lg text-foreground mb-1">⚠️ Anulación de Bloqueo</h3>
            <p className="text-sm text-muted-foreground mb-4">Pallet: <strong>{overrideModal}</strong></p>
            <div className="p-3 bg-warning-muted rounded-lg mb-4 text-sm text-warning">
              <AlertTriangle className="h-4 w-4 inline mr-1" />
              Esta acción fuerza el movimiento de un pallet que NO cumple las reglas del sistema. Se registrará permanentemente como excepción auditada.
            </div>
            <label className="block text-sm font-medium mb-1">Razón de la anulación *</label>
            <textarea
              value={overrideReason}
              onChange={e => setOverrideReason(e.target.value)}
              placeholder="Explique la justificación..."
              className="w-full border rounded-lg p-3 text-sm bg-muted focus:outline-none focus:ring-2 focus:ring-ring h-24 resize-none"
            />
            <p className="text-xs text-muted-foreground mt-1">Supervisor: {supervisorName} · {new Date().toLocaleString()}</p>
            <div className="flex gap-3 mt-4">
              <button onClick={() => { setOverrideModal(null); setOverrideReason(''); }} className="flex-1 border py-2 rounded-lg text-sm font-medium hover:bg-muted">
                Cancelar
              </button>
              <button
                disabled={!overrideReason.trim()}
                onClick={() => { overridePallet(overrideModal, supervisorName, overrideReason); setOverrideModal(null); setOverrideReason(''); }}
                className="flex-1 bg-warning text-warning-foreground py-2 rounded-lg text-sm font-semibold hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Confirmar Anulación
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
