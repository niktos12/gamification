'use client';

import NextLink from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, type ReactNode, type MouseEvent } from 'react';

let push: ((path: string) => void) | undefined;

export function RouterProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  useEffect(() => {
    push = route => router.push(route);
    const migrateBookmark = () => {
      const hash = window.location.hash;
      if (/^#\/(?![\/\\])/.test(hash)) router.replace(hash.slice(1));
    };
    migrateBookmark();
    window.addEventListener('hashchange', migrateBookmark);
    return () => {
      push = undefined;
      window.removeEventListener('hashchange', migrateBookmark);
    };
  }, [router]);
  return children;
}

export const useRoute = usePathname;

export function navigate(path: string) {
  if (push) push(path);
  else window.location.assign(path);
}

/** Matches "/employees/:id" against a concrete path. Returns params or null. */
export function matchRoute(
  pattern: string,
  path: string
): Record<string, string> | null {
  const clean = path.split('?')[0];
  const pat = pattern.split('/').filter(Boolean);
  const actual = clean.split('/').filter(Boolean);
  if (pat.length !== actual.length) return null;
  const params: Record<string, string> = {};
  for (let i = 0; i < pat.length; i += 1) {
    if (pat[i].startsWith(':')) {
      params[pat[i].slice(1)] = decodeURIComponent(actual[i]);
    } else if (pat[i] !== actual[i]) {
      return null;
    }
  }
  return params;
}

interface LinkProps {
  href: string;
  children: ReactNode;
  className?: string;
  onClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
  ariaLabel?: string;
}

export function Link({ href, children, className, onClick, ariaLabel }: LinkProps) {
  return <NextLink href={href} className={className} onClick={onClick} aria-label={ariaLabel}>{children}</NextLink>;
}
