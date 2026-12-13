// Fixed angular pitch keeps the final dot aligned with the first at every size.
export function DotRing({ percent, count = 60, className }: {
  percent: number; count?: number; className?: string;
}) {
  return (
    <svg viewBox="-50 -50 100 100" className={className} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <circle key={i} cy="-46" r={98 / count} transform={`rotate(${i * 360 / count})`}
          fill={i < Math.round(percent * count / 100) ? 'currentColor' : '#383838'}
          className="motion-safe:transition-colors" />
      ))}
    </svg>
  );
}
