import { type PalletStatus, type PalletStage, getStatusLabel, getStageLabel } from '@/data/mockData';
import { cn } from '@/lib/utils';

interface StatusBadgeProps {
  status: PalletStatus;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const base = 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold';
  const variants: Record<PalletStatus, string> = {
    'blocked': 'status-blocked',
    'in-progress': 'status-warning',
    'compliant': 'status-ok',
    'overridden': 'status-info',
  };
  return <span className={cn(base, variants[status], className)}>{getStatusLabel(status)}</span>;
}

interface StageBadgeProps {
  stage: PalletStage;
  className?: string;
}

export function StageBadge({ stage, className }: StageBadgeProps) {
  const base = 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium';
  const variants: Record<PalletStage, string> = {
    'intake': 'status-info',
    'packed': 'status-info',
    'pre-cooling': 'status-warning',
    'cold-storage': 'status-ok',
    'ready': 'status-ok',
    'exported': 'bg-primary text-primary-foreground',
  };
  return <span className={cn(base, variants[stage], className)}>{getStageLabel(stage)}</span>;
}
