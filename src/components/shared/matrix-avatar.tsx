import { cn } from '@/lib/utils';
import type { User } from '@/lib/types';

const colors = ['#d8b4fe', '#fafafa', '#ff887e', '#97e6cf', '#99caff'];
const names = ['Сиреневый', 'Белый', 'Коралловый', 'Мятный', 'Голубой'];
const patterns = ['Пиксели', 'Орбита', 'Звезда'];
const thresholds = [0, 1, 3];
type Person = Pick<User, 'firstName' | 'lastName'> & Partial<Pick<User, 'avatarStyle' | 'avatarUrl' | 'id'>>;

// Mirror four columns into seven. The same account has the same mark at every size.
function glyph(id: number, pattern: number) {
  let bits = Math.imul(id + 17, 0x9e3779b1);
  bits = Math.imul(bits ^ (bits >>> 16), 0x85ebca6b);
  let path = '';
  for (let y = 0; y < 7; y++) {
    for (let x = 0; x < 7; x++) {
      const dx = Math.abs(x - 3);
      const dy = Math.abs(y - 3);
      const d = dx * dx + dy * dy;
      if (d > 13) continue;
      const pixel = (bits >>> (y * 4 + dx)) & 1;
      const on = pattern === 1 ? d === 9 || d === 10 || d === 8 || (d <= 4 && pixel)
        : pattern === 2 ? !dx || !dy || dx === dy || (d < 7 && pixel)
        : pixel || (dx === 1 && y === 3);
      if (on) path += `M${x} ${y}h0`;
    }
  }
  return path;
}

export function Avatar({ user, size = 40, className }: { user: Person; size?: number; className?: string }) {
  const [pattern, color] = (user.avatarStyle || '0:0').split(':').map(Number);
  return (
    <span className={cn('inline-grid shrink-0 place-items-center overflow-hidden rounded-full bg-[#1d1d1f]', className)}
      style={{ width: size, height: size }} aria-hidden="true">
      {user.avatarUrl ? (
        <img src={user.avatarUrl} alt="" className="size-full object-cover" />
      ) : (
        <svg viewBox="-1.6 -1.6 9.2 9.2" className="size-full" fill="none">
          <path d={glyph(user.id ?? 0, pattern)} stroke={colors[color]} strokeWidth=".82" strokeLinecap="round" />
        </svg>
      )}
    </span>
  );
}

export function AvatarPicker({ user, value, badges, change }: {
  user: User; value: string; badges: number; change: (value: string) => void;
}) {
  const [pattern, color] = (value || '0:0').split(':').map(Number);
  return (
    <fieldset className="min-w-0 border-b border-white/10 pb-5 sm:col-span-2">
      <legend className="mb-3 text-sm">Аватар</legend>
      <div className="flex flex-wrap items-center gap-4">
        <Avatar user={{ ...user, avatarStyle: value }} size={76} />
        <div className="grid gap-2">
          <div className="flex flex-wrap gap-1">
            {patterns.map((name, i) => (
              <button key={name} type="button" disabled={badges < thresholds[i] && pattern !== i}
                aria-pressed={i === pattern} onClick={() => change(`${i}:${color}`)}
                className="rounded-full border border-white/15 px-3 py-2 text-xs aria-pressed:bg-white aria-pressed:text-black disabled:text-neutral-500">
                {name}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-1">
            {colors.map((c, i) => (
              <button key={c} type="button" aria-label={names[i]} title={names[i]} aria-pressed={i === color}
                className="grid size-9 place-items-center rounded-full border border-transparent aria-pressed:border-white"
                onClick={() => change(`${pattern}:${i}`)}>
                <span className="size-5 rounded-full" style={{ backgroundColor: c }} />
              </button>
            ))}
          </div>
        </div>
      </div>
      {badges < 3 && <p className="mt-2 text-xs text-muted-foreground">
        {badges < 1 && '«Орбита» откроется за первый бейдж. '}«Звезда» откроется за три бейджа.
      </p>}
    </fieldset>
  );
}
