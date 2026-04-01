import { useState } from 'react';
import { usePallets } from '@/context/PalletContext';
import { StateBadge } from '@/components/StateBadge';
import { FileText, Printer, Download } from 'lucide-react';

const reportTypes = [
  { id: 'intake', name: 'Reporte de Recepción', desc: 'Resumen de entregas por día' },
  { id: 'producer', name: 'Resumen por Productor', desc: 'Entregas, peso y calidad por proveedor' },
  { id: 'traceability', name: 'Trazabilidad de Pallet', desc: 'Historial completo de un pallet' },
  { id: 'coldchain', name: 'Cumplimiento Cadena de Frío', desc: 'Pallets conformes vs bloqueados' },
  { id: 'blocked', name: 'Incidencias de Bloqueo', desc: 'Pallets bloqueados y anulaciones' },
  { id: 'inventory', name: 'Movimiento de Inventario', desc: 'Consumo y stock de materiales' },
  { id: 'labor', name: 'Resumen de Planilla', desc: 'Horas y costos laborales' },
  { id: 'kpi', name: 'Snapshot Ejecutivo KPI', desc: 'Indicadores clave para gerencia' },
];

export default function ReportsPage() {
  const { pallets } = usePallets();
  const [activeReport, setActiveReport] = useState<string>('traceability');
  const [selectedPalletId, setSelectedPalletId] = useState(pallets[0]?.id || '');
  const selectedPallet = pallets.find(p => p.id === selectedPalletId) || pallets[0];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-foreground">Reportes Operacionales</h1>
        <p className="text-sm text-muted-foreground">Generación de documentos formales y reportes de auditoría</p>
      </div>

      <div className="grid md:grid-cols-4 gap-3">
        {reportTypes.map(r => (
          <button key={r.id} onClick={() => setActiveReport(r.id)} className={`text-left p-3 rounded-lg border transition-colors ${activeReport === r.id ? 'border-primary bg-primary/5' : 'hover:bg-muted'}`}>
            <div className="flex items-center gap-2 mb-1">
              <FileText className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-semibold">{r.name}</span>
            </div>
            <p className="text-xs text-muted-foreground">{r.desc}</p>
          </button>
        ))}
      </div>

      {activeReport === 'traceability' && selectedPallet && (
        <div className="space-y-4">
          <div className="flex gap-3 items-center">
            <select value={selectedPalletId} onChange={e => setSelectedPalletId(e.target.value)} className="border rounded-lg px-3 py-2 text-sm bg-card focus:outline-none focus:ring-2 focus:ring-ring">
              {pallets.map(p => <option key={p.id} value={p.id}>{p.id}</option>)}
            </select>
            <button className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium hover:opacity-90">
              <Printer className="h-4 w-4" /> Imprimir
            </button>
            <button className="flex items-center gap-2 border px-4 py-2 rounded-lg text-sm font-medium hover:bg-muted">
              <Download className="h-4 w-4" /> Exportar PDF
            </button>
          </div>

          <div className="bg-card border rounded-xl p-8 max-w-3xl shadow-sm">
            <div className="text-center border-b pb-4 mb-6">
              <p className="text-xs text-muted-foreground uppercase tracking-[0.3em]">Empacadora de Okra · Honduras</p>
              <h2 className="text-xl font-bold text-foreground mt-1">Reporte de Trazabilidad de Pallet</h2>
              <p className="text-sm text-muted-foreground mt-1">Generado: {new Date().toLocaleDateString('es-HN')}</p>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6">
              <div>
                <h3 className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Información del Pallet</h3>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between"><span className="text-muted-foreground">ID Pallet:</span><span className="font-bold">{selectedPallet.id}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Estado:</span><StateBadge state={selectedPallet.state} /></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Lotes:</span><span className="font-medium">{selectedPallet.batchIds.join(', ')}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Tipo Caja:</span><span>{selectedPallet.boxType} × {selectedPallet.boxCount}</span></div>
                </div>
              </div>
              <div>
                <h3 className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Origen</h3>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between"><span className="text-muted-foreground">Productor:</span><span className="font-medium">{selectedPallet.producerName}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Finca:</span><span>{selectedPallet.farm}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Empacado:</span><span>{selectedPallet.packedAt}</span></div>
                </div>
              </div>
            </div>

            <div className="mb-6">
              <h3 className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Cadena de Frío</h3>
              <div className="grid grid-cols-3 gap-3 text-sm">
                <div className="p-2 bg-muted rounded text-center">
                  <p className="text-xs text-muted-foreground">Temp. Producto</p>
                  <p className={`text-lg font-bold ${selectedPallet.currentTemp > selectedPallet.requiredTemp ? 'text-blocked' : 'text-ok'}`}>{selectedPallet.currentTemp}°F</p>
                </div>
                <div className="p-2 bg-muted rounded text-center">
                  <p className="text-xs text-muted-foreground">Pre-enfriamiento</p>
                  <p className="text-lg font-bold">{selectedPallet.preCoolingElapsed} min</p>
                </div>
                <div className="p-2 bg-muted rounded text-center">
                  <p className="text-xs text-muted-foreground">Estado</p>
                  <StateBadge state={selectedPallet.state} />
                </div>
              </div>
            </div>

            <div className="mb-6">
              <h3 className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Historial de Estados</h3>
              <table className="data-table">
                <thead><tr className="text-xs text-muted-foreground uppercase border-b">
                  <th className="pb-1 pr-3 text-left">De</th><th className="pb-1 pr-3 text-left">A</th><th className="pb-1 pr-3 text-left">Fecha/Hora</th><th className="pb-1 pr-3 text-left">Operador</th><th className="pb-1 text-left">Nota</th>
                </tr></thead>
                <tbody>
                  {selectedPallet.stateHistory.map((t, i) => (
                    <tr key={i} className="border-b border-border/30 last:border-0 text-sm">
                      <td className="py-1.5 pr-3"><StateBadge state={t.from} /></td>
                      <td className="py-1.5 pr-3"><StateBadge state={t.to} /></td>
                      <td className="py-1.5 pr-3 text-xs">{t.timestamp}</td>
                      <td className="py-1.5 pr-3">{t.operator}</td>
                      <td className="py-1.5 text-xs text-muted-foreground">{t.note || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {selectedPallet.overrides.length > 0 && (
              <div className="mb-6">
                <h3 className="text-xs text-warning uppercase tracking-wider mb-2">⚠️ Anulaciones Registradas</h3>
                {selectedPallet.overrides.map((o, i) => (
                  <div key={i} className="p-3 bg-warning-muted rounded text-sm">
                    <p><strong>{o.supervisor}</strong> — {o.timestamp}</p>
                    <p className="text-muted-foreground">{o.reason}</p>
                  </div>
                ))}
              </div>
            )}

            {selectedPallet.shipmentRef && (
              <div className="p-3 bg-ok-muted rounded-lg text-sm text-center">
                <p className="font-semibold">Embarque Asignado: {selectedPallet.shipmentRef}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {activeReport !== 'traceability' && (
        <div className="kpi-card text-center py-12">
          <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
          <h3 className="font-semibold text-foreground">Vista previa del reporte</h3>
          <p className="text-sm text-muted-foreground">Seleccione los parámetros y genere el reporte de {reportTypes.find(r => r.id === activeReport)?.name}</p>
          <button className="mt-4 bg-primary text-primary-foreground px-6 py-2 rounded-lg text-sm font-medium hover:opacity-90">
            Generar Reporte
          </button>
        </div>
      )}
    </div>
  );
}
