import { Card } from "./Card";

type Props = {
  label: string;
  value: number | string;
};

export function StatCard({ label, value }: Props) {
  const numeric = typeof value === "number" ? value : Number(value);
  const active = Number.isFinite(numeric) && numeric > 0;

  return (
    <Card className={active ? "border-brass-400/25 shadow-sm" : "bg-sand-50/80"}>
      <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-ink-700/60">{label}</p>
      <p className={`mt-2 font-serif text-3xl leading-none ${active ? "text-ink-900" : "text-ink-700/50"}`}>{value}</p>
    </Card>
  );
}
