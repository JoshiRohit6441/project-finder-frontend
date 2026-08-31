type Props = { value: number };

export function ProgressBar({ value }: Props) {
  const width = Math.max(0, Math.min(100, value));
  return (
    <div className="h-2 overflow-hidden rounded-full bg-sand-100">
      <div className="h-full rounded-full bg-brass-500 transition-all" style={{ width: `${width}%` }} />
    </div>
  );
}
