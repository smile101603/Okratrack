import { workers } from '@/data/mockData';
import { KPICard } from '@/components/KPICard';
import { Users, DollarSign, Clock } from 'lucide-react';

export default function LaborPage() {
  const totalPay = workers.reduce((s, w) => s + w.estimatedPay, 0);
  const totalHours = workers.reduce((s, w) => s + w.hoursWorked, 0);
  const departments = [...new Set(workers.map(w => w.department))];
  const byDept = departments.map(d => ({
    dept: d,
    count: workers.filter(w => w.department === d).length,
    cost: workers.filter(w => w.department === d).reduce((s, w) => s + w.estimatedPay, 0),
    hours: workers.filter(w => w.department === d).reduce((s, w) => s + w.hoursWorked, 0),
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-foreground">Planilla y Mano de Obra</h1>
        <p className="text-sm text-muted-foreground">Control de personal, turnos y costos laborales del día</p>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <KPICard icon={Users} title="Trabajadores" value={workers.length} subtitle="activos hoy" />
        <KPICard icon={Clock} title="Horas Totales" value={totalHours} subtitle="horas trabajadas" variant="info" />
        <KPICard icon={DollarSign} title="Costo Total" value={`$${totalPay.toLocaleString()}`} subtitle="estimado del día" variant="warning" />
      </div>

      {/* By department */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
        {byDept.map(d => (
          <div key={d.dept} className="kpi-card">
            <h3 className="font-semibold text-sm text-foreground">{d.dept}</h3>
            <div className="grid grid-cols-3 gap-2 mt-2 text-sm">
              <div><p className="text-xs text-muted-foreground">Personal</p><p className="font-bold">{d.count}</p></div>
              <div><p className="text-xs text-muted-foreground">Horas</p><p className="font-bold">{d.hours}</p></div>
              <div><p className="text-xs text-muted-foreground">Costo</p><p className="font-bold">${d.cost}</p></div>
            </div>
          </div>
        ))}
      </div>

      <div className="kpi-card overflow-x-auto">
        <h2 className="section-header">Detalle de Personal</h2>
        <table className="data-table">
          <thead>
            <tr className="text-left text-xs text-muted-foreground uppercase tracking-wider border-b">
              <th className="pb-2 pr-4">Nombre</th>
              <th className="pb-2 pr-4">Rol</th>
              <th className="pb-2 pr-4">Departamento</th>
              <th className="pb-2 pr-4">Turno</th>
              <th className="pb-2 pr-4">Horas</th>
              <th className="pb-2 pr-4">Tarifa/Hr</th>
              <th className="pb-2">Estimado</th>
            </tr>
          </thead>
          <tbody>
            {workers.map(w => (
              <tr key={w.id} className="border-b border-border/50 last:border-0">
                <td className="py-2.5 pr-4 font-medium">{w.name}</td>
                <td className="py-2.5 pr-4 text-muted-foreground">{w.role}</td>
                <td className="py-2.5 pr-4">{w.department}</td>
                <td className="py-2.5 pr-4 text-xs">{w.shift}</td>
                <td className="py-2.5 pr-4 font-semibold">{w.hoursWorked}</td>
                <td className="py-2.5 pr-4">${w.payRate}</td>
                <td className="py-2.5 font-semibold">${w.estimatedPay}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
