'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { Expand, Package2, Search, ShoppingBag, Wallet } from '@/components/shared/dot-icons';
import { useAuthStore } from '@/store/auth';
import type { Product } from '@/lib/types';
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { api } from '@/lib/api';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import {
  CoinAmount,
  EmptyState,
  PageHeader,
} from '@/components/shared/ui-kit';
import { PageContainer, PageDecor } from '@/components/shared/decor';

function ProductImage({ src, alt }: { src: string; alt: string }) {
  const [error, setError] = useState(false);

  if (!src || error) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-white/10 to-transparent">
        <Package2 className="h-10 w-10 text-muted-foreground/60" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      className="h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105"
      onError={() => setError(true)}
    />
  );
}

const CHIP_BASE =
  'inline-flex min-h-9 max-w-full items-center justify-center rounded-full border border-transparent px-3 py-1.5 text-sm font-medium [overflow-wrap:anywhere] transition-colors sm:px-4';
const CHIP_ACTIVE = 'bg-primary text-primary-foreground';
const CHIP_IDLE =
  'border-white/10 text-muted-foreground hover:border-white/25 hover:text-foreground';

interface RewardPreviewProps {
  product: Product;
  balance?: number;
  adding: boolean;
  onAdd: (onSuccess: () => void) => void;
}

function RewardPreview({ product, balance, adding, onAdd }: RewardPreviewProps) {
  const [open, setOpen] = useState(false);
  const detail = useQuery({
    queryKey: ['product', product.id],
    queryFn: () => api.products.get(product.id),
    enabled: open,
    staleTime: 0,
  });
  const reward = detail.data?.product;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button type="button" aria-label={`Подробнее о награде «${product.title}»`}
          className="group relative block aspect-[4/3] w-full overflow-hidden bg-white/5 text-left focus-visible:outline-offset-[-3px]">
          <ProductImage src={product.imageUrl} alt="" />
          <span className="absolute bottom-3 left-3 inline-flex items-center gap-2 rounded-full bg-black/75 px-3 py-1 text-xs text-white group-hover:bg-black">
            <Expand size={14} /> Подробнее
          </span>
          {product.stock < 5 && <span className="absolute right-3 top-3 rounded-full bg-black/75 px-3 py-1 text-xs text-amber-200">
            {product.stock > 0 ? `Осталось ${product.stock}` : 'Нет в наличии'}
          </span>}
        </button>
      </DialogTrigger>
      <DialogContent className="max-h-[90dvh] overflow-y-auto" data-lenis-prevent>
        <DialogTitle className="pr-6 font-display text-2xl">{reward?.title ?? product.title}</DialogTitle>
        <DialogDescription>{reward?.category || product.category || 'Награда из каталога'}</DialogDescription>
        {detail.isError ? <div role="status">Не удалось загрузить награду. <button className="underline" onClick={() => detail.refetch()}>Повторить</button></div>
          : reward ? <>
            <div className="aspect-video overflow-hidden rounded-xl"><ProductImage src={reward.imageUrl} alt={reward.title} /></div>
            {reward.description && <p className="text-sm">{reward.description}</p>}
            <div className="flex items-center justify-between border-t border-white/10 pt-4">
              <CoinAmount value={reward.price} className="text-xl text-amber-300" />
              <span className="text-sm text-muted-foreground">{reward.stock > 0 ? `В наличии: ${reward.stock} шт.` : 'Нет в наличии'}</span>
            </div>
            {balance !== undefined && balance < reward.price && <p className="text-sm text-muted-foreground">До покупки не хватает {(reward.price - balance).toLocaleString('ru-RU')} коинов.</p>}
            <Button disabled={adding || reward.stock <= 0 || detail.isFetching} onClick={() => onAdd(() => setOpen(false))}>
              <ShoppingBag size={16} /> {adding ? 'Добавляем…' : 'В корзину'}
            </Button>
          </> : <Skeleton className="aspect-video w-full" />}
      </DialogContent>
    </Dialog>
  );
}

export default function CatalogPage() {
  const queryClient = useQueryClient();
  const [category, setCategory] = useState('');
  const [search, setSearch] = useState('');
  const [withinBalance, setWithinBalance] = useState(false);
  const balance = useAuthStore(state => state.user?.balance);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['products', category, search],
    queryFn: () =>
      api.products.list({ category: category || undefined, search: search || undefined }),
  });

  const products = (data?.products ?? []).filter(product =>
    !withinBalance || (balance !== undefined && product.price <= balance && product.stock > 0));
  const categories = data?.categories ?? [];

  const addMutation = useMutation({
    mutationFn: (productId: number) => api.cart.add(productId, 1),
    onSuccess: () => {
      toast.success('Добавлено в корзину');
      queryClient.invalidateQueries({ queryKey: ['cart'] });
    },
    onError: (error: Error, id) => {
      toast.error(error.message);
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['product', id] });
    },
  });

  return (
    <div className="relative py-8 sm:py-12">
      <PageDecor variant="grid" />
      <PageContainer>
        <PageHeader
          title="Каталог"
          description="Награды можно заказать за коины."
        />

        {/* Search */}
        <div className="flex flex-wrap items-center gap-3">
          <form onSubmit={(event) => event.preventDefault()} className="relative w-full sm:max-w-md sm:flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              aria-label="Поиск наград"
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Поиск наград"
              className="pl-9"
            />
          </form>

          <button type="button" aria-pressed={withinBalance} disabled={balance === undefined}
            onClick={() => setWithinBalance(value => !value)}
            className={cn(CHIP_BASE, 'inline-flex items-center gap-2', withinBalance ? 'border border-violet-400/50 bg-violet-400/15 text-violet-200' : CHIP_IDLE)}>
            <Wallet size={15} /> По моему балансу
          </button>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCategory('')}
            aria-pressed={!category}
            className={cn(CHIP_BASE, !category ? CHIP_ACTIVE : CHIP_IDLE)}
          >
            Все
          </button>
          {categories.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setCategory(item)}
              aria-pressed={category === item}
              className={cn(CHIP_BASE, category === item ? CHIP_ACTIVE : CHIP_IDLE)}
            >
              {item}
            </button>
          ))}
          <span role="status" className="ml-auto whitespace-nowrap text-sm text-muted-foreground">
            {data && `Найдено: ${products.length}`}
          </span>
        </div>

        {/* Products */}
        <div className="mt-6">
          {isLoading ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="panel overflow-hidden">
                  <Skeleton className="aspect-[4/3] w-full rounded-none" />
                  <div className="space-y-3 p-5">
                    <Skeleton className="h-5 w-3/4" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-2/3" />
                    <Skeleton className="h-9 w-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : isError ? (
            <div role="status">Не удалось загрузить каталог. <button className="underline" onClick={() => refetch()}>Повторить</button></div>
          ) : products.length === 0 ? (
            <div className="text-center">
            <EmptyState
              icon={<Package2 className="h-5 w-5" />}
              title="Товары не найдены"
              description={withinBalance ? 'В этой выборке нет наград, которые можно заказать на текущий баланс.' : 'Попробуйте другую категорию или поисковый запрос.'}
            />
            {(category || search || withinBalance) && <Button variant="outline" onClick={() => { setCategory(''); setSearch(''); setWithinBalance(false); }}>Сбросить фильтры</Button>}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((product, index) => (
                <motion.article
                  key={product.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.35,
                    delay: Math.min(index * 0.04, 0.3),
                    ease: [0.2, 0.8, 0.2, 1],
                  }}
                  className="panel panel-hover flex min-w-0 flex-col overflow-hidden [overflow-wrap:anywhere]"
                >
                  <RewardPreview
                    product={product}
                    balance={balance}
                    adding={addMutation.isPending}
                    onAdd={onSuccess => addMutation.mutate(product.id, { onSuccess })}
                  />

                  <div className="flex grow flex-col gap-2 p-4 sm:p-5">
                    <h3 className="font-medium">{product.title}</h3>
                    {product.description && (
                      <p className="line-clamp-2 text-sm text-muted-foreground">
                        {product.description}
                      </p>
                    )}
                    <div className="mt-auto pt-2">
                      <CoinAmount
                        value={product.price}
                        className="text-lg text-amber-300"
                        iconClassName="h-4 w-4"
                      />
                    </div>
                    <Button
                      className="w-full"
                      disabled={
                        product.stock <= 0 || addMutation.isPending
                      }
                      onClick={() => addMutation.mutate(product.id)}
                    >
                      <ShoppingBag className="h-4 w-4" />
                      В корзину
                    </Button>
                  </div>
                </motion.article>
              ))}
            </div>
          )}
        </div>
      </PageContainer>
    </div>
  );
}
