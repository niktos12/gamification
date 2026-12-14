import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement> & { size?: number | string };
export type DotIcon = ReturnType<typeof createDotIcon>;

// Each # is a dot. Compile the grid once per glyph, keeping repeated icons to one SVG path.
export function createDotIcon(grid: string) {
  const rows = grid.trim().split('\n');
  const viewBox = `-0.5 -0.5 ${rows[0].length} ${rows.length}`;
  const dots = rows.map((row, y) =>
    Array.from(row, (cell, x) => cell === '#' ? `M${x} ${y}h0` : '').join('')
  ).join('');

  return function MatrixIcon({ size = 24, children, ...props }: IconProps) {
    const labelled = props['aria-label'] || props['aria-labelledby'] || props.role;
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width={size}
        height={size}
        viewBox={viewBox}
        aria-hidden={labelled ? undefined : true}
        {...props}
      >
        <path d={dots} fill="none" stroke="currentColor" strokeWidth={0.88} strokeLinecap="round" />
        {children}
      </svg>
    );
  };
}

export const ArrowRight = /* @__PURE__ */ createDotIcon(`
...#...
....#..
.....#.
#######
.....#.
....#..
...#...
`);

export const ArrowLeft = /* @__PURE__ */ createDotIcon(`
...#...
..#....
.#.....
#######
.#.....
..#....
...#...
`);

export const ArrowUpRight = /* @__PURE__ */ createDotIcon(`
..#####
.....##
....#.#
...#..#
..#...#
.#.....
#......
`);

export const ChevronDownIcon = /* @__PURE__ */ createDotIcon(`
.....
#...#
.#.#.
..#..
.....
`);

export const ChevronUpIcon = /* @__PURE__ */ createDotIcon(`
.....
..#..
.#.#.
#...#
.....
`);

export const ChevronLeftIcon = /* @__PURE__ */ createDotIcon(`
...#.
..#..
.#...
..#..
...#.
`);

export const ChevronRight = /* @__PURE__ */ createDotIcon(`
.#...
..#..
...#.
..#..
.#...
`);

export const Check = /* @__PURE__ */ createDotIcon(`
.......
......#
.....#.
#...#..
.#.#...
..#....
.......
`);

export const CheckCircle2 = /* @__PURE__ */ createDotIcon(`
...###...
.##...##.
.#.....#.
#.....#.#
#.#..#..#
#..##...#
.#.....#.
.##...##.
...###...
`);

export const X = /* @__PURE__ */ createDotIcon(`
#.....#
.#...#.
..#.#..
...#...
..#.#..
.#...#.
#.....#
`);

export const Plus = /* @__PURE__ */ createDotIcon(`
...#...
...#...
...#...
#######
...#...
...#...
...#...
`);

export const Minus = /* @__PURE__ */ createDotIcon(`
.......
.......
.......
#######
.......
.......
.......
`);

export const Expand = /* @__PURE__ */ createDotIcon(`
###.###
#.....#
#.....#
.......
#.....#
#.....#
###.###
`);

export const Menu = /* @__PURE__ */ createDotIcon(`
.......
#######
.......
#######
.......
#######
.......
`);

export const MoreVertical = /* @__PURE__ */ createDotIcon(`
..#..
.....
..#..
.....
..#..
`);

export const MoreHorizontal = /* @__PURE__ */ createDotIcon(`
.....
.....
#.#.#
.....
.....
`);

export const GripVerticalIcon = /* @__PURE__ */ createDotIcon(`
.#.#.
.....
.#.#.
.....
.#.#.
`);

export const Search = /* @__PURE__ */ createDotIcon(`
.###...
#...#..
#...#..
#...#..
.####..
.....#.
......#
`);

export const Circle = /* @__PURE__ */ createDotIcon(`
..###..
.#...#.
#.....#
#.....#
#.....#
.#...#.
..###..
`);

export const Loader2 = /* @__PURE__ */ createDotIcon(`
..###..
.#...#.
#.....#
#......
#......
.#.....
..##...
`);

export const Diamond = /* @__PURE__ */ createDotIcon(`
..#..
.#.#.
#...#
.#.#.
..#..
`);

export const CoinGlyph = /* @__PURE__ */ createDotIcon(`
..###..
.#...#.
#..#..#
#.###.#
#..#..#
.#...#.
..###..
`);

export const Coins = /* @__PURE__ */ createDotIcon(`
.........
....####.
...#....#
.####...#
#....#..#
#.#..#.##
#....##..
.####....
.........
`);

export const ShoppingBag = /* @__PURE__ */ createDotIcon(`
..###..
.#...#.
#######
##...##
#.....#
#.....#
.#####.
`);

export const Store = /* @__PURE__ */ createDotIcon(`
.#######.
.#.....#.
#.......#
##..#..##
.###.###.
.#.....#.
.#..##.#.
.#..##.#.
.#######.
`);

export const Wallet = /* @__PURE__ */ createDotIcon(`
.#####.
#......
######.
#.....#
#...###
#...#.#
.######
`);

export const Package = /* @__PURE__ */ createDotIcon(`
.#######.
#...#...#
#########
.#..#..#.
.#.....#.
.#.##..#.
.#.....#.
.#######.
.........
`);

export const Inbox = /* @__PURE__ */ createDotIcon(`
..###..
.#...#.
.#...#.
#.....#
##...##
#.###.#
.#####.
`);

export const Trash2 = /* @__PURE__ */ createDotIcon(`
..###..
#######
.#...#.
.#.#.#.
.#.#.#.
.#...#.
..###..
`);

export const Pencil = /* @__PURE__ */ createDotIcon(`
......##.
.....#..#
....#..#.
...#.##..
..#..#...
.#..#....
#..#.....
#.#......
##.......
`);

export const Calendar = /* @__PURE__ */ createDotIcon(`
.#...#.
#######
#.....#
#######
#.....#
#.....#
#######
`);

export const CalendarDays = /* @__PURE__ */ createDotIcon(`
..#...#..
#########
#.......#
#########
#.......#
#.#.#.#.#
#.......#
#.#.#.#.#
#########
`);

export const Clock = /* @__PURE__ */ createDotIcon(`
..###..
.#...#.
#..#..#
#..#..#
#...#.#
.#...#.
..###..
`);

export const Timer = /* @__PURE__ */ createDotIcon(`
...###...
....#....
..#####.#
.#.....#.
#....#..#
#...#...#
#.......#
.#.....#.
..#####..
`);

export const Pause = /* @__PURE__ */ createDotIcon(`
.##.##.
.##.##.
.##.##.
.##.##.
.##.##.
.##.##.
.##.##.
`);

export const Play = /* @__PURE__ */ createDotIcon(`
.#.....
.###...
.#####.
.######
.#####.
.###...
.#.....
`);

export const RotateCcw = /* @__PURE__ */ createDotIcon(`
#.###..
##...#.
###...#
......#
#.....#
.#...#.
..###..
`);

export const Coffee = /* @__PURE__ */ createDotIcon(`
..#.#....
.#.#.....
.........
#######..
#.....#.#
#.....#.#
#.....##.
.#####...
########.
`);

export const Brain = /* @__PURE__ */ createDotIcon(`
..##.##..
.#..#..#.
.#..#..#.
#.#.#.#.#
#...#...#
#.#.#.#.#
.#..#..#.
.#..#..#.
..##.##..
`);

export const ClipboardList = /* @__PURE__ */ createDotIcon(`
...###...
.###.###.
.#.###.#.
.#.....#.
.#.###.#.
.#.....#.
.#.###.#.
.#.....#.
.#######.
`);

export const ClipboardCheck = /* @__PURE__ */ createDotIcon(`
...###...
.###.###.
.#.###.#.
.#.....#.
.#....##.
.#.#.#.#.
.#..#..#.
.#.....#.
.#######.
`);

export const ListChecks = /* @__PURE__ */ createDotIcon(`
..#....
#.#.###
.#.....
.......
..#....
#.#.###
.#.....
`);

export const Trophy = /* @__PURE__ */ createDotIcon(`
..#####..
###...###
#.#...#.#
#.#...#.#
.#.#.#.#.
....#....
....#....
...###...
..#####..
`);

export const Crown = /* @__PURE__ */ createDotIcon(`
.........
....#....
#..###..#
##.#.#.##
.##...##.
.#.....#.
.#######.
.........
.#######.
`);

export const Gavel = /* @__PURE__ */ createDotIcon(`
...##....
..####...
.######..
..####...
...##.#..
.......#.
........#
.####....
######...
`);

export const MessageSquareText = /* @__PURE__ */ createDotIcon(`
.#######.
#.......#
#.#####.#
#.......#
#.###...#
#.......#
#.######.
##.......
#........
`);

export const Users = /* @__PURE__ */ createDotIcon(`
..###....
.#...#.#.
.#...#..#
.#...#..#
..###..#.
.........
.#####.#.
#.....#.#
#.....#.#
`);

export const UserRound = /* @__PURE__ */ createDotIcon(`
..###..
.#...#.
.#...#.
..###..
.......
.#####.
#.....#
`);

export const UserPlus = /* @__PURE__ */ createDotIcon(`
..###....
.#...#...
.#...#...
..###..#.
......###
.####..#.
#....#...
#....#...
.........
`);

export const Rocket = /* @__PURE__ */ createDotIcon(`
.....####
....#...#
...#..#.#
..#....#.
###...#..
..##.#...
.#.##....
#...#....
....#....
`);

export const Sparkles = /* @__PURE__ */ createDotIcon(`
...#...#.
...#..###
..#.#..#.
.#...#...
#.....#..
.#...#...
..#.#..#.
...#..###
...#...#.
`);

export const Gamepad2 = /* @__PURE__ */ createDotIcon(`
.........
..#####..
.#.....#.
#.#...#.#
####.#..#
#.#...#.#
#..###..#
.##...##.
.........
`);

export const LayoutDashboard = /* @__PURE__ */ createDotIcon(`
####.####
#..#.#..#
#..#.####
#..#.....
####.####
.....#..#
####.#..#
#..#.#..#
####.####
`);

export const PanelLeftIcon = /* @__PURE__ */ createDotIcon(`
#######
#.#...#
#.#...#
#.#...#
#.#...#
#.#...#
#######
`);

export const BarChart3 = /* @__PURE__ */ createDotIcon(`
......#
......#
...#..#
...#..#
#..#..#
#..#..#
#######
`);

export const TrendingUp = /* @__PURE__ */ createDotIcon(`
.......
....###
.....##
..#.#.#
.#.#...
#......
.......
`);

export const TrendingDown = /* @__PURE__ */ createDotIcon(`
.......
#......
.#.#...
..#.#.#
.....##
....###
.......
`);

export const Dices = /* @__PURE__ */ createDotIcon(`
...#####.
...#...#.
...#.#.#.
...#...#.
#####.##.
#..##....
#.#.#....
##..#....
#####....
`);

export const Eye = /* @__PURE__ */ createDotIcon(`
.........
...###...
..#...#..
.#..#..#.
#..###..#
.#..#..#.
..#...#..
...###...
.........
`);

export const EyeOff = /* @__PURE__ */ createDotIcon(`
#........
.#.###...
..#...#..
.#.#...#.
#...#...#
.#...#.#.
..#...#..
...###.#.
........#
`);

export const KeyRound = /* @__PURE__ */ createDotIcon(`
.....###.
....#...#
....#.#.#
....#...#
...#.###.
..#......
.#.#.....
#.#......
##.......
`);

export const Lock = /* @__PURE__ */ createDotIcon(`
..###..
.#...#.
.#...#.
#######
#..#..#
#.....#
#######
`);

export const LogIn = /* @__PURE__ */ createDotIcon(`
....###
......#
..#...#
####..#
..#...#
......#
....###
`);

export const LogOut = /* @__PURE__ */ createDotIcon(`
###....
#......
#...#..
#..####
#...#..
#......
###....
`);

export const Send = /* @__PURE__ */ createDotIcon(`
........#
......###
....##.##
..##..#.#
##...#.#.
..###..#.
....#.#..
.....##..
......#..
`);

export const Settings = /* @__PURE__ */ createDotIcon(`
...###...
.#.#.#.#.
.##...##.
#..###..#
#..#.#..#
#..###..#
.##...##.
.#.#.#.#.
...###...
`);

export const ShieldAlert = /* @__PURE__ */ createDotIcon(`
....#....
..##.##..
##.....##
#...#...#
#...#...#
.#.....#.
.#..#..#.
..#...#..
...###...
`);

export const AlertTriangle = /* @__PURE__ */ createDotIcon(`
....#....
...#.#...
...#.#...
..#.#.#..
..#.#.#..
.#.....#.
.#..#..#.
#.......#
#########
`);

export const Info = /* @__PURE__ */ createDotIcon(`
..###..
.#...#.
#..#..#
#.....#
#..#..#
.#...#.
..###..
`);

export const Vote = /* @__PURE__ */ createDotIcon(`
.....#...
..#.#....
...#.....
.........
..#####..
.#.....#.
#########
#.......#
#########
`);

export const Percent = /* @__PURE__ */ createDotIcon(`
##....#
##...#.
....#..
...#...
..#....
.#...##
#....##
`);

export const PiggyBank = /* @__PURE__ */ createDotIcon(`
.....##..
..###.#..
.#.....#.
#..##..##
#.....#.#
#......##
.#....#..
.#.##.#..
.##..##..
`);

export const Flame = /* @__PURE__ */ createDotIcon(`
....#....
...##....
...#.#...
..#..#.#.
.#....#.#
#...#...#
#..#.#..#
.#.#.#.#.
..#####..
`);

export const Gem = /* @__PURE__ */ createDotIcon(`
..#####..
.#.#.#.#.
#.#...#.#
#########
.#.#.#.#.
..##.##..
...#.#...
....#....
.........
`);

export const Star = /* @__PURE__ */ createDotIcon(`
....#....
...#.#...
...#.#...
###...###
.#.....#.
..#...#..
..#.#.#..
.#.#.#.#.
.##...##.
`);

export const Zap = /* @__PURE__ */ createDotIcon(`
....#..
...#...
..#....
.#####.
....#..
...#...
..#....
`);

export const StarBurst = /* @__PURE__ */ createDotIcon(`
....#....
.#..#..#.
..#.#.#..
...###...
#########
...###...
..#.#.#..
.#..#..#.
....#....
`);

export {
  Check as CheckIcon,
  ChevronRight as ChevronRightIcon,
  Circle as CircleIcon,
  Minus as MinusIcon,
  MoreHorizontal as MoreHorizontalIcon,
  Package as Package2,
  Search as SearchIcon,
  X as XIcon,
};
