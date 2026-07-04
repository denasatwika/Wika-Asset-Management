export function ConfidenceMeter({ value }: { value: number | string | null }) {
  const pct = Math.round(Number(value ?? 0) * 100);

  return (
    <div className="flex items-center gap-2">
      <div className="h-1.5 w-16 overflow-hidden rounded-full bg-paper-muted">
        <div
          className="h-full rounded-full bg-brand-500"
          style={{ width: `${Math.min(100, Math.max(0, pct))}%` }}
        />
      </div>
      <span className="font-mono text-xs text-ink-700/70">{pct}%</span>
    </div>
  );
}
