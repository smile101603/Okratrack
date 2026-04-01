import { type PalletState, STATE_LABELS, STATE_COLORS } from '@/context/PalletContext';
import { cn } from '@/lib/utils';

interface StateBadgeProps {
  state: PalletState;
  className?: string;
  size?: 'sm' | 'md';
}

export function StateBadge({ state, className, size = 'sm' }: StateBadgeProps) {
  const base = 'inline-flex items-center rounded-full font-semibold';
  const sizeClass = size === 'md' ? 'px-3 py-1 text-sm' : 'px-2.5 py-0.5 text-xs';
  const colorMap: Record<string, string> = {
    blocked: 'status-blocked',
    warning: 'status-warning',
    ok: 'status-ok',
    info: 'status-info',
  };
  const colorClass = colorMap[STATE_COLORS[state]] || 'status-info';

  return (
    <span className={cn(base, sizeClass, colorClass, className)}>
      {state === 'BLOCKED' && '🚫 '}{STATE_LABELS[state]}
    </span>
  );
}
