import { notFound } from 'next/navigation';
import AppShell from '@/components/app-shell';

const titles: Record<string, string> = {
  auth: 'Вход', cabinet: 'Личный кабинет', room: 'Игровая комната',
  'room/tasks': 'Биржа задач', 'room/challenges': 'Челленджи', 'room/wheel': 'Колесо фортуны',
  'room/leaderboards': 'Рейтинги', 'room/surveys': 'Опросы', 'room/auctions': 'Аукционы',
  'room/pomodoro': 'Помодоро', 'room/quest': 'Адаптационный квест', employees: 'Сотрудники',
  catalog: 'Каталог', cart: 'Корзина', admin: 'Администрирование',
};

type Props = { params: Promise<{ segments: string[] }> };

function sectionTitle(segments: string[]) {
  const path = segments.join('/');
  if (/^employees\/\d+$/.test(path)) return 'Профиль сотрудника';
  return Object.hasOwn(titles, path) ? titles[path] : undefined;
}

export async function generateMetadata({ params }: Props) {
  const title = sectionTitle((await params).segments);
  return { title: title ?? 'Страница не найдена' };
}

export default async function Section({ params }: Props) {
  if (!sectionTitle((await params).segments)) notFound();
  return <AppShell />;
}
