'use client';

import { RewardImage } from '@/components/shared/reward-image';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Check, Package } from '@/components/shared/dot-icons';
import { api } from '@/lib/api';
import { Link } from '@/lib/router';
import { Skeleton } from '@/components/ui/skeleton';
import { CoinAmount } from '@/components/shared/ui-kit';

export function RewardShelf({ catalogHref }: { catalogHref: string }) {
  const { data, isPending, isError, refetch } = useQuery({ queryKey: ['reward-showcase'], queryFn: api.products.showcase });
  const [picked, setPicked] = useState<number | null>(null);
  const items = data?.products ?? [];
  const selected = items.find(item => item.id === picked) ?? items[0];


  if (isPending) return (
    <div role="status" className="panel grid overflow-hidden rounded-3xl md:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
      <span className="sr-only">Загрузка наград</span>
      <Skeleton className="aspect-[4/3] rounded-none md:aspect-auto md:min-h-80" />
      <div className="flex flex-col justify-center gap-5 p-4 sm:p-7 lg:p-9">
        <Skeleton className="h-8 w-2/3" />
        <div className="grid gap-1">
          {[0, 1, 2].map(i => <Skeleton key={i} className="h-[50px] rounded-xl" />)}
        </div>
        <Skeleton className="h-10 w-44 rounded-full" />
      </div>
    </div>
  );

  return <div className="panel overflow-hidden rounded-3xl">
    {selected ? <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
      <figure className="relative m-0 flex aspect-[4/3] items-center justify-center bg-neutral-900 md:aspect-auto md:min-h-80">
        <div className="absolute inset-0 grid place-items-center">
          <RewardImage src={selected.imageUrl} alt={selected.title}
            fallback={<Package aria-label="Без фото" className="size-20 text-muted-foreground" />} />
        </div>
      </figure>
      <div className="flex min-w-0 flex-col justify-center gap-5 p-4 sm:p-7 lg:p-9">
        <h3 className="font-display text-xl font-bold sm:text-2xl">Из каталога наград</h3>
        <div aria-label="Выбрать награду" role="group" className="grid gap-1">
          {items.map(item => <button key={item.id} type="button" aria-pressed={selected.id === item.id} onClick={() => setPicked(item.id)}
            className="flex min-w-0 items-center justify-between gap-3 rounded-xl border border-transparent px-3 py-3 text-left hover:bg-white/5 aria-pressed:border-violet-400/40 aria-pressed:bg-violet-400/10">
            <span className="flex min-w-0 items-center gap-2 text-sm font-semibold [overflow-wrap:anywhere] sm:text-base">
              <Check size={16} aria-hidden="true" className={selected.id === item.id ? 'shrink-0 text-violet-300' : 'invisible shrink-0'} />
              {item.title}
            </span>
            <CoinAmount value={item.price}/>
          </button>)}
        </div>
        <Link href={catalogHref} className="inline-flex w-fit items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-black hover:bg-violet-100">Открыть каталог <ArrowRight size={16}/></Link>
      </div>
    </div> : <div className="space-y-3 p-6" role="status">
      <p>{isError ? 'Не удалось загрузить награды.' : 'Сейчас нет наград в наличии.'}</p>
      {isError && <button className="underline" onClick={() => refetch()}>Повторить</button>}
    </div>}
  </div>;
}
