import type { InputHTMLAttributes } from "react";
import { cn } from "../../lib/cn";

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "w-full rounded-lg border border-sand-200 bg-white px-3 py-2.5 text-sm text-ink-900 outline-none ring-brass-400 placeholder:text-ink-700/40 focus:border-brass-500 focus:ring-2",
        className
      )}
      {...props}
    />
  );
}
