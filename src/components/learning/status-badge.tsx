import {
  contentStatusInfo,
  type ContentStatus,
} from "@/modules/curriculum/schema";

const tone: Record<ContentStatus, string> = {
  verified: "bg-success-bg text-success-ink",
  reviewed_practice: "bg-info-bg text-info-ink",
  provisional: "bg-warning-bg text-warning-ink",
  experimental: "bg-danger-bg text-danger-ink",
};

/** Status is always icon + text, never color alone (specification 6.1). */
export function StatusBadge({ status }: { status: ContentStatus }) {
  const info = contentStatusInfo[status];
  return (
    <span
      title={info.description}
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${tone[status]}`}
    >
      <span aria-hidden="true">{info.icon}</span>
      {info.label}
    </span>
  );
}

export function Tag({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-full border border-line px-2.5 py-0.5 text-xs text-ink-muted">
      {children}
    </span>
  );
}
