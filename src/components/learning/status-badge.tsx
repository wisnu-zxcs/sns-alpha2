import {
  masteryStatusInfo,
  type MasteryStatus,
} from "@/modules/intelligence/mastery";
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

const progressInfo = {
  not_started: { icon: "○", label: "Not started", tone: "bg-surface-2 text-ink-muted" },
  in_progress: { icon: "◐", label: "In progress", tone: "bg-info-bg text-info-ink" },
  completed: { icon: "●", label: "Completed", tone: "bg-success-bg text-success-ink" },
} as const;

/** Lesson progress. Completion is not mastery; the label says only what was done. */
export function ProgressBadge({
  status,
}: {
  status: keyof typeof progressInfo;
}) {
  const info = progressInfo[status];
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${info.tone}`}
    >
      <span aria-hidden="true">{info.icon}</span>
      {info.label}
    </span>
  );
}

/** Mastery status: icon + text, defined on hover; never color alone. */
export function MasteryBadge({ status }: { status: MasteryStatus }) {
  const info = masteryStatusInfo[status];
  const tone: Record<MasteryStatus, string> = {
    no_evidence: "bg-surface-2 text-ink-muted",
    practising: "bg-warning-bg text-warning-ink",
    proficient: "bg-info-bg text-info-ink",
    mastered: "bg-success-bg text-success-ink",
  };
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
