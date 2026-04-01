import { producers, pallets, intakeBatches } from '@/data/mockData';
import { Users, TrendingUp, DollarSign, Star } from 'lucide-react';
import { useState } from 'react';

export default function ProducersPage() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = selectedId ? producers.find(p => p.id === selectedId) : null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-foreground">Gestión de Productores</h1>
        <p className="text-sm text-muted-foreground">Información de proveedores, rendimiento y pagos</p>
      </div>

      {selected ? (
        <div className="space-y-4">
          <button onClick={() => setSelectedId(null)} className="text-sm text-muted-foreground hover:text-foreground">← Volver</button>
          <div className="kpi-card">
            <h2 className="text-lg font-bold">{selected.name}</h2>
            <p className="text-sm text-muted-foreground">{selected.farm} · {selected.location}</p>
            <p className="text-sm text-muted-foreground">{selected.contact} · {selected.phone}</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="kpi-card"><p className="text-xs text-muted-foreground">Entregas</p><p className="text-2xl font-bold">{selected.totalDeliveries}</p></div>
            <div className="kpi-card"><p className="text-xs text-muted-foreground">Peso Aceptado</p><p className="text-2xl font-bold">{selected.acceptedWeight.toLocaleString()} lbs</p></div>
            <div className="kpi-card"><p className="text-xs text-muted-foreground">Calidad Prom.</p><p className="text-2xl font-bold">{selected.avgQuality}/10</p></div>
            <div className="kpi-card"><p className="text-xs text-muted-foreground">Pago Pendiente</p><p className="text-2xl font-bold text-ok">${selected.pendingPayment.toLocaleString()}</p></div>
          </div>
          {/* Linked intakes */}
          <div className="kpi-card">
            <h3 className="section-header">Recepciones Recientes</h3>
            <table className="data-table">
              <thead><tr className="text-left text-xs text-muted-foreground uppercase border-b">
                <th className="pb-2 pr-3">Lote</th><th className="pb-2 pr-3">Fecha</th><th className="pb-2 pr-3">Peso Neto</th><th className="pb-2">Calidad</th>
              </tr></thead>
              <tbody>
                {intakeBatches.filter(b => b.producerId === selected.id).map(b => (
                  <tr key={b.id} className="border-b border-border/50 last:border-0">
                    <td className="py-2 pr-3 font-medium">{b.id}</td>
                    <td className="py-2 pr-3 text-muted-foreground text-xs">{b.dateReceived}</td>
                    <td className="py-2 pr-3 font-semibold">{b.netWeight.toLocaleString()} lbs</td>
                    <td className="py-2"><span className={`text-xs px-2 py-0.5 rounded-full ${b.qualityGrade.includes('A') ? 'status-ok' : 'status-warning'}`}>{b.qualityGrade}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {producers.map(p => (
            <div key={p.id} onClick={() => setSelectedId(p.id)} className="kpi-card cursor-pointer hover:shadow-md transition-shadow">
              <div className="flex items-center gap-3 mb-3">
                <div className="bg-primary/10 rounded-full p-2">
                  <Users className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">{p.name}</h3>
                  <p className="text-xs text-muted-foreground">{p.farm}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div><span className="text-muted-foreground text-xs block">Entregas</span><span className="font-semibold">{p.totalDeliveries}</span></div>
                <div><span className="text-muted-foreground text-xs block">Calidad</span><span className="font-semibold flex items-center gap-1"><Star className="h-3 w-3 text-warning" />{p.avgQuality}</span></div>
                <div><span className="text-muted-foreground text-xs block">Aceptado</span><span className="font-semibold">{(p.acceptedWeight / 1000).toFixed(1)}k lbs</span></div>
                <div><span className="text-muted-foreground text-xs block">Pendiente</span><span className="font-semibold text-ok">${p.pendingPayment.toLocaleString()}</span></div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
