'use client';

import { useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';

type Props = { src?: string | null; alt: string; fallback: ReactNode; className?: string };

export function RewardImage({ src, ...props }: Props) {
  return src ? <ImageWithPlaceholder key={src} src={src} {...props} /> : props.fallback;
}

function ImageWithPlaceholder({ src, alt, fallback, className }: Props & { src: string }) {
  const [status, setStatus] = useState<'pending' | 'ready' | 'error'>('pending');
  if (status === 'error') return fallback;
  return (
    <span className="relative block size-full overflow-hidden">
      {status === 'pending' && <Skeleton aria-hidden="true" className="absolute inset-0 rounded-none" />}
      <img
        src={src}
        alt={alt}
        loading="lazy"
        onLoad={() => setStatus('ready')}
        onError={() => setStatus('error')}
        className={cn('size-full object-cover motion-safe:transition-opacity', status === 'pending' && 'opacity-0', className)}
      />
    </span>
  );
}
