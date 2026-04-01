import { usePallets, STATE_LABELS, type PalletState } from '@/context/PalletContext';
import { KPICard } from '@/components/KPICard';
import { StateBadge } from '@/components/StateBadge';
import { inventoryItems, workers } from '@/data/mockData';
import {
  Weight, Box, ShieldAlert, CheckCircle2, Thermometer, DollarSign, AlertTriangle, Users, ArrowRight,
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { useNavigate } from 'react-router-dom';

export default function DashboardPage() {
  const { pallets, batches, getBlockedPallets, getBottlenecks } = usePallets();
  const navigate = useNavigate();

  const blocked = getBlockedPallets();
  const inPrecooling = pallets.filter(p => p.state === 'IN_PRECOOLING');
  const readyExport = pallets.filter(p => p.state === 'READY_FOR_EXPORT');
  const readyCold = pallets.filter(p => p.state === 'READY_FOR_COLD_STORAGE');
  const exported = pallets.filter(p => p.state === 'EXPORTED');
  const lowStockItems = inventoryItems.filter(i => i.currentStock <= i.minThreshold);
  const totalIntakeToday = batches.reduce((s, b) => s + b.netWeight, 0);
  const totalLabor = workers.reduce((s, w) => s + w.estimatedPay, 0);
  const pendingPayments = 12480;

  const bottlenecks = getBottlenecks();

  const stageColors: Record<PalletState, string> = {
    RECEIVED: 'hsl(210, 70%, 50%)',
    PACKED: 'hsl(210, 50%, 60%)',
    IN_PRECOOLING: 'hsl(38, 92%, 50%)',
    BLOCKED: 'hsl(0, 72%, 51%)',
    READY_FOR_COLD_STORAGE: 'hsl(152, 60%, 50%)',
    IN_COLD_STORAGE: 'hsl(210, 70%, 50%)',
    READY_FOR_EXPORT: 'hsl(152, 60%, 40%)',
    EXPORTED: 'hsl(215, 28%, 17%)',
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-foreground">Centro de Operaciones</h1>
        <p className="text-sm text-muted-foreground">Vista general de la planta · Sistema activo con reglas de bloqueo automático</p>
      </div>

      {/* BLOCKED ALERT - TOP PRIORITY */}
      {blocked.length > 0 && (
        <div className="border-2 border-blocked/40 bg-blocked-muted rounded-xl p-4 pulse-blocked cursor-pointer" onClick={() => navigate('/cold-chain')}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <ShieldAlert className="h-8 w-8 text-blocked" />
              <div>
                <h2 className="text-lg font-bold text-blocked">🚨 {blocked.length} Pallet{blocked.length > 1 ? 's' : ''} BLOQUEADO{blocked.length > 1 ? 'S' : ''}</h2>
                <p className="text-sm text-muted-foreground">Requieren atención inmediata — movimiento bloqueado por el sistema</p>
              </div>
            </div>
            <ArrowRight className="h-5 w-5 text-blocked" />
          </div>
          <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-2">
            {blocked.slice(0, 3).map(p => (
              <div key={p.id} className="bg-card/80 rounded-lg p-2.5 border border-blocked/20">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-sm">{p.id}</span>
                  <span className="text-blocked text-xs font-semibold">{p.currentTemp}°F</span>
                </div>
                <p className="text-xs text-muted-foreground truncate">{p.blockReason}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* KPI Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <KPICard icon={Weight} title="Recepción Hoy" value={`${totalIntakeToday.toLocaleString()} lbs`} subtitle={`${batches.length} lotes`} variant="info" />
        <KPICard icon={Box} title="Pre-enfriamiento" value={inPrecooling.length + blocked.length} subtitle={`${blocked.length} bloqueados`} variant="warning" />
        <KPICard icon={ShieldAlert} title="Bloqueados" value={blocked.length} subtitle="movimiento impedido" variant="blocked" />
        <KPICard icon={CheckCircle2} title="Listos Exportar" value={readyExport.length} subtitle="pallets conformes" variant="ok" />
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <KPICard icon={Thermometer} title="Listos para Cámara" value={readyCold.length} subtitle="cumplieron reglas" variant="ok" />
        <KPICard icon={DollarSign} title="Pagos Pendientes" value={`$${pendingPayments.toLocaleString()}`} subtitle="productores" />
        <KPICard icon={AlertTriangle} title="Stock Bajo" value={lowStockItems.length} subtitle="items bajo mínimo" variant="warning" />
        <KPICard icon={Users} title="Costo Laboral Hoy" value={`$${totalLabor.toLocaleString()}`} subtitle={`${workers.length} trabajadores`} />
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {/* Bottleneck visualization */}
        <div className="kpi-card">
          <h2 className="section-header">Distribución de Pallets por Estado</h2>
          <p className="text-xs text-muted-foreground mb-3">Dónde se acumulan pallets — identifique cuellos de botella</p>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={bottlenecks} layout="vertical" margin={{ left: 10 }}>
                <XAxis type="number" hide />
                <YAxis type="category" dataKey="label" width={130} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" radius={[0, 4, 4, 0]} barSize={22}>
                  {bottlenecks.map((entry, index) => (
                    <Cell key={index} fill={stageColors[entry.state] || '#888'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Blocked pallet alerts */}
        <div className="kpi-card">
          <h2 className="section-header flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-blocked" />
            Alertas Activas
          </h2>
          {blocked.length === 0 ? (
            <div className="flex items-center justify-center py-8 text-ok">
              <CheckCircle2 className="h-6 w-6 mr-2" />
              <span className="font-medium">Sin pallets bloqueados</span>
            </div>
          ) : (
            <div className="space-y-3">
              {blocked.map(p => (
                <div key={p.id} className="border border-blocked/20 bg-blocked-muted rounded-lg p-3 pulse-blocked cursor-pointer" onClick={() => navigate('/cold-chain')}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-semibold text-sm text-foreground">{p.id}</span>
                    <StateBadge state={p.state} />
                  </div>
                  <p className="text-xs text-muted-foreground">{p.producerName} · {p.farm}</p>
                  <p className="text-xs text-blocked font-medium mt-1">{p.blockReason}</p>
                  <div className="flex gap-4 mt-2 text-xs text-muted-foreground">
                    <span>Temp: <strong className="text-foreground">{p.currentTemp}°F</strong></span>
                    <span>Tiempo: <strong className="text-foreground">{p.preCoolingElapsed} min</strong></span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent intake */}
      <div className="kpi-card">
        <h2 className="section-header">Recepción Reciente</h2>
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr className="text-left text-xs text-muted-foreground uppercase tracking-wider border-b">
                <th className="pb-2 pr-4">Lote</th>
                <th className="pb-2 pr-4">Productor</th>
                <th className="pb-2 pr-4">Finca</th>
                <th className="pb-2 pr-4">Peso Neto</th>
                <th className="pb-2 pr-4">Calidad</th>
                <th className="pb-2">Hora</th>
              </tr>
            </thead>
            <tbody>
              {batches.slice(0, 6).map(b => (
                <tr key={b.id} className="border-b border-border/50 last:border-0">
                  <td className="py-2.5 pr-4 font-medium text-foreground">{b.id}</td>
                  <td className="py-2.5 pr-4">{b.producerName}</td>
                  <td className="py-2.5 pr-4 text-muted-foreground">{b.farm}</td>
                  <td className="py-2.5 pr-4 font-medium">{b.netWeight.toLocaleString()} lbs</td>
                  <td className="py-2.5 pr-4">
                    <span className={b.qualityGrade.includes('A') ? 'status-ok' : 'status-warning'}>
                      {' '}{b.qualityGrade}{' '}
                    </span>
                  </td>
                  <td className="py-2.5 text-muted-foreground">{b.dateReceived.split(' ')[1]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Export readiness */}
      <div className="grid md:grid-cols-2 gap-4">
        <div className="kpi-card">
          <h2 className="section-header flex items-center gap-2">
            <Thermometer className="h-5 w-5 text-info" />
            Cumplimiento Cadena de Frío
          </h2>
          <div className="space-y-2">
            {(() => {
              const compliant = pallets.filter(p => p.status === 'compliant' || p.status === 'overridden').length;
              const total = pallets.length;
              const pct = Math.round((compliant / total) * 100);
              return (
                <>
                  <div className="flex justify-between items-center p-2 rounded bg-muted">
                    <span className="text-sm">Pallets Conformes</span>
                    <span className="text-sm font-semibold">{compliant}/{total}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${pct >= 80 ? 'status-ok' : 'status-warning'}`}>{pct}%</span>
                  </div>
                  <div className="flex justify-between items-center p-2 rounded bg-muted">
                    <span className="text-sm">Bloqueados Activos</span>
                    <span className={`text-sm font-bold ${blocked.length > 0 ? 'text-blocked' : 'text-ok'}`}>{blocked.length}</span>
                  </div>
                  <div className="flex justify-between items-center p-2 rounded bg-muted">
                    <span className="text-sm">Exportados Hoy</span>
                    <span className="text-sm font-semibold">{exported.length}</span>
                  </div>
                </>
              );
            })()}
          </div>
        </div>
        <div className="kpi-card">
          <h2 className="section-header flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-ok" />
            Listos para Exportación
          </h2>
          <div className="space-y-2">
            {readyExport.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">Sin pallets listos para exportar</p>
            ) : (
              readyExport.map(p => (
                <div key={p.id} className="flex justify-between items-center p-2 rounded bg-muted">
                  <span className="text-sm font-medium">{p.id}</span>
                  <span className="text-xs text-muted-foreground">{p.boxType} · {p.boxCount} cajas</span>
                  <StateBadge state={p.state} />
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
