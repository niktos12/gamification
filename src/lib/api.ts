import { navigate } from '@/lib/router';
import { useAuthStore } from '@/store/auth';
import type {
  AdminStats,
  Auction,
  AuctionDetail,
  AuthResponse,
  CartState,
  Challenge,
  ChallengeDetail,
  CheckoutResult,
  Leaderboard,
  LeaderboardEntry,
  Order,
  PomodoroStats,
  Product,
  PublicProfile,
  QuestCompleteResult,
  QuestsState,
  SettingsMap,
  SpinResult,
  Survey,
  Task,
  Transaction,
  User,
  WheelInfo,
} from '@/lib/types';

import { apiOrigins, apiRequest, ApiError } from './api-transport';

export { ApiError };

const origins = apiOrigins(process.env.NEXT_PUBLIC_API_URL);

type InvalidateTarget = 'me' | 'cart';

function onUnauthorized() {
  useAuthStore.getState().clear();
  if (typeof window !== 'undefined') {
    navigate('/auth');
  }
}

async function request<T>(
  path: string,
  options: RequestInit & { invalidate?: InvalidateTarget[] } = {}
): Promise<T> {
  const { invalidate, ...init } = options;
  const token = useAuthStore.getState().token;

  const headers = new Headers(init.headers);
  if (token) headers.set('Authorization', `Bearer ${token}`);
  if (init.body != null && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
  let result: T;
  try {
    result = await apiRequest<T>(origins, path, { ...init, headers });
  } catch (error) {
    if (error instanceof ApiError && error.status === 401 && token && useAuthStore.getState().token === token) {
      onUnauthorized();
    }
    throw error;
  }

  if (invalidate?.length) {
    // Lazy import avoidance: dispatch a global event so the QueryProvider can
    // invalidate wallet/cart related queries without a direct dependency.
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('dotify:invalidate', { detail: invalidate })
      );
    }
  }

  return result;
}

export const api = {
  auth: {
    login: (email: string, password: string) =>
      request<AuthResponse>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      }),
    register: (payload: { email: string; password: string; firstName: string; lastName?: string }) =>
      request<AuthResponse | { pendingApproval: true }>('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify(payload),
        invalidate: ['me'],
      }),
    me: () => request<{ user: User }>('/api/auth/me'),
    updateMe: (payload: Partial<User>) =>
      request<{ user: User }>('/api/auth/me', {
        method: 'PUT',
        body: JSON.stringify(payload),
        invalidate: ['me'],
      }),
  },

  users: {
    room: () => request<{ employees: number; tasks: number; surveys: number; auctions: number; rank: number | null }>('/api/users/me/room'),
    list: () => request<{ users: User[] }>('/api/users'),
    get: (id: number) => request<PublicProfile>(`/api/users/${id}`),
  },

  tasks: {
    list: () => request<{ tasks: Task[] }>('/api/tasks'),
    create: (payload: Record<string, unknown>) =>
      request<{ task: Task }>('/api/tasks', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    claim: (id: number) =>
      request<{ task: Task }>(`/api/tasks/${id}/claim`, {
        method: 'POST',
        invalidate: ['me'],
      }),
    submit: (id: number) =>
      request<{ task: Task }>(`/api/tasks/${id}/submit`, { method: 'POST' }),
    review: (id: number, approve: boolean) =>
      request<{ task: Task }>(`/api/tasks/${id}/review`, {
        method: 'POST',
        body: JSON.stringify({ approve }),
        invalidate: ['me'],
      }),
    delete: (id: number) =>
      request<{ ok: boolean }>(`/api/tasks/${id}`, { method: 'DELETE' }),
  },

  challenges: {
    list: () => request<{ challenges: Challenge[] }>('/api/challenges'),
    get: (id: number) => request<ChallengeDetail>(`/api/challenges/${id}`),
    join: (id: number) =>
      request<{ joined: boolean }>(`/api/challenges/${id}/join`, { method: 'POST' }),
    completeTask: (challengeId: number, taskId: number) =>
      request<{ progress: number; earned: number; balance: number }>(
        `/api/challenges/${challengeId}/tasks/${taskId}/complete`,
        { method: 'POST', invalidate: ['me'] }
      ),
    create: (payload: Record<string, unknown>) =>
      request<{ challenge: Challenge }>('/api/challenges', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    update: (id: number, payload: Record<string, unknown>) =>
      request<{ challenge: Challenge }>(`/api/challenges/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      }),
    delete: (id: number) =>
      request<{ ok: boolean }>(`/api/challenges/${id}`, { method: 'DELETE' }),
  },

  wheel: {
    info: () => request<WheelInfo>('/api/wheel'),
    spin: () =>
      request<SpinResult>('/api/wheel/spin', {
        method: 'POST',
      }),
  },

  leaderboards: {
    list: () => request<{ boards: Leaderboard[] }>('/api/leaderboards'),
    get: (slug: string) =>
      request<{ board: Leaderboard; entries: LeaderboardEntry[] }>(
        `/api/leaderboards/${slug}`
      ),
  },

  surveys: {
    list: () => request<{ surveys: Survey[] }>('/api/surveys'),
    vote: (id: number, optionId: number) =>
      request<{ ok: boolean; balance: number }>(`/api/surveys/${id}/vote`, {
        method: 'POST',
        body: JSON.stringify({ optionId }),
        invalidate: ['me'],
      }),
    create: (payload: { title: string; question?: string; options: string[] }) =>
      request<{ survey: Survey }>('/api/surveys', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    update: (id: number, payload: Record<string, unknown>) =>
      request<{ survey: Survey }>(`/api/surveys/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      }),
    delete: (id: number) =>
      request<{ ok: boolean }>(`/api/surveys/${id}`, { method: 'DELETE' }),
  },

  auctions: {
    list: () => request<{ auctions: Auction[] }>('/api/auctions'),
    get: (id: number) => request<AuctionDetail>(`/api/auctions/${id}`),
    bid: (id: number, amount: number) =>
      request<{ auction: Auction }>(`/api/auctions/${id}/bid`, {
        method: 'POST',
        body: JSON.stringify({ amount }),
      }),
    create: (payload: Record<string, unknown>) =>
      request<{ auction: Auction }>('/api/auctions', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    update: (id: number, payload: Record<string, unknown>) =>
      request<{ auction: Auction }>(`/api/auctions/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      }),
    delete: (id: number) =>
      request<{ ok: boolean }>(`/api/auctions/${id}`, { method: 'DELETE' }),
  },

  pomodoro: {
    stats: () => request<PomodoroStats>('/api/pomodoro/stats'),
    addSession: (minutes: number, type: 'focus' | 'break' = 'focus') =>
      request<{ ok: boolean }>('/api/pomodoro/sessions', {
        method: 'POST',
        body: JSON.stringify({ minutes, type }),
      }),
  },

  quests: {
    list: () => request<QuestsState>('/api/quests'),
    complete: (id: number) =>
      request<QuestCompleteResult>(`/api/quests/${id}/complete`, {
        method: 'POST',
        invalidate: ['me'],
      }),
  },

  products: {
    showcase: () => request<{ products: Pick<Product, 'id' | 'title' | 'price' | 'imageUrl'>[] }>('/api/products/showcase'),
    list: (params?: { category?: string; search?: string }) => {
      const q = new URLSearchParams();
      if (params?.category) q.set('category', params.category);
      if (params?.search) q.set('search', params.search);
      const suffix = q.toString() ? `?${q.toString()}` : '';
      return request<{ products: Product[]; categories: string[] }>(
        `/api/products${suffix}`
      );
    },
    get: (id: number) => request<{ product: Product }>(`/api/products/${id}`),
    create: (payload: Record<string, unknown>) =>
      request<{ product: Product }>('/api/products', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    update: (id: number, payload: Record<string, unknown>) =>
      request<{ product: Product }>(`/api/products/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      }),
    delete: (id: number) =>
      request<{ ok: boolean }>(`/api/products/${id}`, { method: 'DELETE' }),
  },

  cart: {
    get: () => request<CartState>('/api/cart'),
    add: (productId: number, quantity = 1) =>
      request<CartState>('/api/cart', {
        method: 'POST',
        body: JSON.stringify({ productId, quantity }),
        invalidate: ['cart'],
      }),
    update: (itemId: number, quantity: number) =>
      request<CartState>(`/api/cart/${itemId}`, {
        method: 'PUT',
        body: JSON.stringify({ quantity }),
        invalidate: ['cart'],
      }),
    remove: (itemId: number) =>
      request<CartState>(`/api/cart/${itemId}`, {
        method: 'DELETE',
        invalidate: ['cart'],
      }),
  },

  orders: {
    my: () => request<{ orders: Order[] }>('/api/orders'),
    checkout: (comment: string, key: string) =>
      request<CheckoutResult>('/api/orders/checkout', {
        headers: { 'Idempotency-Key': key },
        method: 'POST',
        body: JSON.stringify({ comment: comment || '' }),
        invalidate: ['me', 'cart'],
      }),
    setStatus: (id: number, status: string) =>
      request<{ order: Order }>(`/api/orders/${id}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status }),
      }),
  },

  transactions: {
    my: () => request<{ transactions: Transaction[] }>('/api/transactions/my'),
  },

  settings: {
    get: () => request<{ settings: SettingsMap }>('/api/settings'),
    update: (settings: SettingsMap) =>
      request<{ settings: SettingsMap }>('/api/settings', {
        method: 'PUT',
        body: JSON.stringify({ settings }),
      }),
  },

  admin: {
    stats: () => request<AdminStats>('/api/admin/stats'),
    users: () => request<{ users: User[] }>('/api/admin/users'),
    updateUser: (id: number, payload: Record<string, unknown>) =>
      request<{ user: User }>(`/api/admin/users/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
        invalidate: ['me'],
      }),
    deleteUser: (id: number) =>
      request<{ ok: boolean }>(`/api/admin/users/${id}`, { method: 'DELETE' }),
    orders: () => request<{ orders: Order[] }>('/api/admin/orders'),
    tasks: () => request<{ tasks: Task[] }>('/api/admin/tasks'),
  },
};
