import type { InputHTMLAttributes } from "react";
import { cn } from "../../lib/cn";

type Props = InputHTMLAttributes<HTMLInputElement> & { label: string };

export function Checkbox({ label, className, ...props }: Props) {
  return (
    <label className={cn("flex items-center gap-2 text-sm text-ink-800", className)}>
      <input type="checkbox" className="h-4 w-4 accent-ink-900" {...props} />
      {label}
    </label>
  );
}
