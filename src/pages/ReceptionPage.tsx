import { useState } from 'react';
import { usePallets } from '@/context/PalletContext';
import { producers, type UserRole } from '@/data/mockData';
import { Plus, Search, FileText } from 'lucide-react';

interface ReceptionPageProps {
  role: UserRole;
}

export default function ReceptionPage({ role }: ReceptionPageProps) {
  const { batches, registerIntake, createPalletFromBatches } = usePallets();
  const [selectedVoucher, setSelectedVoucher] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showNewIntake, setShowNewIntake] = useState(false);
  const [showCreatePallet, setShowCreatePallet] = useState(false);
  const [selectedBatches, setSelectedBatches] = useState<string[]>([]);

  // New intake form state
  const [newIntake, setNewIntake] = useState({
    producerId: 'P001',
    grossWeight: 2500,
    tare: 300,
    qualityGrade: 'A',
    condition: 'Fresh, good quality',
    vehicle: 'HN-CH-0000',
  });

  const filtered = batches.filter(b =>
    b.producerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    b.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const voucher = selectedVoucher ? batches.find(b => b.id === selectedVoucher) : null;

  const handleRegisterIntake = () => {
    const producer = producers.find(p => p.id === newIntake.producerId);
    if (!producer) return;
    registerIntake({
      producerId: newIntake.producerId,
      producerName: producer.name,
      farm: producer.farm,
      vehicle: newIntake.vehicle,
      dateReceived: new Date().toISOString().replace('T', ' ').slice(0, 16),
      grossWeight: newIntake.grossWeight,
      tare: newIntake.tare,
      netWeight: newIntake.grossWeight - newIntake.tare,
      qualityGrade: newIntake.qualityGrade,
      condition: newIntake.condition,
      receivedBy: role === 'operator' ? 'Luis Aguilar' : 'Sandra Mejía',
    });
    setShowNewIntake(false);
  };

  const handleCreatePallet = () => {
    if (selectedBatches.length === 0) return;
    createPalletFromBatches(selectedBatches, '7kg', role === 'operator' ? 'Equipo Línea 1' : 'Equipo Línea 2');
    setSelectedBatches([]);
    setShowCreatePallet(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-foreground">Recepción de Producto</h1>
          <p className="text-sm text-muted-foreground">Registro de entregas → Creación de pallets → Flujo al pre-enfriamiento</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowNewIntake(true)} className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium hover:opacity-90">
            <Plus className="h-4 w-4" /> Registrar Recepción
          </button>
          <button onClick={() => setShowCreatePallet(true)} className="flex items-center gap-2 border px-4 py-2 rounded-lg text-sm font-medium hover:bg-muted">
            <Plus className="h-4 w-4" /> Crear Pallet
          </button>
        </div>
      </div>

      {/* New intake modal */}
      {showNewIntake && (
        <div className="fixed inset-0 z-50 bg-foreground/30 flex items-center justify-center p-4" onClick={() => setShowNewIntake(false)}>
          <div className="bg-card rounded-xl p-6 max-w-lg w-full shadow-xl" onClick={e => e.stopPropagation()}>
            <h3 className="font-bold text-lg mb-4">Registrar Nueva Recepción</h3>
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium">Productor</label>
                <select value={newIntake.producerId} onChange={e => setNewIntake(s => ({ ...s, producerId: e.target.value }))} className="w-full border rounded-lg px-3 py-2 text-sm bg-muted mt-1">
                  {producers.map(p => <option key={p.id} value={p.id}>{p.name} — {p.farm}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-medium">Peso Bruto (lbs)</label>
                  <input type="number" value={newIntake.grossWeight} onChange={e => setNewIntake(s => ({ ...s, grossWeight: +e.target.value }))} className="w-full border rounded-lg px-3 py-2 text-sm bg-muted mt-1" />
                </div>
                <div>
                  <label className="text-sm font-medium">Tara (lbs)</label>
                  <input type="number" value={newIntake.tare} onChange={e => setNewIntake(s => ({ ...s, tare: +e.target.value }))} className="w-full border rounded-lg px-3 py-2 text-sm bg-muted mt-1" />
                </div>
              </div>
              <div className="bg-ok-muted rounded-lg p-3 text-center">
                <span className="text-sm text-muted-foreground">Peso Neto: </span>
                <span className="text-lg font-bold text-ok">{(newIntake.grossWeight - newIntake.tare).toLocaleString()} lbs</span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-medium">Calidad</label>
                  <select value={newIntake.qualityGrade} onChange={e => setNewIntake(s => ({ ...s, qualityGrade: e.target.value }))} className="w-full border rounded-lg px-3 py-2 text-sm bg-muted mt-1">
                    <option>A+</option><option>A</option><option>B+</option><option>B</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium">Vehículo</label>
                  <input type="text" value={newIntake.vehicle} onChange={e => setNewIntake(s => ({ ...s, vehicle: e.target.value }))} className="w-full border rounded-lg px-3 py-2 text-sm bg-muted mt-1" />
                </div>
              </div>
              <div className="flex gap-3 mt-4">
                <button onClick={() => setShowNewIntake(false)} className="flex-1 border py-2 rounded-lg text-sm hover:bg-muted">Cancelar</button>
                <button onClick={handleRegisterIntake} className="flex-1 bg-primary text-primary-foreground py-2 rounded-lg text-sm font-semibold hover:opacity-90">Registrar</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create pallet modal */}
      {showCreatePallet && (
        <div className="fixed inset-0 z-50 bg-foreground/30 flex items-center justify-center p-4" onClick={() => setShowCreatePallet(false)}>
          <div className="bg-card rounded-xl p-6 max-w-lg w-full shadow-xl" onClick={e => e.stopPropagation()}>
            <h3 className="font-bold text-lg mb-2">Crear Pallet</h3>
            <p className="text-sm text-muted-foreground mb-4">Seleccione lotes para vincular al nuevo pallet. El pallet se creará en estado RECIBIDO.</p>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {batches.slice(0, 8).map(b => (
                <label key={b.id} className={`flex items-center gap-3 p-2 rounded-lg border cursor-pointer ${selectedBatches.includes(b.id) ? 'border-primary bg-primary/5' : 'hover:bg-muted'}`}>
                  <input type="checkbox" checked={selectedBatches.includes(b.id)} onChange={e => {
                    if (e.target.checked) setSelectedBatches(s => [...s, b.id]);
                    else setSelectedBatches(s => s.filter(id => id !== b.id));
                  }} className="rounded" />
                  <div>
                    <span className="text-sm font-medium">{b.id}</span>
                    <span className="text-xs text-muted-foreground ml-2">{b.producerName} · {b.netWeight} lbs</span>
                  </div>
                </label>
              ))}
            </div>
            <div className="flex gap-3 mt-4">
              <button onClick={() => setShowCreatePallet(false)} className="flex-1 border py-2 rounded-lg text-sm hover:bg-muted">Cancelar</button>
              <button onClick={handleCreatePallet} disabled={selectedBatches.length === 0} className="flex-1 bg-primary text-primary-foreground py-2 rounded-lg text-sm font-semibold disabled:opacity-50">
                Crear Pallet ({selectedBatches.length} lotes)
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <input type="text" placeholder="Buscar por productor o lote..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="w-full pl-10 pr-4 py-2 border rounded-lg text-sm bg-card focus:outline-none focus:ring-2 focus:ring-ring" />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 kpi-card">
          <h2 className="section-header">Recepciones del Día</h2>
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr className="text-left text-xs text-muted-foreground uppercase tracking-wider border-b">
                  <th className="pb-2 pr-3">Baucher</th>
                  <th className="pb-2 pr-3">Lote</th>
                  <th className="pb-2 pr-3">Productor</th>
                  <th className="pb-2 pr-3">Peso Neto</th>
                  <th className="pb-2 pr-3">Calidad</th>
                  <th className="pb-2 pr-3">Hora</th>
                  <th className="pb-2"></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(b => (
                  <tr key={b.id} className="border-b border-border/50 last:border-0 hover:bg-muted/30 cursor-pointer" onClick={() => setSelectedVoucher(b.id)}>
                    <td className="py-2.5 pr-3 text-xs font-mono text-muted-foreground">{b.voucherNumber}</td>
                    <td className="py-2.5 pr-3 font-medium">{b.id}</td>
                    <td className="py-2.5 pr-3">{b.producerName}</td>
                    <td className="py-2.5 pr-3 font-semibold">{b.netWeight.toLocaleString()} lbs</td>
                    <td className="py-2.5 pr-3">
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${b.qualityGrade.includes('A') ? 'status-ok' : 'status-warning'}`}>
                        {b.qualityGrade}
                      </span>
                    </td>
                    <td className="py-2.5 pr-3 text-muted-foreground text-xs">{b.dateReceived.split(' ')[1]}</td>
                    <td className="py-2.5">
                      <button className="text-info hover:text-info/80"><FileText className="h-4 w-4" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="kpi-card">
          <h2 className="section-header">Baucher de Pesaje</h2>
          {voucher ? (
            <div className="border rounded-lg p-4 space-y-3 bg-muted/30">
              <div className="text-center border-b pb-3">
                <p className="text-xs text-muted-foreground uppercase tracking-widest">Empacadora de Okra</p>
                <p className="font-bold text-foreground text-lg">Baucher de Pesaje</p>
                <p className="text-xs font-mono text-info">{voucher.voucherNumber}</p>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-muted-foreground">Lote:</span><span className="font-medium">{voucher.id}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Productor:</span><span className="font-medium">{voucher.producerName}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Finca:</span><span className="font-medium">{voucher.farm}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Vehículo:</span><span className="font-medium">{voucher.vehicle}</span></div>
                <hr />
                <div className="flex justify-between"><span className="text-muted-foreground">Peso Bruto:</span><span>{voucher.grossWeight.toLocaleString()} lbs</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Tara:</span><span>{voucher.tare.toLocaleString()} lbs</span></div>
                <div className="flex justify-between font-bold text-base"><span>Peso Neto:</span><span className="text-ok">{voucher.netWeight.toLocaleString()} lbs</span></div>
                <hr />
                <div className="flex justify-between"><span className="text-muted-foreground">Calidad:</span><span className="font-medium">{voucher.qualityGrade}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Condición:</span><span className="text-xs">{voucher.condition}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Recibido por:</span><span>{voucher.receivedBy}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Fecha/Hora:</span><span className="text-xs">{voucher.dateReceived}</span></div>
              </div>
              <button className="w-full bg-primary text-primary-foreground py-2 rounded-lg text-sm font-medium mt-2 hover:opacity-90">
                Imprimir Baucher
              </button>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-8">Seleccione una recepción para ver el baucher</p>
          )}
        </div>
      </div>
    </div>
  );
}
