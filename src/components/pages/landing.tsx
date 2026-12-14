'use client';

import { useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  ClipboardList,
  Crown,
  Gavel,
  MessageSquareText,
  Sparkles,
  Timer,
  Trophy,
  Users,
} from '@/components/shared/dot-icons';
import type { ReactNode } from 'react';
import { api } from '@/lib/api';
import { SITE_NAME } from '@/lib/brand';
import { navigate } from '@/lib/router';
import type { SettingsMap } from '@/lib/types';
import { useAuthStore } from '@/store/auth';
import { RewardShelf } from '@/components/shared/reward-shelf';
import { CountUp, InteractiveCard } from '@/components/shared/interactive';
import DotSphere from '@/components/shared/dot-sphere';
import { DiamondMark, Marquee, PageContainer } from '@/components/shared/decor';
import { SmoothScroll } from '@/components/shared/smooth-scroll';

/* ------------------------------------------------------------------ */
/* Defaults (used until public settings arrive / if request fails)     */
/* ------------------------------------------------------------------ */

const DEFAULTS = {
  siteName: SITE_NAME,
  heroTitle: 'Игровая платформа для твоей команды',
  heroSubtitle:
    'Выбирай задачи на бирже и обменивай заработанные коины на награды.',
  tickerText:
    'Задания — Челленджи — Колесо фортуны — Лидерборды — Аукционы — Опросы — Каталог наград — Помодоро-таймер — Адаптационный квест',
};

const HERO_STATS = [
  { label: 'разделов' },
  { num: '25', label: 'минут фокуса' },
  { num: '01', label: 'вращение в день' },
];

const STEPS = [
  {
    n: '01',
    title: 'Выбери задание',
    text: 'Возьми задачу на бирже или открой назначенную тебе.',
  },
  {
    n: '02',
    title: 'Получи коины',
    text: 'Отправь результат на проверку. После одобрения коины появятся на балансе.',
  },
  {
    n: '03',
    title: 'Обменяй на призы',
    text: 'Выбери награду в каталоге и оформи заказ.',
  },
];

const MODULES = [
  { icon: ClipboardList, title: 'Биржа задач', text: 'Свободные и назначенные задачи', href: '/room/tasks' },
  { icon: Trophy, title: 'Челленджи', text: 'Соревнования и задания команды', href: '/room/challenges' },
  { icon: Sparkles, title: 'Колесо фортуны', text: 'Одно вращение в день', href: '/room/wheel' },
  { icon: Crown, title: 'Лидерборды', text: 'Результаты сотрудников', href: '/room/leaderboards' },
  { icon: MessageSquareText, title: 'Опросники', text: 'Голосования команды', href: '/room/surveys' },
  { icon: Timer, title: 'Помодоро', text: 'Таймер работы и перерывов', href: '/room/pomodoro' },
  { icon: Users, title: 'Сотрудники', text: 'Профили коллег и бейджи достижений', href: '/employees' },
  { icon: Gavel, title: 'Аукционы', text: 'Лоты и текущие ставки', href: '/room/auctions' },
];

const RULES = [
  {
    icon: ClipboardList,
    title: 'Задачи и челленджи',
    text: 'Награда указана в карточке задания.',
  },
  {
    icon: Sparkles,
    title: 'Колесо фортуны',
    text: 'Колесо можно крутить бесплатно раз в день.',
  },
  {
    icon: Gavel,
    title: 'Аукционы',
    text: 'Новая ставка должна быть выше текущей.',
  },
  {
    icon: Crown,
    title: 'Лидерборды',
    text: 'Рейтинги ведутся отдельно по балансу, заработанным коинам, задачам и минутам фокуса.',
  },
];

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

function FadeUp({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.55, ease: [0.2, 0.8, 0.2, 1], delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function SectionHead({ title }: { title: string }) {
  return (
    <FadeUp>
      <h2 className="font-display text-[clamp(1.55rem,3vw,2.25rem)] font-bold leading-tight tracking-tight text-balance">
        {title}
      </h2>
    </FadeUp>
  );
}

function HeroSection({
  siteName,
  heroTitle,
  heroSubtitle,
  roomHref,
  catalogHref,
}: {
  siteName: string;
  heroTitle: string;
  heroSubtitle: string;
  roomHref: string;
  catalogHref: string;
}) {
  return (
    <section className="relative flex flex-col justify-center py-10 sm:py-14 md:min-h-[clamp(34rem,calc(100svh-8rem),56rem)] lg:py-16">
      <div className="grid grid-cols-1 items-center gap-5 md:grid-cols-[1.08fr_0.92fr] md:gap-8">
        <div className="min-w-0">
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="font-unbounded text-[clamp(1.875rem,9vw,3.75rem)] font-extrabold leading-[1.1] tracking-[-0.02em] text-balance [overflow-wrap:anywhere] md:text-[clamp(2rem,4.85vw,4rem)]"
          >
            {heroTitle}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08, duration: 0.55, ease: [0.2, 0.8, 0.2, 1] }}
            className="mt-5 max-w-md text-pretty text-[15px] leading-relaxed text-muted-foreground sm:text-base"
          >
            {heroSubtitle}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.14, duration: 0.4 }}
            className="mt-7 flex flex-wrap items-center gap-3"
          >
            <button
              type="button"
              onClick={() => navigate(roomHref)}
              className="group inline-flex h-12 items-center justify-center gap-2 rounded-full bg-white px-5 text-sm font-bold text-black transition-colors hover:bg-neutral-200 sm:px-7"
            >
              Начать
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
            </button>
            <button
              type="button"
              onClick={() => navigate(catalogHref)}
              className="inline-flex h-12 items-center justify-center rounded-full border border-white/20 px-4 text-sm font-semibold transition-colors hover:border-white/40 hover:bg-white/5 sm:px-6"
            >
              Каталог наград
            </button>
          </motion.div>

          <dl className="mt-9 grid max-w-lg grid-cols-3 divide-x divide-white/15 sm:mt-10">
            {HERO_STATS.map((stat, i) => (
              <div key={stat.label} className="flex min-w-0 flex-col-reverse justify-end gap-1 px-2 first:pl-0 last:pr-0 sm:px-4">
                <dt className="text-xs leading-4 text-muted-foreground sm:text-sm">{stat.label}</dt>
                <dd className="font-dot text-2xl font-black leading-tight">
                  {i === 0 ? <CountUp to={MODULES.length} pad={2} /> : stat.num}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.65 }}
          className="relative mx-auto h-[min(74vw,20rem)] w-full max-w-lg md:aspect-square md:h-auto"
        >
          <DotSphere className="absolute inset-0" />
        </motion.div>
      </div>
      <span className="sr-only">{siteName}</span>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default function LandingPage() {
  const grid = useRef<HTMLDivElement>(null);
  const user = useAuthStore((s) => s.user);

  // Public endpoint: works logged-out, no auth redirect. Sensible defaults on failure.
  const settingsQuery = useQuery<{ settings: SettingsMap }>({
    queryKey: ['settings'],
    queryFn: api.settings.get,
    staleTime: 5 * 60_000,
  });

  const s = settingsQuery.data?.settings ?? {};
  const siteName = s.siteName || DEFAULTS.siteName;
  const heroTitle = s.heroTitle || DEFAULTS.heroTitle;
  const heroSubtitle = s.heroSubtitle && s.heroSubtitle !== 'Выполняй задания, зарабатывай баллы, открывай награды и поднимайся в рейтинге компании.' ? s.heroSubtitle : DEFAULTS.heroSubtitle;
  const tickerItems = (s.tickerText && s.tickerText !== 'Свежий дроп мерча в каталоге — успей обменять коины | Челлендж между отделами в самом разгаре | Колесо фортуны обновляется каждый день | Приглашай коллег и получайте бонусы' ? s.tickerText : DEFAULTS.tickerText)
    .split(/\s*[—|]\s*/) // настройки используют и «—», и «|» как разделители
    .map((t) => t.trim())
    .filter(Boolean);

  const roomHref = user ? '/room' : '/auth';
  const catalogHref = user ? '/catalog' : '/auth';

  return (
    <div className="relative overflow-x-clip pb-14 sm:pb-20"
      onMouseMove={event => {
        if (!grid.current) return;
        const bounds = event.currentTarget.getBoundingClientRect();
        grid.current.style.setProperty('--x', `${event.clientX - bounds.left}px`);
        grid.current.style.setProperty('--y', `${event.clientY - bounds.top}px`);
        grid.current.style.opacity = '1';
      }}
      onMouseLeave={() => { if (grid.current) grid.current.style.opacity = '0'; }}
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 dot-grid opacity-50">
        <div ref={grid} className="cursor-grid absolute inset-0 motion-reduce:hidden" />
      </div>
      <SmoothScroll />

      <PageContainer>
        <HeroSection
          siteName={siteName}
          heroTitle={heroTitle}
          heroSubtitle={heroSubtitle}
          roomHref={roomHref}
          catalogHref={catalogHref}
        />
      </PageContainer>

      <section
        className="marquee-hover border-y border-white/10 py-3.5 text-neutral-300"
        aria-label="Бегущая строка"
      >
        <Marquee speed={38} className="font-semibold">
          {tickerItems.map((item, i) => (
            <span key={`${item}-${i}`} className="inline-flex items-center gap-8 text-sm tracking-wide">
              <span className="whitespace-nowrap">{item}</span>
              <DiamondMark className="h-3.5 w-3.5 shrink-0 opacity-70" />
            </span>
          ))}
        </Marquee>
      </section>

      <PageContainer>
        <section className="mt-14 sm:mt-20">
          <SectionHead title="Как получить награду" />
          <ol className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3 md:gap-8">
            {STEPS.map(step => (
              <li key={step.n} className="flex items-start gap-4 border-t border-white/15 pt-5">
                <span aria-hidden="true" className="font-dot text-xl font-bold leading-6 text-violet-300">{step.n}</span>
                <div>
                  <h3 className="font-semibold">{step.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-14 sm:mt-20">
          <SectionHead title="Игровая комната" />
          <div className="mt-6 grid grid-cols-1 gap-3 sm:auto-rows-fr sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
            {MODULES.map(m => {
              const Icon = m.icon;
              return (
                <InteractiveCard key={m.href} className="h-full min-w-0 rounded-2xl" max={2}>
                  <button
                    type="button"
                    onClick={() => navigate(user ? m.href : '/auth')}
                    className="spot-target panel panel-hover group grid h-full w-full grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-1 p-4 text-left sm:grid-cols-[1fr_auto] sm:content-start sm:p-5"
                  >
                    <Icon className="row-span-2 size-6 text-neutral-200 sm:row-span-1 sm:mb-4" />
                    <span className="font-semibold sm:col-span-2 sm:row-start-2">{m.title}</span>
                    <ArrowUpRight className="col-start-3 row-span-2 row-start-1 size-4 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 sm:col-start-2 sm:row-span-1 sm:mb-4" />
                    <span className="col-start-2 text-sm leading-snug text-muted-foreground sm:col-span-2">{m.text}</span>
                  </button>
                </InteractiveCard>
              );
            })}
          </div>
        </section>

        <section className="mt-14 sm:mt-20">
          <SectionHead title="На что потратить коины" />
          <FadeUp className="mt-6">
            <RewardShelf catalogHref={catalogHref} />
          </FadeUp>
        </section>

        <section className="mt-14 sm:mt-20">
          <SectionHead title="Правила участия" />
          <dl className="mt-6 divide-y divide-white/10 border-y border-white/10">
            {RULES.map(rule => {
              const Icon = rule.icon;
              return (
                <div key={rule.title} className="grid gap-2 py-5 sm:grid-cols-[14rem_1fr] sm:items-center sm:gap-6">
                  <dt className="flex items-center gap-3 font-medium">
                    <Icon className="size-5 text-neutral-200" /> {rule.title}
                  </dt>
                  <dd className="pl-8 text-sm leading-relaxed text-muted-foreground sm:pl-0">{rule.text}</dd>
                </div>
              );
            })}
          </dl>
        </section>
      </PageContainer>
    </div>
  );
}
