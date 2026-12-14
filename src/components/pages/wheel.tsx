'use client';

import { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { Clock, Sparkles } from '@/components/shared/dot-icons';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { formatCoins, formatDateTime } from '@/lib/format';
import { useAuthStore } from '@/store/auth';
import type { SpinResult, WheelPrize } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { CoinAmount, EmptyState, LoadingBlock, PageHeader } from '@/components/shared/ui-kit';
import { PageContainer } from '@/components/shared/decor';
import { cn } from '@/lib/utils';

function Dial({ prizes, active, result, spinning }: {
  prizes: WheelPrize[]; active: number; result?: number; spinning: boolean;
}) {
  const step = 360 / prizes.length;
  // Leave one empty column between sectors.
  const columns = Math.max(2, Math.floor(112 / prizes.length) - 1);
  const arcs = [181, 172, 163, 154].map(r =>
    Array.from({ length: columns }, (_, i) => {
      const a = step * ((i + 1) / (columns + 1) - 0.5) * Math.PI / 180;
      return `M${(r * Math.sin(a)).toFixed(2)} ${(-r * Math.cos(a)).toFixed(2)}h0`;
    }).join('')
  );
  const amount = result ?? prizes[active]?.amount;
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[440px]" aria-hidden="true">
      <svg viewBox="-200 -200 400 400" className="size-full">
        <circle r="196" fill="#0c0c0c" stroke="#313131" />
        <circle r="87" fill="#141414" stroke="#333" strokeWidth="2" strokeDasharray="1 5" />
        {prizes.map((prize, i) => {
          const selected = i === active;
          const angle = i * step;
          return (
            <g key={prize.id} transform={`rotate(${angle})`}>
              {arcs.map((path, row) => (
                <path key={row} d={path} fill="none" strokeLinecap="round" strokeWidth={selected ? 6.6 : 5.7}
                  stroke={selected ? '#c28aff' : ['#ededed', '#a8a8a8', '#696969', '#414141'][row]} />
              ))}
              <g transform={`translate(0 -121) rotate(${-angle})`}>
                <text textAnchor="middle" dominantBaseline="central" fill={selected ? '#d4acff' : '#f2f2f2'}
                  className="matrix-number" fontSize={Math.min(21, 160 / prizes.length)}>{prize.amount}</text>
              </g>
              <circle cy="-96" r={selected ? 4 : 2} fill={selected ? '#c28aff' : '#555'} />
            </g>
          );
        })}
      </svg>
      <div className="absolute inset-[29%] flex flex-col items-center justify-center">
        {amount == null ? <Sparkles className="size-[45%] text-violet-300" /> :
          <span className="matrix-number text-[clamp(1.6rem,6vw,3rem)] leading-none">{amount > 0 ? '+' : ''}{amount}</span>}
        <span className="mt-2 text-[10px] text-neutral-400 sm:text-sm">
          {spinning ? 'Вращение' : result != null ? 'Сегодня' : 'Приз дня'}
        </span>
      </div>
    </div>
  );
}

export default function WheelPage() {
  const user = useAuthStore(s => s.user);
  const qc = useQueryClient();
  const reduced = useReducedMotion();
  const infoQ = useQuery({ queryKey: ['wheel'], queryFn: api.wheel.info, staleTime: 0 });
  const info = infoQ.data;
  const prizes = info?.prizes ?? [];
  const [spin, setSpin] = useState<SpinResult | null>(null);
  const [cursor, setCursor] = useState(-1);
  const [reveal, setReveal] = useState(false);
  const mutation = useMutation({
    mutationFn: api.wheel.spin,
    onSuccess: (res) => {
      setSpin(res);
      setReveal(false);
      // Inactive queries still refresh if the user left before the response arrived.
      for (const key of ['wheel', 'me', 'transactions', 'leaderboard', 'room']) {
        qc.invalidateQueries({ queryKey: [key], refetchType: 'none' });
      }
    },
    onError: (err: Error) => {
      toast.error(err.message);
      qc.invalidateQueries({ queryKey: ['wheel'] });
    },
  });
  const winner = spin ? prizes.findIndex(p => p.id === spin.prize.id) : -1;
  useEffect(() => {
    if (!spin || reveal) return;
    let frame = 0;
    const start = performance.now();
    const update = (now: number) => {
      const t = reduced || winner < 0 ? 1 : Math.min(1, Math.max(0, now - start) / 3600);
      if (t < 1) {
        const distance = (3 * prizes.length + winner) * (1 - (1 - t) ** 2);
        setCursor(Math.floor(distance) % prizes.length);
        frame = requestAnimationFrame(update);
      } else {
        setReveal(true);
      }
    };
    frame = requestAnimationFrame(update);
    return () => {
      cancelAnimationFrame(frame);
      qc.invalidateQueries({ queryKey: ['wheel'] });
      qc.invalidateQueries({ queryKey: ['me'] });
    };
  }, [spin, reveal, prizes.length, reduced, winner, qc]);

  const spinning = mutation.isPending || Boolean(spin && !reveal);
  const today = info && !info.canSpin ? info.lastSpin : null;
  const result = reveal ? spin?.prize.amount : today?.amount;
  const active = spinning ? cursor : reveal ? winner : prizes.findIndex(p => p.id === today?.prizeId);
  return (
    <div className="py-8 sm:py-12">
      <PageContainer>
        <PageHeader title="Колесо фортуны" backHref="/room" description="Одно бесплатное вращение в день."
          actions={<CoinAmount value={user?.balance} className="text-xl" />} />
        {infoQ.isLoading ? <LoadingBlock layout="wheel" /> : !prizes.length ? (
          <EmptyState title={infoQ.isError ? 'Не удалось загрузить призы' : 'Призы пока не добавлены'}
            action={<Button onClick={() => infoQ.refetch()}>Обновить</Button>} />
        ) : (
          <div className="grid items-start gap-5 lg:grid-cols-[1.25fr_1fr]">
            <section className="panel relative p-4 sm:p-8">
              {reveal && <span className="light-wave" aria-hidden="true" />}
              <Dial prizes={prizes} active={active} result={spinning ? undefined : result} spinning={spinning} />
              <div className="mx-auto mt-5 max-w-[410px] text-center" role="status">
                {result != null && !spinning ? (
                  <>
                    <p className="font-semibold">{result > 0 ? `Ваш выигрыш — ${formatCoins(result)} коинов` : 'Сегодня без выигрыша'}</p>
                    <p className="mt-1 text-sm text-neutral-400">Следующее вращение завтра</p>
                  </>
                ) : (
                  <Button size="lg" className="w-full" disabled={spinning || !info?.canSpin}
                    onClick={() => mutation.mutate()}>
                    <Sparkles className="size-5" />{spinning ? 'Крутим…' : 'Крутить колесо'}
                  </Button>
                )}
              </div>
            </section>
            <div className="grid gap-5">
              <section className="panel p-5 sm:p-6">
                <h2 className="mb-3 text-lg font-semibold">Возможные выигрыши</h2>
                <ol className="grid grid-cols-2 gap-2">
                  {prizes.map((p, i) => (
                    <li key={p.id} className={cn('flex flex-col gap-1 rounded-xl border p-3 sm:p-4',
                      active === i ? 'border-violet-400 bg-violet-400/10' : 'border-white/10 bg-[#101010]')}>
                      <span className="text-xs text-neutral-400">{p.label}</span>
                      <CoinAmount value={p.amount} className="text-xl" iconClassName="text-neutral-300" />
                    </li>
                  ))}
                </ol>
              </section>
              <section className="panel p-5 sm:p-6">
                <h2 className="flex items-center gap-2 font-semibold"><Clock className="size-5" />История вращений</h2>
                {!info?.history.length && <p className="mt-3 text-sm text-neutral-400">Здесь появится результат первого вращения.</p>}
                {info?.history.map(s => (
                  <div key={s.id} className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
                    <span className="text-sm text-neutral-400">{formatDateTime(s.createdAt)}</span>
                    <CoinAmount value={s.amount} />
                  </div>
                ))}
              </section>
            </div>
          </div>
        )}
      </PageContainer>
    </div>
  );
}
