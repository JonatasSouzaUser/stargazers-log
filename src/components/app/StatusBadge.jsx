import { cn } from "@/lib/utils";
import { REQUEST_STATUS, CONTRIBUTION_STATUS, CAUSE_STATUS } from "@/lib/labels";

const MAPS = { request: REQUEST_STATUS, contribution: CONTRIBUTION_STATUS, cause: CAUSE_STATUS };

export default function StatusBadge({ kind = "request", value, className = "" }) {
  const entry = MAPS[kind]?.[value];
  if (!entry) return null;
  return (
    <span
      className={cn(
        "inline-flex items-center whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] font-medium",
        entry.tone,
        className
      )}
    >
      {entry.label}
    </span>
  );
}