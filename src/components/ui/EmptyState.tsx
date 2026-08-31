import type { ReactNode } from "react";

type Props = {
  title: string;
  description?: string;
  action?: ReactNode;
};

export function EmptyState({ title, description, action }: Props) {
  return (
    <div className="rounded-2xl border border-dashed border-sand-200 bg-white px-6 py-14 text-center">
      <h3 className="font-serif text-xl text-ink-900">{title}</h3>
      {description ? <p className="mx-auto mt-2 max-w-md text-sm text-ink-700/80">{description}</p> : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
