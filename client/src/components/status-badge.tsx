import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { ProposalStatus } from "@shared/schema";

const statusConfig: Record<string, { label: string; className: string }> = {
  draft: {
    label: "Draft",
    className: "bg-muted text-muted-foreground border-muted-border",
  },
  sent: {
    label: "Awaiting acceptance",
    className: "bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800",
  },
  accepted: {
    label: "Completed",
    className: "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800",
  },
  declined: {
    label: "Lost",
    className: "bg-destructive/10 text-destructive border-destructive/20",
  },
};

interface StatusBadgeProps {
  status: ProposalStatus | string;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = statusConfig[status as ProposalStatus] ?? {
    label: status,
    className: "bg-muted text-muted-foreground",
  };

  return (
    <Badge
      variant="outline"
      className={cn("text-[11px] font-medium px-2 py-0.5", config.className, className)}
    >
      {config.label}
    </Badge>
  );
}
