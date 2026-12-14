'use client';

import { usePathname } from 'next/navigation';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { PageContainer } from './decor';

type Layout = 'rows' | 'tasks' | 'employees' | 'catalog' | 'auctions' | 'surveys' | 'leaderboards'
  | 'challenges' | 'cabinet' | 'profile' | 'wheel' | 'cart' | 'pomodoro' | 'stats' | 'quest' | 'room' | 'admin' | 'table' | 'settings';

function repeat(count: number, render: (index: number) => React.ReactNode) {
  return Array.from({ length: count }, (_, i) => render(i));
}

function Rows({ count = 4 }: { count?: number }) {
  return <div className="divide-y divide-white/5">
    {repeat(count, i => (
      <div key={i} className="flex items-center gap-3 py-3">
        <Skeleton className="size-9 shrink-0 rounded-full" />
        <div className="flex-1 space-y-2">
          <Skeleton className={i % 2 ? 'h-4 w-2/3' : 'h-4 w-1/2'} />
          <Skeleton className="h-3 w-1/3" />
        </div>
        <Skeleton className="h-4 w-12" />
      </div>
    ))}
  </div>;
}

export function BadgeShelfSkeleton() {
  return (
    <div role="status" className="badge-shelf">
      <span className="sr-only">Загрузка бейджей</span>
      <Skeleton className="mb-4 h-7 w-28" />
      <div className="badge-grid">
        {[0, 1, 2, 3].map(i => (
          <div key={i} className="badge-tile" aria-hidden="true">
            <Skeleton className="size-12 rounded-xl" />
            <Skeleton className="h-4 w-4/5" />
          </div>
        ))}
      </div>
    </div>
  );
}

function Stats({ admin = false }: { admin?: boolean }) {
  return <div className={cn("grid gap-3 min-[360px]:grid-cols-2 sm:gap-4", admin ? "xl:grid-cols-4" : "lg:grid-cols-4")}>
    {repeat(admin ? 8 : 4, i => <div key={i} className="panel space-y-3 p-3.5 sm:p-5">
      <Skeleton className="h-4 w-2/3" />
      <Skeleton className="h-8 w-1/2" />
    </div>)}
  </div>;
}

function Placeholder({ layout }: { layout: Layout }) {
  switch (layout) {
    case 'room':
      return <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {repeat(10, i => (
          <div key={i} className={cn('panel flex min-h-36 flex-col justify-between gap-6 p-4 sm:min-h-44 sm:p-5',
            i === 0 && 'col-span-2', i === 4 && 'col-span-2 max-lg:row-start-4')}>
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className={i === 2 ? 'size-16 self-center rounded-full' : 'h-9 w-1/2'} />
            <Skeleton className="h-3 w-1/3" />
          </div>
        ))}
      </div>;
    case 'stats': return <Stats />;
    case 'admin': return <Stats admin />;
    case 'cabinet':
      return <div className="space-y-6"><Stats /><Placeholder layout="challenges" /></div>;
    case 'profile':
      return <div className="grid gap-6 lg:grid-cols-[1fr_2fr]">
        <div className="panel h-fit p-5">
          <Skeleton className="mx-auto mb-4 size-24 rounded-full" />
          <Skeleton className="mx-auto h-6 w-1/2" /><Rows count={3} />
        </div>
        <div className="space-y-8">
          <BadgeShelfSkeleton />
          <div className="panel p-5"><Rows /></div>
        </div>
      </div>;
    case 'cart':
    case 'challenges':
      return <div className={cn('grid gap-6', layout === 'cart' ? 'lg:grid-cols-[2fr_1fr]' :
        'lg:grid-cols-[2fr_3fr]')}>
        <div className="panel p-5">
          <Skeleton className="mb-4 h-6 w-1/2" /><Rows count={3} />
        </div>
        <div className="panel space-y-5 p-5">
          <Skeleton className="h-6 w-2/3" /><Skeleton className="h-3 w-full" />
          <Rows count={layout === 'cart' ? 1 : 3} /><Skeleton className="h-10 w-full" />
        </div>
      </div>;
    case 'wheel':
    case 'pomodoro':
      return <div className={cn('grid gap-5', layout === 'wheel' ? 'lg:grid-cols-[1.25fr_1fr]' : 'lg:grid-cols-[minmax(0,1fr)_320px]')}>
        <div className="panel grid place-items-center gap-6 p-6">
          <Skeleton className={cn("aspect-square w-full rounded-full", layout === "wheel" ? "max-w-[440px]" : "max-w-[260px] sm:max-w-[300px]")} />
          <Skeleton className="h-10 w-1/2 rounded-full" />
        </div>
        <div className="panel p-5"><Skeleton className="mb-4 h-6 w-1/2" /><Rows count={5} /></div>
      </div>;
    case 'quest':
      return <div className="space-y-5">
        <div className="panel space-y-4 p-5"><Skeleton className="h-4 w-40" /><Skeleton className="h-2 w-full" /></div>
        <div className="space-y-3">
          {repeat(5, i => <div key={i} className="panel flex gap-4 p-4 sm:p-5">
            <Skeleton className="size-10 rounded-full" />
            <div className="flex-1 space-y-3">
              <Skeleton className="h-5 w-1/2" /><Skeleton className="h-4 w-4/5" /><Skeleton className="h-5 w-16" />
            </div>
          </div>)}
        </div>
      </div>;
    case 'surveys':
      return <div className="max-w-3xl space-y-5">
        {repeat(2, i => <div key={i} className="panel space-y-4 p-5">
          <Skeleton className="h-6 w-2/3" /><Skeleton className="h-4 w-1/2" />
          {repeat(3, j => <Skeleton key={j} className="h-12 w-full rounded-xl" />)}
        </div>)}
      </div>;
    case 'settings':
      return <div className="grid gap-4 sm:grid-cols-2">
        {repeat(6, i => <div key={i} className="space-y-2">
          <Skeleton className="h-4 w-28" /><Skeleton className="h-10 w-full" />
        </div>)}
      </div>;
    case 'table':
      return <div className="divide-y divide-white/5">
        {repeat(6, i => <div key={i} className="flex items-center gap-6 py-3">
          <Skeleton className="h-4 flex-1" />
          <Skeleton className="h-5 w-1/5" />
          <Skeleton className="hidden h-4 w-1/5 md:block" />
          <Skeleton className="size-8" />
        </div>)}
      </div>;
    case 'rows': return <Rows />;
    case 'leaderboards':
      return <div className="grid flex-1 gap-4 sm:grid-cols-2 lg:max-h-[40rem]">
        {repeat(4, i => <div key={i} className="panel flex flex-col gap-6 p-5 lg:p-7">
          <div className="flex items-start gap-4">
            <Skeleton className="size-11 rounded-2xl" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-6 w-2/3" />
              <Skeleton className="h-4 w-full" />
            </div>
          </div>
          <Skeleton className="mt-auto h-5 w-32" />
        </div>)}
      </div>;
    default:
      return <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {repeat(6, i => (
          <div key={i} className="panel overflow-hidden">
            {(layout === 'catalog' || layout === 'auctions') && <Skeleton className={cn("w-full rounded-none", layout === "auctions" ? "aspect-[16/10]" : "aspect-[4/3]")} />}
            <div className="space-y-4 p-5">
              <div className="flex items-center gap-3">
                {layout === 'employees' && <Skeleton className="size-12 shrink-0 rounded-full" />}
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="h-3.5 w-1/2" />
                </div>
              </div>
              <Skeleton className={layout === 'employees' ? 'h-6 w-2/5 rounded-full' : 'h-4 w-full'} />
              <Skeleton className={layout === 'employees' ? 'h-5 w-full' : 'h-10 w-full'} />
            </div>
          </div>
        ))}
      </div>;
  }
}

export function LoadingBlock({ layout = 'rows', label = 'Загрузка данных' }: { layout?: Layout; label?: string }) {
  return <div role="status" className="flex min-w-0 flex-1 flex-col">
    <span className="sr-only">{label}</span>
    <div aria-hidden="true" className="grid flex-1 grid-cols-1"><Placeholder layout={layout} /></div>
  </div>;
}

function AuthSkeleton() {
  return <div className="auth-stage" role="status">
    <span className="sr-only">Загрузка формы входа</span>
    <PageContainer className="auth-container">
      <div className="auth-frame panel" aria-hidden="true">
        <div className="auth-intro">
          <Skeleton className="mb-9 h-9 w-48" />
          <Skeleton className="mb-6 h-[clamp(5.4rem,8.2vw,7.56rem)] w-3/4" />
          {repeat(4, i => <Skeleton key={i} className="my-2 h-8 w-4/5" />)}
          <Skeleton className="mt-6 h-4 w-2/3" />
        </div>
        <div className="auth-form gap-6">
          <Skeleton className="h-8 w-3/4 lg:hidden" />
          <Skeleton className="h-[46px] rounded-xl" />
          {repeat(2, i => <div key={i} className="space-y-2"><Skeleton className="h-3.5 w-16" /><Skeleton className="h-[46px]" /></div>)}
          <Skeleton className="h-[46px] bg-white/15" />
          <Skeleton className="h-4 w-4/5 lg:hidden" />
        </div>
      </div>
      {process.env.NODE_ENV !== 'production' && <Skeleton className="mx-auto mt-4 h-4 w-24" />}
    </PageContainer>
  </div>;
}

const layouts: Record<string, Layout> = {
  '/cabinet': 'cabinet', '/room': 'room', '/room/tasks': 'tasks', '/room/auctions': 'auctions',
  '/room/wheel': 'wheel', '/room/pomodoro': 'pomodoro', '/room/quest': 'quest',
  '/room/challenges': 'challenges', '/room/surveys': 'surveys', '/room/leaderboards': 'leaderboards',
  '/catalog': 'catalog', '/employees': 'employees', '/cart': 'cart', '/admin': 'admin',
};

export function RouteSkeleton() {
  const path = usePathname();
  if (path === '/auth') return <AuthSkeleton />;
  const layout = path.startsWith('/employees/') ? 'profile' : layouts[path] ?? 'rows';
  return <PageContainer className="flex flex-col py-8 sm:py-12">
    <div aria-hidden="true" className="mb-6 space-y-3 sm:mb-8">
      {!['room', 'admin', 'catalog', 'employees'].includes(layout) && <Skeleton className="h-5 w-16" />}
      <Skeleton className="h-8 w-2/3 max-w-xs sm:h-11" />
      {!['room', 'admin'].includes(layout) && <Skeleton className="h-5 w-4/5 max-w-md" />}
    </div>
    {['tasks', 'employees', 'catalog'].includes(layout) && <Skeleton className="mb-6 h-10 w-full max-w-md" />}
    {layout === 'catalog' && <div className="mb-6 flex gap-2">
      {repeat(3, i => <Skeleton key={i} className="h-9 w-20 rounded-full" />)}
    </div>}
    {layout === 'admin' ? (
      <div className="grid gap-6 lg:grid-cols-[220px_minmax(0,1fr)]">
        <Skeleton className="h-10 lg:h-96" />
        <LoadingBlock layout="admin" />
      </div>
    ) : <LoadingBlock layout={layout} label="Загрузка раздела" />}
  </PageContainer>;
}

export function ShellSkeleton() {
  return <div className="flex min-h-dvh flex-col">
    <PageContainer className="flex h-[65px] items-center justify-between">
      <Skeleton className="h-8 w-32" />
      <Skeleton className="hidden h-4 w-2/5 lg:block" />
      <Skeleton className="h-9 w-24 rounded-full" />
    </PageContainer>
    <main className="site-main"><RouteSkeleton /></main>
    <div className="h-[206px] border-t border-white/5 lg:h-[114px]" aria-hidden="true" />
  </div>;
}
