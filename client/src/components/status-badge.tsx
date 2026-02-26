import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { ProposalStatus } from "@shared/schema";

const statusConfig: Record<ProposalStatus, { label: string; className: string }> = {
  draft: {
    label: "Draft",
    className: "bg-muted text-muted-foreground border-muted-border",
  },
  sent: {
    label: "Sent",
    className: "bg-accent text-primary border-accent-border",
  },
  accepted: {
    label: "Accepted",
    className: "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800",
  },
  declined: {
    label: "Declined",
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
