'use client';

import { motion } from 'framer-motion';
import { ArrowLeft, CoinGlyph, Inbox } from '@/components/shared/dot-icons';
import { type ReactNode } from 'react';
import { Link } from '@/lib/router';
import { formatCoins } from '@/lib/format';
import { cn } from '@/lib/utils';

/* ------------------------------------------------------------------ */
/* Coin                                                                */
/* ------------------------------------------------------------------ */

export function Coin({ className }: { className?: string }) {
  return <CoinGlyph className={cn('size-4 shrink-0 text-amber-400', className)} />;
}

export function CoinAmount({
  value,
  className,
  iconClassName,
}: {
  value: number | string | null | undefined;
  className?: string;
  iconClassName?: string;
}) {
  return (
    <span className={cn('inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap align-middle font-medium', className)}>
      <Coin className={cn('h-4 w-4', iconClassName)} />
      <span key={value} className="matrix-number digit-change">{formatCoins(value)}</span>
    </span>
  );
}

/* ------------------------------------------------------------------ */
export { Avatar } from './matrix-avatar';

/* Page chrome                                                         */
/* ------------------------------------------------------------------ */

export function PageHeader({
  title,
  description,
  backHref,
  actions,
  accent,
}: {
  title: ReactNode;
  description?: ReactNode;
  backHref?: string;
  actions?: ReactNode;
  accent?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.2, 0.8, 0.2, 1] }}
      className="mb-6 flex flex-col gap-4 sm:mb-8 md:flex-row md:items-end md:justify-between"
    >
      <div className="min-w-0 [overflow-wrap:anywhere]">
        {backHref && (
          <Link
            href={backHref}
            className="mb-3 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            Назад
          </Link>
        )}
        <h1 className={cn('font-display text-2xl font-bold leading-tight sm:text-4xl', accent)}>
          {title}
        </h1>
        {description && <p className="mt-2 max-w-2xl text-pretty text-sm text-muted-foreground sm:text-base">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2 md:shrink-0">{actions}</div>}
    </motion.div>
  );
}

export function SectionTitle({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <h2 className={cn('font-display text-lg font-semibold tracking-tight sm:text-xl', className)}>
      {children}
    </h2>
  );
}

/* ------------------------------------------------------------------ */
/* States                                                              */
/* ------------------------------------------------------------------ */

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="panel flex flex-col items-center justify-center gap-3 px-6 py-14 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/5 text-muted-foreground">
        {icon ?? <Inbox className="h-5 w-5" />}
      </span>
      <div>
        <p className="font-medium">{title}</p>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function LoadingBlock({ label = 'Загружаем данные...' }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-muted-foreground">
      <span className="relative flex h-9 w-9">
        <span className="absolute inset-0 animate-ping rounded-full bg-primary/20" />
        <span className="absolute inset-1 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </span>
      <span className="text-sm">{label}</span>
    </div>
  );
}

export function StatCard({
  icon,
  label,
  value,
  hint,
  valueClassName,
}: {
  icon?: ReactNode;
  label: string;
  value: ReactNode;
  hint?: string;
  valueClassName?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.2, 0.8, 0.2, 1] }}
      className="panel flex min-w-0 flex-col p-3.5 sm:p-5"
    >
      <div className="flex items-center gap-2 text-muted-foreground max-sm:[&>svg]:hidden">
        {icon}
        <span className="text-xs font-medium sm:uppercase sm:tracking-wider">{label}</span>
      </div>
      <div className={cn('mt-auto pt-3 font-display text-lg font-bold [overflow-wrap:anywhere] sm:text-2xl', valueClassName)}>{typeof value === 'number' ? <span className="matrix-number">{value}</span> : value}</div>
      {hint && <div className="mt-1 text-xs text-muted-foreground [overflow-wrap:anywhere]">{hint}</div>}
    </motion.div>
  );
}

export function StatusBadge({
  status,
  className,
}: {
  status: string;
  className?: string;
}) {
  const map: Record<string, { label: string; cls: string }> = {
    open: { label: 'Открыта', cls: 'bg-emerald-400/10 text-emerald-300 border-emerald-400/25' },
    in_progress: { label: 'В работе', cls: 'bg-white/10 text-white border-white/25' },
    submitted: { label: 'На проверке', cls: 'bg-white/10 text-neutral-200 border-white/20' },
    completed: { label: 'Выполнено', cls: 'bg-primary/10 text-primary border-primary/30' },
    cancelled: { label: 'Отменена', cls: 'bg-[#a855f7]/10 text-[#c084fc] border-[#a855f7]/30' },
    active: { label: 'Активен', cls: 'bg-emerald-400/10 text-emerald-300 border-emerald-400/25' },
    finished: { label: 'Завершён', cls: 'bg-white/5 text-muted-foreground border-white/15' },
    new: { label: 'Новый', cls: 'bg-white/10 text-white border-white/25' },
    processing: { label: 'В обработке', cls: 'bg-white/10 text-neutral-200 border-white/20' },
  };
  const item = map[status] ?? { label: status, cls: 'bg-white/5 text-muted-foreground border-white/15' };
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium',
        item.cls,
        className
      )}
    >
      {item.label}
    </span>
  );
}
