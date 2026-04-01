import { inventoryItems } from '@/data/mockData';
import { Package, AlertTriangle, CheckCircle2 } from 'lucide-react';

export default function InventoryPage() {
  const lowStock = inventoryItems.filter(i => i.currentStock <= i.minThreshold);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-foreground">Inventario de Materiales</h1>
        <p className="text-sm text-muted-foreground">Control de empaques, materiales e insumos</p>
      </div>

      {lowStock.length > 0 && (
        <div className="grid md:grid-cols-2 gap-3">
          {lowStock.map(item => (
            <div key={item.id} className="border border-warning/30 bg-warning-muted rounded-lg p-4 flex items-center gap-3">
              <AlertTriangle className="h-5 w-5 text-warning shrink-0" />
              <div>
                <p className="font-semibold text-sm">{item.name}</p>
                <p className="text-xs text-muted-foreground">Stock: <strong className="text-warning">{item.currentStock}</strong> {item.unit} · Mínimo: {item.minThreshold}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="kpi-card overflow-x-auto">
        <table className="data-table">
          <thead>
            <tr className="text-left text-xs text-muted-foreground uppercase tracking-wider border-b">
              <th className="pb-2 pr-4">Item</th>
              <th className="pb-2 pr-4">Categoría</th>
              <th className="pb-2 pr-4">Stock Actual</th>
              <th className="pb-2 pr-4">Uso Diario</th>
              <th className="pb-2 pr-4">Mínimo</th>
              <th className="pb-2 pr-4">Días Restantes</th>
              <th className="pb-2">Estado</th>
            </tr>
          </thead>
          <tbody>
            {inventoryItems.map(item => {
              const daysLeft = Math.floor(item.currentStock / item.dailyUsage);
              const isLow = item.currentStock <= item.minThreshold;
              return (
                <tr key={item.id} className="border-b border-border/50 last:border-0">
                  <td className="py-3 pr-4 font-medium">{item.name}</td>
                  <td className="py-3 pr-4 text-muted-foreground">{item.category}</td>
                  <td className={`py-3 pr-4 font-semibold ${isLow ? 'text-warning' : ''}`}>{item.currentStock.toLocaleString()} {item.unit}</td>
                  <td className="py-3 pr-4">{item.dailyUsage}</td>
                  <td className="py-3 pr-4">{item.minThreshold}</td>
                  <td className={`py-3 pr-4 font-semibold ${daysLeft <= 3 ? 'text-blocked' : daysLeft <= 7 ? 'text-warning' : 'text-ok'}`}>{daysLeft} días</td>
                  <td className="py-3">
                    {isLow ? (
                      <span className="status-blocked text-xs px-2 py-0.5 rounded-full">Reordenar</span>
                    ) : (
                      <span className="status-ok text-xs px-2 py-0.5 rounded-full">Normal</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
