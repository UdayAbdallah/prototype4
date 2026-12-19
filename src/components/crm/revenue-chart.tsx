import { formatCurrency } from "@/lib/format";

/** Simple SVG bar chart of won-deal revenue by month. */
export function RevenueChart({ data }: { data: { label: string; total: number }[] }) {
  const W = 480;
  const H = 200;
  const top = 24;
  const bottom = 28;
  const max = Math.max(...data.map((d) => d.total), 1);
  const slot = W / data.length;
  const bar = slot * 0.55;
  const compact = (v: number) => (v >= 1000 ? `$${Math.round(v / 1000)}k` : `$${v}`);
  const summary = data.map((d) => `${d.label}: ${formatCurrency(d.total)}`).join(", ");

  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Revenue by month. ${summary}`} className="h-auto w-full">
      <line x1="0" x2={W} y1={H - bottom} y2={H - bottom} className="stroke-line" />
      {data.map((d, i) => {
        const h = (d.total / max) * (H - top - bottom);
        const x = i * slot + (slot - bar) / 2;
        return (
          <g key={d.label}>
            <rect x={x} y={H - bottom - h} width={bar} height={Math.max(h, 2)} rx="4" className="fill-accent" />
            {d.total > 0 && (
              <text x={x + bar / 2} y={H - bottom - h - 6} textAnchor="middle" className="fill-fg text-[11px]">
                {compact(d.total)}
              </text>
            )}
            <text x={x + bar / 2} y={H - 8} textAnchor="middle" className="fill-fg-muted text-[11px]">
              {d.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
