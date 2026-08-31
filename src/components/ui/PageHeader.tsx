import type { ReactNode } from "react";
import { cn } from "../../lib/cn";

type Props = {
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
};

export function PageHeader({ title, description, action, className }: Props) {
  return (
    <div className={cn("mb-7 flex flex-wrap items-end justify-between gap-4", className)}>
      <div className="min-w-0">
        <h1 className="font-serif text-3xl tracking-tight text-ink-900">{title}</h1>
        <div className="mt-2 h-0.5 w-10 rounded-full bg-brass-500/70" />
        {description ? <p className="mt-2.5 max-w-2xl text-sm leading-6 text-ink-700/70">{description}</p> : null}
      </div>
      {action}
    </div>
  );
}
