import { cn } from "../../lib/cn";

const tones: Record<string, string> = {
  queued: "bg-slate-100 text-slate-700",
  running: "bg-amber-100 text-amber-800",
  active: "bg-emerald-100 text-emerald-800",
  completed: "bg-emerald-100 text-emerald-800",
  verified: "bg-sky-100 text-sky-800",
  qualified: "bg-emerald-100 text-emerald-800",
  scraped: "bg-sand-100 text-ink-700",
  enriched: "bg-indigo-100 text-indigo-800",
  failed: "bg-red-100 text-red-700",
  cancelled: "bg-zinc-200 text-zinc-700",
  paused: "bg-orange-100 text-orange-800",
  invalid: "bg-red-100 text-red-700",
  suppressed: "bg-zinc-200 text-zinc-700",
  human_review_required: "bg-rose-100 text-rose-800",
  meeting_scheduled: "bg-teal-100 text-teal-800",
  won: "bg-emerald-200 text-emerald-900",
  lost: "bg-zinc-300 text-zinc-800",
  not_interested: "bg-zinc-200 text-zinc-700",
  draft: "bg-sand-100 text-ink-700",
  sent: "bg-sky-100 text-sky-800",
  open: "bg-rose-100 text-rose-800",
  resolved: "bg-emerald-100 text-emerald-800",
  scheduled: "bg-teal-100 text-teal-800",
  interested: "bg-emerald-100 text-emerald-800",
  asking_pricing: "bg-amber-100 text-amber-800",
  meeting_request: "bg-teal-100 text-teal-800",
  website_upgrade: "bg-sky-100 text-sky-800",
  new_website: "bg-emerald-100 text-emerald-800",
  custom_web_app: "bg-indigo-100 text-indigo-800",
  booking_system: "bg-teal-100 text-teal-800",
  ecommerce: "bg-amber-100 text-amber-800",
  seo: "bg-lime-100 text-lime-800",
  smo: "bg-pink-100 text-pink-800",
  google_ads: "bg-yellow-100 text-yellow-800",
  meta_ads: "bg-blue-100 text-blue-800",
  it_services: "bg-slate-200 text-slate-800",
};

type Props = {
  value: string;
  className?: string;
};

export function Badge({ value, className }: Props) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize",
        tones[value] || "bg-sand-100 text-ink-700",
        className
      )}
    >
      {value.replaceAll("_", " ")}
    </span>
  );
}
