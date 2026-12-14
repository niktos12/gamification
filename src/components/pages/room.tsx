'use client';

import type { ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight, ArrowUpRight, ClipboardList, CoinGlyph, Crown, Gavel, MessageSquareText,
  Rocket, Sparkles, Timer, Trophy, Users, type DotIcon,
} from '@/components/shared/dot-icons';
import { DotRing } from '@/components/shared/dot-ring';
import { Progress } from '@/components/ui/progress';
import { PageHeader } from '@/components/shared/ui-kit';
import { PageContainer } from '@/components/shared/decor';
import { api } from '@/lib/api';
import { Link } from '@/lib/router';
import { formatCoins } from '@/lib/format';
import { useAuthStore } from '@/store/auth';
import { cn } from '@/lib/utils';

function Widget({ title, icon: Icon, href, children, className }: {
  title: string; icon: DotIcon; href: string; children: ReactNode; className?: string;
}) {
  return (
    <Link href={href} className={cn('panel panel-hover group flex min-w-0 flex-col gap-4 p-4 sm:p-5', className)}>
      <span className="flex items-start gap-2 text-sm font-semibold leading-tight sm:text-base">
        <Icon className="size-5 shrink-0 max-[400px]:hidden" />
        <span className="min-w-0">{title}</span>
        <ArrowUpRight className="ml-auto size-4 shrink-0 opacity-50 group-hover:opacity-100 max-[380px]:hidden" />
      </span>
      {children}
    </Link>
  );
}


function PendingValue({ className }: { className: string }) {
  return <span role="status" className={cn('inline-block rounded-md bg-accent motion-safe:animate-pulse', className)}>
    <span className="sr-only">Загрузка</span>
  </span>;
}

function Figure({ value, caption, loading }: { value?: string | number | null; caption: string; loading: boolean }) {
  return <span className="mt-auto flex flex-col gap-1">
    <span className="matrix-number text-3xl leading-tight sm:text-4xl">{loading ? <PendingValue className="block h-8 w-16" /> : value ?? '—'}</span>
    <span className="text-xs text-neutral-400 sm:text-sm">{caption}</span>
  </span>;
}

export default function RoomPage() {
  const user = useAuthStore(state => state.user);
  const { data: stats, isLoading: loadingStats } = useQuery({ queryKey: ['room'], queryFn: api.users.room, staleTime: 0 });
  const { data: quest, isLoading: loadingQuest } = useQuery({ queryKey: ['quests'], queryFn: api.quests.list });
  const { data: wheel, isLoading: loadingWheel } = useQuery({ queryKey: ['wheel'], queryFn: api.wheel.info, staleTime: 0 });
  const { data: focus, isLoading: loadingFocus } = useQuery({ queryKey: ['pomodoro'], queryFn: api.pomodoro.stats });
  const { data, isLoading: loadingChallenges } = useQuery({ queryKey: ['challenges'], queryFn: api.challenges.list });
  const active = data?.challenges.filter(c => c.status === 'active');
  const current = active?.find(c => c.myProgress != null && c.myProgress < (c.taskCount ?? 0))
    ?? active?.find(c => c.myProgress != null) ?? active?.[0];
  const next = quest?.quests.find(step => !step.completed);
  const percent = quest?.progressPercent ?? 0;

  return (
    <div className="flex py-8 sm:py-12">
      <PageContainer className="flex flex-col">
        <PageHeader title={`Привет, ${user?.firstName ?? 'друг'}!`} actions={
          <Link href="/catalog" className="inline-flex items-center gap-3 rounded-full border border-white/15 px-4 py-2 text-sm hover:bg-white/10">
            Каталог наград <ArrowRight className="size-4" />
          </Link>
        } />
        <div className="grid flex-1 grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <Widget title="Адаптационный квест" icon={Rocket} href="/room/quest" className="col-span-2">
            <span className="mt-auto flex items-center justify-between gap-3">
              {loadingQuest ? <>
                <PendingValue className="h-16 w-3/5" />
                <PendingValue className="size-[86px] rounded-full sm:size-[116px]" />
              </> : <>
                <span className="flex min-w-0 flex-col gap-2">
                  <span className="text-xs text-neutral-400 sm:text-sm">
                    {quest ? `Задания · ${quest.completedCount} из ${quest.total}` : 'Прогресс'}
                  </span>
                  <span className="line-clamp-2 text-base font-semibold leading-tight sm:text-xl">
                    {next?.title ?? (percent >= 100 ? 'Квест завершён' : 'Задания квеста')}
                  </span>
                  <span className="mt-1 flex items-center gap-2 text-xs text-violet-300 sm:text-sm">
                    {percent >= 100 ? 'Посмотреть' : percent ? 'Продолжить' : 'Начать'} <ArrowRight className="size-4" />
                  </span>
                </span>
                <span className="relative grid size-[86px] shrink-0 place-items-center sm:size-[116px]">
                  <DotRing percent={percent} count={44} className="absolute inset-0 size-full text-[#be86ff]" />
                  <span className="matrix-number text-xl sm:text-3xl">{quest ? `${percent}%` : '—'}</span>
                </span>
              </>}
            </span>
          </Widget>
          <Widget title="Баланс" icon={CoinGlyph} href="/cabinet" className="balance-widget">
            <span className="mt-auto flex flex-col gap-1">
              <span className={cn('matrix-number leading-tight [overflow-wrap:anywhere]', (user?.balance ?? 0) > 99999 ? 'text-xl sm:text-3xl' : 'text-3xl sm:text-4xl xl:text-5xl')}>
                {formatCoins(user?.balance)}
              </span>
              <span className="text-xs text-neutral-600 sm:text-sm">На счету</span>
            </span>
          </Widget>
          <Widget title="Колесо фортуны" icon={Sparkles} href="/room/wheel">
            <span className="relative my-auto grid size-14 place-items-center self-center sm:size-[70px]">
              {[24, 15, 8].map((count, i) => <DotRing key={count} percent={100} count={count}
                className={cn('absolute motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:rotate-90',
                  ['size-full', 'size-[65%] text-neutral-500', 'size-[34%] text-violet-400'][i])} />)}
            </span>
            <span className="flex items-center justify-center gap-1.5 text-center text-xs sm:text-sm">
              {wheel?.canSpin && <span className="size-1.5 rounded-full bg-[#b477ff]" />}
              {loadingWheel ? <PendingValue className="h-4 w-20" /> : wheel ? wheel.canSpin ? 'Крутить' : 'До завтра' : 'Призы дня'}
            </span>
          </Widget>
          <Widget title="Помодоро" icon={Timer} href="/room/pomodoro">
            <span className="mt-auto flex flex-col gap-1">
              <span className="matrix-number text-3xl sm:text-4xl">25<span className="text-[#ff615f]">:</span>00</span>
              <span className="text-xs text-neutral-400 sm:text-sm">{loadingFocus ? <PendingValue className="h-4 w-24" /> : <>Сегодня · {focus?.todayFocusMinutes ?? '—'} мин</>}</span>
            </span>
          </Widget>
          <Widget title="Челленджи" icon={Trophy} href="/room/challenges" className="col-span-2 max-lg:row-start-4">
            <span className="mt-auto grid gap-2">
              {loadingChallenges ? <PendingValue className="h-14 w-4/5" /> : <span className="line-clamp-2 font-medium [overflow-wrap:anywhere]">{current?.title ?? (data ? 'Пока нет активных челленджей' : 'Соревнования команды')}</span>}
              {current && (current.myProgress != null && current.taskCount ? <>
                <span className="text-sm text-neutral-400">Выполнено заданий · {current.myProgress} из {current.taskCount}</span>
                <Progress value={current.myProgress} max={current.taskCount} className="mt-1 text-violet-300" />
              </> : <span className="text-sm text-neutral-400">Участников · {current.participantCount ?? 0}</span>)}
            </span>
          </Widget>
          <Widget title="Биржа задач" icon={ClipboardList} href="/room/tasks">
            <Figure loading={loadingStats} value={stats?.tasks} caption="Доступно" />
          </Widget>
          <Widget title="Лидерборды" icon={Crown} href="/room/leaderboards">
            <Figure loading={loadingStats} value={stats?.rank ? `#${stats.rank}` : null} caption="По бонусам" />
          </Widget>
          <Widget title="Опросники" icon={MessageSquareText} href="/room/surveys">
            <Figure loading={loadingStats} value={stats?.surveys} caption="Без ответа" />
          </Widget>
          <Widget title="Аукционы" icon={Gavel} href="/room/auctions">
            <Figure loading={loadingStats} value={stats?.auctions} caption="Лотов" />
          </Widget>
          <Widget title="Сотрудники" icon={Users} href="/employees">
            <Figure loading={loadingStats} value={stats?.employees} caption="В команде" />
          </Widget>
        </div>
      </PageContainer>
    </div>
  );
}
