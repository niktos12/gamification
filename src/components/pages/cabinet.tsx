'use client';

import { useEffect, useMemo, useState } from 'react';
import { skipToken, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  CalendarDays,
  ClipboardCheck,
  Gavel,
  MessageSquareText,
  Percent,
  PiggyBank,
  Rocket,
  Send,
  Settings,
  ShoppingBag,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Trophy,
  Wallet,
} from '@/components/shared/dot-icons';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { formatDate, formatDateTime, ORDER_STATUS } from '@/lib/format';
import type { Transaction, User } from '@/lib/types';
import {
  CoinAmount,
  EmptyState,
  LoadingBlock,
  PageHeader,
  StatCard,
} from '@/components/shared/ui-kit';
import { Skeleton } from '@/components/ui/skeleton';
import { BadgeShelf } from '@/components/shared/badge-shelf';
import { BadgeShelfSkeleton, RouteSkeleton } from '@/components/shared/loading';
import { PageContainer, PageDecor } from '@/components/shared/decor';
import { useAuthStore } from '@/store/auth';
import { AvatarPicker } from '@/components/shared/matrix-avatar';
import { cn } from '@/lib/utils';

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

const TX_ICONS: Record<string, React.ElementType> = {
  task_reward: ClipboardCheck,
  wheel: Sparkles,
  challenge: Trophy,
  quest: Rocket,
  survey: MessageSquareText,
  purchase: ShoppingBag,
  cashback: Percent,
  auction: Gavel,
  admin: Settings,
};

const TX_LABELS: Record<string, string> = {
  task_reward: 'Биржа задач',
  wheel: 'Колесо фортуны',
  challenge: 'Челленджи',
  quest: 'Квесты',
  survey: 'Опросы',
  purchase: 'Покупка',
  cashback: 'Кэшбек',
  auction: 'Аукцион',
  admin: 'Администрация',
};

type TxFilter = 'all' | 'in' | 'out';

function TransactionRow({ tx }: { tx: Transaction }) {
  const positive = tx.amount >= 0;
  const Icon = TX_ICONS[tx.type] ?? Wallet;
  return (
    <div className="flex items-center gap-2 px-3 py-3 transition-colors sm:gap-3 sm:px-4 hover:bg-white/[0.03]">
      <span
        className={cn(
          'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border',
          positive ? 'border-emerald-400/20 bg-emerald-400/10 text-emerald-300' : 'border-red-400/20 bg-red-400/10 text-red-300'
        )}
      >
        <Icon className="h-4 w-4" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium [overflow-wrap:anywhere]">{tx.description || TX_LABELS[tx.type] || tx.type}</p>
        <p className="text-xs text-muted-foreground">
          {TX_LABELS[tx.type] ?? tx.type} · {formatDateTime(tx.createdAt)}
        </p>
      </div>
      <CoinAmount
        value={Math.abs(tx.amount)}
        className={cn('shrink-0 text-sm font-semibold', positive ? 'text-emerald-400' : 'text-red-400')}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Profile form — remounted via key so initial values stay in sync     */
/* ------------------------------------------------------------------ */

function ProfileForm({
  initial,
  badgeCount,
  onSaved,
}: {
  initial: User;
  badgeCount: number;
  onSaved: (user: User) => void;
}) {
  const defaults = {
    avatarStyle: initial.avatarStyle ?? '',
    firstName: initial.firstName ?? '',
    lastName: initial.lastName ?? '',
    position: initial.position ?? '',
    phone: initial.phone ?? '',
    birthDate: (initial.birthDate ?? '').slice(0, 10),
    telegram: (initial.telegram ?? '').replace(/^@+/, ''),
    bio: initial.bio ?? '',
  };
  const [form, setForm] = useState(defaults);

  const mutation = useMutation({
    mutationFn: () => {
      const changes: Partial<User> = {};
      for (const key of Object.keys(form) as Array<keyof typeof form>) {
        if (form[key] !== defaults[key]) changes[key] = form[key];
      }
      return api.auth.updateMe(changes);
    },
    onSuccess: (data) => {
      onSaved(data.user);
      toast.success('Профиль обновлён');
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const set = (key: keyof typeof form) => (value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  return (
    <div className="panel p-5 sm:p-6">
      <h3 className="font-display text-lg font-semibold">Данные профиля</h3>
      <p className="mt-1 text-sm text-muted-foreground">
        Должность, описание и Telegram видны в профиле сотрудника.
      </p>

      <form
        className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 [&_input]:min-w-0 [&_label]:grid-cols-1"
        onSubmit={(e) => {
          e.preventDefault();
          mutation.mutate();
        }}
      >
        {!initial.avatarUrl && <AvatarPicker user={initial} value={form.avatarStyle}
          badges={badgeCount} change={set('avatarStyle')} />}
        <label className="grid gap-1.5 text-sm">
          <span className="text-muted-foreground">Имя</span>
          <input
            className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-primary/50"
            value={form.firstName}
            onChange={(e) => set('firstName')(e.target.value)}
            required
          />
        </label>
        <label className="grid gap-1.5 text-sm">
          <span className="text-muted-foreground">Фамилия</span>
          <input
            className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-primary/50"
            value={form.lastName}
            onChange={(e) => set('lastName')(e.target.value)}
          />
        </label>
        <label className="grid gap-1.5 text-sm">
          <span className="text-muted-foreground">Должность</span>
          <input
            className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-primary/50"
            value={form.position}
            onChange={(e) => set('position')(e.target.value)}
          />
        </label>
        <label className="grid gap-1.5 text-sm">
          <span className="text-muted-foreground">Телефон</span>
          <input
            className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-primary/50"
            value={form.phone}
            onChange={(e) => set('phone')(e.target.value)}
            placeholder="+7 900 000-00-00"
          />
        </label>
        <label className="grid gap-1.5 text-sm">
          <span className="text-muted-foreground">Дата рождения</span>
          <input
            type="date"
            className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-muted-foreground outline-none transition-colors focus:border-primary/50 [&::-webkit-calendar-picker-indicator]:invert"
            value={form.birthDate}
            onChange={(e) => set('birthDate')(e.target.value)}
          />
        </label>
        <label className="grid gap-1.5 text-sm">
          <span className="text-muted-foreground">E-mail</span>
          <input
            className="cursor-not-allowed rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-muted-foreground opacity-60"
            value={initial.email}
            disabled
          />
        </label>
        <label className="grid gap-1.5 text-sm sm:col-span-2">
          <span className="text-muted-foreground">Telegram</span>
          <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3.5 focus-within:border-primary/50">
            <span className="text-sm text-muted-foreground">@</span>
            <input
              id="telegram-input"
              className="w-full bg-transparent py-2.5 text-sm outline-none"
              value={form.telegram}
              onChange={(e) => set('telegram')(e.target.value.replace(/^@+/, ''))}
              placeholder="username"
            />
          </div>
        </label>
        <label className="grid gap-1.5 text-sm sm:col-span-2">
          <span className="text-muted-foreground">О себе</span>
          <textarea
            rows={3}
            className="resize-none rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-primary/50"
            value={form.bio}
            onChange={(e) => set('bio')(e.target.value)}
            placeholder="Пара слов о себе, интересах и хобби"
          />
        </label>
        <div className="sm:col-span-2">
          <button
            type="submit"
            disabled={mutation.isPending}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-transform hover:scale-[1.01] disabled:opacity-60 sm:w-auto"
          >
            {mutation.isPending && <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />}
            Сохранить изменения
          </button>
        </div>
      </form>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

function OrderHistory() {
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ['orders'],
    queryFn: api.orders.my,
    refetchOnMount: 'always',
  });
  return (
    <section className="panel mt-6 p-5 sm:p-6">
      <h2 className="mb-3 flex items-center gap-2 font-display text-lg font-semibold">
        <ShoppingBag size={18} /> Мои заказы
      </h2>
      {isPending && <LoadingBlock label="Загрузка заказов" />}
      {isError && <p role="status">Ошибка загрузки. <button className="underline" onClick={() => refetch()}>Повторить</button></p>}
      {data?.orders.length === 0 && <p className="text-sm text-muted-foreground">Заказов пока нет.</p>}
      <div className="max-h-96 divide-y divide-white/10 overflow-auto" data-lenis-prevent>
        {data?.orders.map(order => (
          <details key={order.id} className="py-3 text-sm">
            <summary className="cursor-pointer rounded-md hover:text-violet-200">
              <span className="inline-flex w-[calc(100%-1.5rem)] flex-wrap items-center gap-x-4 gap-y-2 align-middle">
                <strong>№{order.id}</strong>
                <span className="text-muted-foreground">{formatDateTime(order.createdAt)}</span>
                <span className="rounded-full bg-white/10 px-3 py-1 text-xs">
                  {ORDER_STATUS.find(status => status.value === order.status)?.label ?? order.status}
                </span>
                <CoinAmount value={order.total} className="ml-auto text-amber-300" />
              </span>
            </summary>
            <ul className="mt-3 space-y-2 rounded-xl bg-white/5 p-4">
              {order.items?.map((item, index) => (
                <li key={index} className="flex items-center justify-between gap-3">
                  <span>{item.title} × {item.quantity}</span>
                  <CoinAmount value={item.price * item.quantity} />
                </li>
              ))}
            </ul>
            {order.comment && <p className="mt-2 break-words text-muted-foreground">{order.comment}</p>}
          </details>
        ))}
      </div>
    </section>
  );
}

export default function CabinetPage(props: { params?: Record<string, string> }) {
  const storeUser = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const queryClient = useQueryClient();
  const [txFilter, setTxFilter] = useState<TxFilter>('all');

  const meQuery = useQuery({ queryKey: ['me'], queryFn: api.auth.me });
  const txQuery = useQuery({ queryKey: ['transactions'], queryFn: api.transactions.my });

  const meUser = meQuery.data?.user ?? storeUser;
  const profileId = meUser?.id;
  const profile = useQuery({
    queryKey: ['user', profileId],
    queryFn: profileId ? () => api.users.get(profileId) : skipToken,
  });
  const transactions = useMemo(() => txQuery.data?.transactions ?? [], [txQuery.data]);

  const monthEarned = useMemo(() => {
    const now = new Date();
    return transactions.reduce((acc, t) => {
      if (t.amount <= 0) return acc;
      const d = new Date(t.createdAt);
      if (d.getFullYear() !== now.getFullYear() || d.getMonth() !== now.getMonth()) return acc;
      return acc + t.amount;
    }, 0);
  }, [transactions]);

  const filteredTransactions = useMemo(() => {
    if (txFilter === 'in') return transactions.filter((t) => t.amount >= 0);
    if (txFilter === 'out') return transactions.filter((t) => t.amount < 0);
    return transactions;
  }, [transactions, txFilter]);

  // Keep the header balance chip fresh after profile updates.
  useEffect(() => {
    if (meQuery.data?.user) setUser(meQuery.data.user);
  }, [meQuery.data, setUser]);

  if (meQuery.isLoading) return <RouteSkeleton />;
  if (!meUser) return <PageContainer className="py-12"><EmptyState title="Не удалось загрузить профиль" action={<button className="underline" onClick={() => meQuery.refetch()}>Повторить</button>} /></PageContainer>;

  return (
    <div className="relative py-8 sm:py-12">
      <PageDecor variant="mesh" />
      <PageContainer>
        <PageHeader
          title="Личный кабинет"
          backHref="/"
          description="Баланс, заказы и настройки профиля."
        />

        <div className="grid grid-cols-1 gap-3 min-[360px]:grid-cols-2 sm:gap-4 lg:grid-cols-4">
          <StatCard
            icon={<Wallet className="h-4 w-4" />}
            label="Текущий баланс"
            value={<CoinAmount value={meUser.balance} className="text-amber-300" />}
            hint="Доступно для трат"
          />
          <StatCard
            icon={<TrendingUp className="h-4 w-4" />}
            label="Всего заработано"
            value={<CoinAmount value={meUser.totalEarned} />}
            hint="За всё время"
          />
          <StatCard
            icon={<PiggyBank className="h-4 w-4" />}
            label="Начислено"
            value={txQuery.isLoading ? <Skeleton className="h-7 w-16" /> : <CoinAmount value={monthEarned} />}
            hint="С начала месяца"
          />
          <StatCard
            icon={<CalendarDays className="h-4 w-4" />}
            label="В компании с"
            value={formatDate(meUser.hireDate) || '—'}
            hint={meUser.position || 'Сотрудник'}
          />
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-5">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.2, 0.8, 0.2, 1] }}
            className="min-w-0 lg:col-span-3"
          >
            <ProfileForm
              key={`${meUser.id}-${meUser.bio.length}-${meUser.telegram}`}
              initial={meUser}
              badgeCount={profile.data?.badges.length ?? 0}
              onSaved={(user) => {
                setUser(user);
                for (const key of ['me', 'user', 'users', 'leaderboard', 'challenge', 'admin']) {
                  queryClient.invalidateQueries({ queryKey: [key] });
                }
              }}
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.1, ease: [0.2, 0.8, 0.2, 1] }}
            className="min-w-0 space-y-6 lg:col-span-2"
          >
            {profile.data ? (
              <BadgeShelf badges={profile.data.badges} />
            ) : profile.isError ? (
              <p role="status" className="panel p-5 text-sm">Не удалось загрузить бейджи. <button className="underline" onClick={() => profile.refetch()}>Повторить</button></p>
            ) : <BadgeShelfSkeleton />}
            <div className="panel p-5 sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-display text-lg font-semibold">История операций</h3>
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5" role="tablist" aria-label="Фильтр истории">
                {(
                  [
                    { key: 'all', label: 'Все', icon: null },
                    { key: 'in', label: 'Начисления', icon: TrendingUp },
                    { key: 'out', label: 'Списания', icon: TrendingDown },
                  ] as { key: TxFilter; label: string; icon: React.ElementType | null }[]
                ).map((chip) => {
                  const active = txFilter === chip.key;
                  return (
                    <button
                      key={chip.key}
                      role="tab"
                      aria-selected={active}
                      onClick={() => setTxFilter(chip.key)}
                      className={cn(
                        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-medium transition-colors',
                        active
                          ? 'bg-primary text-primary-foreground'
                          : 'border border-white/10 text-muted-foreground hover:text-foreground'
                      )}
                    >
                      {chip.icon && <chip.icon className="hidden size-3.5 sm:block" />}
                      {chip.label}
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 max-h-96 overflow-y-auto rounded-xl border border-white/5" data-lenis-prevent>
                {txQuery.isLoading ? (
                  <div className="px-4"><LoadingBlock label="Загрузка операций" /></div>
                ) : txQuery.isError ? (
                  <EmptyState title="Не удалось загрузить операции" action={<button className="underline" onClick={() => txQuery.refetch()}>Повторить</button>} />
                ) : filteredTransactions.length === 0 ? (
                  <EmptyState
                    title="Записей пока нет"
                    description="Как только появятся начисления — они отобразятся здесь."
                  />
                ) : (
                  <div className="divide-y divide-white/5">
                    {filteredTransactions.map((tx) => (
                      <TransactionRow key={tx.id} tx={tx} />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>

        <OrderHistory />

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.15 }}
          className="mt-6"
        >
          {meUser.telegram ? (
            <div className="panel flex items-center gap-4 p-5 [overflow-wrap:anywhere]">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-300">
                <Send className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-medium">Telegram в профиле</p>
                <p className="text-sm text-muted-foreground">
                  @{meUser.telegram.replace(/^@+/, '')}
                </p>
              </div>
            </div>
          ) : (
            <div className="panel flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Send className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-medium">Добавьте контакт Telegram</p>
                  <p className="text-sm text-muted-foreground">
                    Укажите имя пользователя, чтобы коллеги могли найти вас в Telegram.
                  </p>
                </div>
              </div>
              <button
                onClick={() =>
                  document.getElementById('telegram-input')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
                }
                className="rounded-xl border border-white/15 px-5 py-2.5 text-sm font-medium transition-colors hover:border-primary/50"
              >
                Указать в профиле
              </button>
            </div>
          )}
        </motion.div>
      </PageContainer>
    </div>
  );
}
