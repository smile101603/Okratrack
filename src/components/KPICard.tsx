import { cn } from '@/lib/utils';
import { type LucideIcon } from 'lucide-react';

interface KPICardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  variant?: 'default' | 'ok' | 'blocked' | 'warning' | 'info';
  className?: string;
}

export function KPICard({ title, value, subtitle, icon: Icon, variant = 'default', className }: KPICardProps) {
  const iconBg: Record<string, string> = {
    default: 'bg-secondary text-foreground',
    ok: 'bg-ok-muted text-ok',
    blocked: 'bg-blocked-muted text-blocked',
    warning: 'bg-warning-muted text-warning',
    info: 'bg-info-muted text-info',
  };

  return (
    <div className={cn('kpi-card flex items-start gap-3', className)}>
      <div className={cn('rounded-lg p-2.5 shrink-0', iconBg[variant])}>
        <Icon className="h-5 w-5" />
      </div>
      <div className="min-w-0">
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">{title}</p>
        <p className="text-2xl font-bold text-foreground leading-tight">{value}</p>
        {subtitle && <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>}
      </div>
    </div>
  );
}
