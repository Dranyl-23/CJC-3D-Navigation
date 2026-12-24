import { AlertTriangle, CheckCircle2, ShieldCheck } from 'lucide-react';
import type { ConfidenceLevel } from '../campus-data/types';

interface ConfidenceBadgeProps {
  confidence: ConfidenceLevel;
  size?: 'sm' | 'md';
}

const CONFIDENCE_CONFIG: Record<
  ConfidenceLevel,
  {
    label: string;
    classes: string;
    Icon: typeof AlertTriangle;
    description: string;
  }
> = {
  provisional: {
    label: 'Provisional',
    classes: 'border-amber-300 bg-amber-50 text-amber-900',
    Icon: AlertTriangle,
    description: 'Approximate prototype data; not yet verified on site.',
  },
  owner_confirmed: {
    label: 'Owner Confirmed',
    classes: 'border-sky-300 bg-sky-50 text-sky-900',
    Icon: CheckCircle2,
    description: 'Confirmed by an authorized Cor Jesu College representative.',
  },
  survey_verified: {
    label: 'Survey Verified',
    classes: 'border-emerald-300 bg-emerald-50 text-emerald-900',
    Icon: ShieldCheck,
    description: 'Supported by measurements, current plans, or on-site survey.',
  },
};

export function ConfidenceBadge({
  confidence,
  size = 'sm',
}: ConfidenceBadgeProps) {
  const { label, classes, Icon, description } = CONFIDENCE_CONFIG[confidence];
  return (
    <span
      title={description}
      className={`inline-flex items-center gap-1 rounded-full border font-semibold ${classes} ${
        size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
      }`}
    >
      <Icon className={size === 'sm' ? 'h-3 w-3 shrink-0' : 'h-3.5 w-3.5 shrink-0'} aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
