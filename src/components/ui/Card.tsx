import type { HTMLAttributes } from "react";
import { cn } from "../../lib/cn";

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("rounded-2xl border border-sand-200/90 bg-white p-5 shadow-[0_8px_24px_rgba(23,27,34,0.04)]", className)} {...props} />;
}
