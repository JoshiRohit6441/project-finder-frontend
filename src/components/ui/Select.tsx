import type { SelectHTMLAttributes } from "react";
import { cn } from "../../lib/cn";

export function Select({ className, children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        "w-full rounded-lg border border-sand-200 bg-white px-3 py-2.5 text-sm text-ink-900 outline-none focus:border-brass-500 focus:ring-2 focus:ring-brass-400",
        className
      )}
      {...props}
    >
      {children}
    </select>
  );
}
