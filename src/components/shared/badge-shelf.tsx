'use client';

import { useRef, useState, type CSSProperties } from 'react';
import * as Tooltip from '@radix-ui/react-tooltip';
import type { UserBadge } from '@/lib/types';
import { badgeIcons } from './badge-icons';
import { Calendar, Star } from './dot-icons';
import { SectionTitle } from './ui-kit';

const awarded = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit',
});

function BadgeTile({ badge }: { badge: UserBadge }) {
  const Icon = Object.hasOwn(badgeIcons, badge.icon) ? badgeIcons[badge.icon] : Star;
  const [open, setOpen] = useState(false);
  const [side, setSide] = useState<'top' | 'bottom'>('top');
  const trigger = useRef<HTMLButtonElement>(null);
  const wasOpenOnTouch = useRef(false);

  function showDetails(visible: boolean) {
    // Open towards the nearest edge of the collection, away from other rows.
    const tile = trigger.current;
    const grid = tile?.closest('ul');
    if (visible && tile && grid) {
      const row = tile.getBoundingClientRect();
      const bounds = grid.getBoundingClientRect();
      setSide(row.top - bounds.top > bounds.bottom - row.bottom ? 'bottom' : 'top');
    }
    setOpen(visible);
  }

  const date = badge.awardedAt ? new Date(badge.awardedAt) : null;
  const color = /^#[0-9a-f]{6}$/i.test(badge.color) ? badge.color : '#bc95ff';

  return (
    <Tooltip.Root open={open} onOpenChange={showDetails}>
      <Tooltip.Trigger
        ref={trigger}
        type="button"
        className="badge-tile"
        style={{ '--badge-color': color } as CSSProperties}
        onPointerDown={event => {
          // Radix dismisses an open tooltip on pointer down, before the click.
          wasOpenOnTouch.current = event.pointerType === 'touch' && open;
        }}
        onClick={event => {
          event.preventDefault();
          showDetails(event.detail === 0 || !wasOpenOnTouch.current);
          wasOpenOnTouch.current = false;
        }}
      >
        <Icon size={48} className="badge-glyph" />
        <span className="text-balance text-sm font-medium leading-tight">{badge.title}</span>
      </Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content
          side={side}
          sideOffset={7}
          collisionPadding={{ top: 76, bottom: 12, left: 12, right: 12 }}
          className="z-[70] w-64 max-w-[calc(100vw-24px)] rounded-xl bg-neutral-100 p-3.5 text-left text-sm text-neutral-950 shadow-xl [overflow-wrap:anywhere] motion-safe:animate-in motion-safe:fade-in motion-safe:duration-150"
        >
          <p className="font-semibold">{badge.title}</p>
          {badge.description && <p className="mt-1 text-neutral-700">{badge.description}</p>}
          <div className="mt-2.5 flex items-center gap-2 border-t border-black/10 pt-2.5 text-xs text-neutral-700">
            <Calendar className="size-4 shrink-0" />
            {date && Number.isFinite(date.getTime()) ? (
              <span>Выдан <time dateTime={badge.awardedAt}>{awarded.format(date)}</time></span>
            ) : 'Дата выдачи неизвестна'}
          </div>
          <Tooltip.Arrow width={14} height={7} className="fill-neutral-100" />
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}

export function BadgeShelf({ badges }: { badges: UserBadge[] }) {
  return (
    <section className="badge-shelf" aria-label="Бейджи">
      <div className="mb-4 flex items-center gap-2">
        <SectionTitle>Бейджи</SectionTitle>
        <span className="matrix-number text-sm text-muted-foreground">{String(badges.length).padStart(2, '0')}</span>
      </div>
      {badges.length === 0 ? (
        <p className="panel px-5 py-8 text-center text-sm text-muted-foreground">Бейджей пока нет</p>
      ) : (
        <Tooltip.Provider delayDuration={120} skipDelayDuration={250}>
          <ul className="badge-grid">
            {badges.map(badge => <li key={badge.id}><BadgeTile badge={badge} /></li>)}
          </ul>
        </Tooltip.Provider>
      )}
    </section>
  );
}
