import { formatDate } from "@/lib/format";

export function Topbar({
  title,
  description,
  asOfDate,
}: {
  title: string;
  description?: string;
  asOfDate?: string | Date | null;
}) {
  return (
    <div className="flex items-center justify-between px-8 py-6">
      <div>
        <h1 className="font-display text-2xl font-medium tracking-tight text-ink-900">
          {title}
        </h1>
        {description && (
          <p className="mt-1 text-sm text-ink-700/70">{description}</p>
        )}
      </div>
      {asOfDate && (
        <div className="text-right">
          <div className="text-[11px] uppercase tracking-wider text-ink-700/50">
            Data per
          </div>
          <div className="font-mono text-sm text-ink-900">{formatDate(asOfDate)}</div>
        </div>
      )}
    </div>
  );
}
